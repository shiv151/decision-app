-- Create enum for data source levels
CREATE TYPE public.data_source_level AS ENUM ('Case', 'Stakeholder', 'Collateral');

-- Create enum for entity types
CREATE TYPE public.entity_type AS ENUM ('Individual', 'Entity', 'Both');

-- Create Data Source Master table
CREATE TABLE public.data_source_master (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  group_name TEXT NOT NULL,
  level data_source_level NOT NULL,
  entity_type entity_type NOT NULL,
  is_multi_instance BOOLEAN NOT NULL DEFAULT false,
  min_instances INTEGER DEFAULT 1,
  max_instances INTEGER,
  is_periodic BOOLEAN NOT NULL DEFAULT false,
  period TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create Source Types table (for API, Document, Manual options per data source)
CREATE TABLE public.data_source_types (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  data_source_id UUID NOT NULL REFERENCES public.data_source_master(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create Data Source Indicators table
CREATE TABLE public.data_source_indicators (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  data_source_id UUID NOT NULL REFERENCES public.data_source_master(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  unit TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create Data Source Variables table (computation variables)
CREATE TABLE public.data_source_variables (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  data_source_id UUID NOT NULL REFERENCES public.data_source_master(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  scope TEXT NOT NULL DEFAULT 'Org' CHECK (scope IN ('Industry', 'Org', 'Product')),
  value TEXT,
  unit TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create enum for policy categories
CREATE TYPE public.policy_category AS ENUM ('KYC', 'Credit', 'Income', 'Risk', 'Compliance', 'Identity');

-- Create Policy Master table
CREATE TABLE public.policy_master (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  category policy_category NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create Policy-Data Source Mapping table
CREATE TABLE public.policy_data_source_mapping (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  policy_id UUID NOT NULL REFERENCES public.policy_master(id) ON DELETE CASCADE,
  data_source_id UUID NOT NULL REFERENCES public.data_source_master(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(policy_id, data_source_id)
);

-- Create Policy-Indicator Mapping table (which indicators a policy uses)
CREATE TABLE public.policy_indicator_mapping (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  policy_id UUID NOT NULL REFERENCES public.policy_master(id) ON DELETE CASCADE,
  indicator_id UUID NOT NULL REFERENCES public.data_source_indicators(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(policy_id, indicator_id)
);

-- Enable RLS on all tables (public read for master data)
ALTER TABLE public.data_source_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_source_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_source_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_source_variables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_data_source_mapping ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_indicator_mapping ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access (master data is read by all authenticated users)
CREATE POLICY "Allow authenticated read access to data sources"
  ON public.data_source_master FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated read access to source types"
  ON public.data_source_types FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated read access to indicators"
  ON public.data_source_indicators FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated read access to variables"
  ON public.data_source_variables FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated read access to policies"
  ON public.policy_master FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated read access to policy-data source mapping"
  ON public.policy_data_source_mapping FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated read access to policy-indicator mapping"
  ON public.policy_indicator_mapping FOR SELECT
  TO authenticated
  USING (true);

-- Create indexes for better query performance
CREATE INDEX idx_data_source_types_data_source ON public.data_source_types(data_source_id);
CREATE INDEX idx_data_source_indicators_data_source ON public.data_source_indicators(data_source_id);
CREATE INDEX idx_data_source_variables_data_source ON public.data_source_variables(data_source_id);
CREATE INDEX idx_policy_data_source_mapping_policy ON public.policy_data_source_mapping(policy_id);
CREATE INDEX idx_policy_data_source_mapping_data_source ON public.policy_data_source_mapping(data_source_id);
CREATE INDEX idx_policy_indicator_mapping_policy ON public.policy_indicator_mapping(policy_id);
CREATE INDEX idx_policy_indicator_mapping_indicator ON public.policy_indicator_mapping(indicator_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_data_source_master_updated_at
  BEFORE UPDATE ON public.data_source_master
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_data_source_indicators_updated_at
  BEFORE UPDATE ON public.data_source_indicators
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_data_source_variables_updated_at
  BEFORE UPDATE ON public.data_source_variables
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_policy_master_updated_at
  BEFORE UPDATE ON public.policy_master
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();