-- Create enums for the transaction tables
CREATE TYPE decision_type AS ENUM ('ftr', 'ipa', 'approval');
CREATE TYPE ppd_status AS ENUM ('draft', 'active', 'archived');
CREATE TYPE case_status AS ENUM ('draft', 'in_progress', 'completed', 'cancelled');
CREATE TYPE stakeholder_role AS ENUM ('applicant', 'co_applicant', 'operational_contact', 'others');
CREATE TYPE collateral_type AS ENUM ('immovable_property', 'machinery', 'equipment', 'stock', 'movable_property', 'gold', 'others');
CREATE TYPE data_source_status AS ENUM ('pending', 'input_complete', 'processing', 'processed', 'failed', 'not_applicable');

-- Product Program Decisions table
CREATE TABLE public.product_program_decisions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  decision_type decision_type NOT NULL DEFAULT 'ipa',
  allow_multiple_stakeholders BOOLEAN NOT NULL DEFAULT true,
  max_stakeholders INTEGER,
  collateral_required BOOLEAN NOT NULL DEFAULT false,
  allow_multiple_collaterals BOOLEAN NOT NULL DEFAULT false,
  max_collaterals INTEGER,
  status ppd_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- PPD Policies mapping (linking policies to PPDs)
CREATE TABLE public.ppd_policies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ppd_id UUID NOT NULL REFERENCES public.product_program_decisions(id) ON DELETE CASCADE,
  policy_name TEXT NOT NULL,
  policy_category TEXT NOT NULL,
  policy_description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- PPD Data Sources mapping (linking data sources to PPDs)
CREATE TABLE public.ppd_data_sources (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ppd_id UUID NOT NULL REFERENCES public.product_program_decisions(id) ON DELETE CASCADE,
  data_source_id TEXT NOT NULL REFERENCES public.data_source_master(source_id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(ppd_id, data_source_id)
);

-- Cases transaction table
CREATE TABLE public.cases (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id TEXT NOT NULL UNIQUE,
  reference_name TEXT,
  ppd_id UUID NOT NULL REFERENCES public.product_program_decisions(id) ON DELETE RESTRICT,
  status case_status NOT NULL DEFAULT 'draft',
  final_decision TEXT,
  assessed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Case Reference IDs (up to 3 per case)
CREATE TABLE public.case_reference_ids (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  reference_value TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Case Stakeholders
CREATE TABLE public.case_stakeholders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  stakeholder_id TEXT,
  reference_name TEXT NOT NULL,
  role stakeholder_role NOT NULL DEFAULT 'applicant',
  reference_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Case Collaterals
CREATE TABLE public.case_collaterals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  collateral_id TEXT,
  reference_name TEXT NOT NULL,
  collateral_type collateral_type NOT NULL DEFAULT 'immovable_property',
  reference_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Case Data Source Instances (tracks processing status for each data source instance)
CREATE TABLE public.case_data_source_instances (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  data_source_id TEXT NOT NULL REFERENCES public.data_source_master(source_id) ON DELETE CASCADE,
  level TEXT NOT NULL,
  entity_id UUID,
  instance_number INTEGER NOT NULL DEFAULT 1,
  status data_source_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.product_program_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ppd_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ppd_data_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_reference_ids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_stakeholders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_collaterals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_data_source_instances ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for public read/write access (for this demo app without auth)
CREATE POLICY "Allow public read access to product_program_decisions" ON public.product_program_decisions FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to product_program_decisions" ON public.product_program_decisions FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access to product_program_decisions" ON public.product_program_decisions FOR UPDATE USING (true);

CREATE POLICY "Allow public read access to ppd_policies" ON public.ppd_policies FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to ppd_policies" ON public.ppd_policies FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete access to ppd_policies" ON public.ppd_policies FOR DELETE USING (true);

CREATE POLICY "Allow public read access to ppd_data_sources" ON public.ppd_data_sources FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to ppd_data_sources" ON public.ppd_data_sources FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete access to ppd_data_sources" ON public.ppd_data_sources FOR DELETE USING (true);

CREATE POLICY "Allow public read access to cases" ON public.cases FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to cases" ON public.cases FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access to cases" ON public.cases FOR UPDATE USING (true);

CREATE POLICY "Allow public read access to case_reference_ids" ON public.case_reference_ids FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to case_reference_ids" ON public.case_reference_ids FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete access to case_reference_ids" ON public.case_reference_ids FOR DELETE USING (true);

CREATE POLICY "Allow public read access to case_stakeholders" ON public.case_stakeholders FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to case_stakeholders" ON public.case_stakeholders FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access to case_stakeholders" ON public.case_stakeholders FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access to case_stakeholders" ON public.case_stakeholders FOR DELETE USING (true);

CREATE POLICY "Allow public read access to case_collaterals" ON public.case_collaterals FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to case_collaterals" ON public.case_collaterals FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access to case_collaterals" ON public.case_collaterals FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access to case_collaterals" ON public.case_collaterals FOR DELETE USING (true);

CREATE POLICY "Allow public read access to case_data_source_instances" ON public.case_data_source_instances FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to case_data_source_instances" ON public.case_data_source_instances FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access to case_data_source_instances" ON public.case_data_source_instances FOR UPDATE USING (true);

-- Create triggers for updated_at
CREATE TRIGGER update_product_program_decisions_updated_at
  BEFORE UPDATE ON public.product_program_decisions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cases_updated_at
  BEFORE UPDATE ON public.cases
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_case_data_source_instances_updated_at
  BEFORE UPDATE ON public.case_data_source_instances
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better query performance
CREATE INDEX idx_ppd_policies_ppd_id ON public.ppd_policies(ppd_id);
CREATE INDEX idx_ppd_data_sources_ppd_id ON public.ppd_data_sources(ppd_id);
CREATE INDEX idx_cases_ppd_id ON public.cases(ppd_id);
CREATE INDEX idx_cases_status ON public.cases(status);
CREATE INDEX idx_case_reference_ids_case_id ON public.case_reference_ids(case_id);
CREATE INDEX idx_case_stakeholders_case_id ON public.case_stakeholders(case_id);
CREATE INDEX idx_case_collaterals_case_id ON public.case_collaterals(case_id);
CREATE INDEX idx_case_data_source_instances_case_id ON public.case_data_source_instances(case_id);