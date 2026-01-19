-- Create policy_master table
CREATE TABLE public.policy_master (
  policy_id TEXT PRIMARY KEY,
  policy_code TEXT NOT NULL,
  policy_name TEXT NOT NULL,
  policy_type TEXT,
  policy_dimension TEXT,
  decision_outcome_type TEXT,
  override_allowed BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'ACTIVE',
  version TEXT,
  effective_from DATE,
  effective_to DATE,
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create policy_indicator_map table with foreign key to policy_master and indicator_master
CREATE TABLE public.policy_indicator_map (
  policy_indicator_map_id TEXT PRIMARY KEY,
  policy_id TEXT NOT NULL REFERENCES public.policy_master(policy_id),
  indicator_id TEXT REFERENCES public.indicator_master(indicator_id),
  rule_operator TEXT,
  rule_value TEXT,
  rule_weight NUMERIC,
  failure_reason_code TEXT,
  failure_reason_text TEXT,
  sequence_order INTEGER,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.policy_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_indicator_map ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for policy_master
CREATE POLICY "Allow public read access to policy_master"
ON public.policy_master
FOR SELECT
USING (true);

CREATE POLICY "Allow public insert access to policy_master"
ON public.policy_master
FOR INSERT
WITH CHECK (true);

-- Create RLS policies for policy_indicator_map
CREATE POLICY "Allow public read access to policy_indicator_map"
ON public.policy_indicator_map
FOR SELECT
USING (true);

CREATE POLICY "Allow public insert access to policy_indicator_map"
ON public.policy_indicator_map
FOR INSERT
WITH CHECK (true);

-- Create indexes for better query performance
CREATE INDEX idx_policy_indicator_map_policy_id ON public.policy_indicator_map(policy_id);
CREATE INDEX idx_policy_indicator_map_indicator_id ON public.policy_indicator_map(indicator_id);
CREATE INDEX idx_policy_master_status ON public.policy_master(status);

-- Create trigger for automatic timestamp updates on policy_master
CREATE TRIGGER update_policy_master_updated_at
BEFORE UPDATE ON public.policy_master
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create trigger for automatic timestamp updates on policy_indicator_map
CREATE TRIGGER update_policy_indicator_map_updated_at
BEFORE UPDATE ON public.policy_indicator_map
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();