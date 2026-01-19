-- Create indicator_master table for storing indicator definitions
CREATE TABLE public.indicator_master (
  indicator_id TEXT NOT NULL PRIMARY KEY,
  indicator_code TEXT NOT NULL,
  indicator_name TEXT NOT NULL,
  data_source_id TEXT REFERENCES public.data_source_master(source_id),
  indicator_category TEXT,
  indicator_type TEXT,
  data_type TEXT,
  unit TEXT,
  derivation_type TEXT,
  derivation_logic TEXT,
  min_value INTEGER,
  max_value INTEGER,
  is_active BOOLEAN DEFAULT TRUE,
  old_data_source_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create rule_master table for storing rule definitions
CREATE TABLE public.rule_master (
  rule_id TEXT NOT NULL PRIMARY KEY,
  rule_pack_id TEXT NOT NULL,
  indicator_id TEXT REFERENCES public.indicator_master(indicator_id),
  operator TEXT,
  threshold_value TEXT,
  threshold_lookup TEXT,
  flag_code TEXT,
  rule_name TEXT NOT NULL,
  sequence INTEGER,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.indicator_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rule_master ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Allow public read access to indicators" 
ON public.indicator_master 
FOR SELECT 
USING (true);

CREATE POLICY "Allow public read access to rules" 
ON public.rule_master 
FOR SELECT 
USING (true);

-- Create indexes for better performance
CREATE INDEX idx_indicator_data_source ON public.indicator_master(data_source_id);
CREATE INDEX idx_indicator_category ON public.indicator_master(indicator_category);
CREATE INDEX idx_rule_indicator ON public.rule_master(indicator_id);
CREATE INDEX idx_rule_pack ON public.rule_master(rule_pack_id);

-- Create trigger for automatic timestamp updates on indicator_master
CREATE TRIGGER update_indicator_master_updated_at
BEFORE UPDATE ON public.indicator_master
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create trigger for automatic timestamp updates on rule_master
CREATE TRIGGER update_rule_master_updated_at
BEFORE UPDATE ON public.rule_master
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();