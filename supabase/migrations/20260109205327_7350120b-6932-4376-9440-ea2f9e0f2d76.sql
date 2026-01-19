-- Table to store indicator values for case data source instances
CREATE TABLE public.case_indicator_values (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  instance_id UUID NOT NULL REFERENCES public.case_data_source_instances(id) ON DELETE CASCADE,
  indicator_id TEXT NOT NULL,
  indicator_value TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Unique constraint to prevent duplicate indicator entries per instance
CREATE UNIQUE INDEX idx_case_indicator_values_unique ON public.case_indicator_values(instance_id, indicator_id);

-- Index for faster lookups
CREATE INDEX idx_case_indicator_values_case ON public.case_indicator_values(case_id);
CREATE INDEX idx_case_indicator_values_instance ON public.case_indicator_values(instance_id);

-- Enable RLS
ALTER TABLE public.case_indicator_values ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Allow public read access to case_indicator_values" 
ON public.case_indicator_values FOR SELECT USING (true);

CREATE POLICY "Allow public insert access to case_indicator_values" 
ON public.case_indicator_values FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update access to case_indicator_values" 
ON public.case_indicator_values FOR UPDATE USING (true);

CREATE POLICY "Allow public delete access to case_indicator_values" 
ON public.case_indicator_values FOR DELETE USING (true);

-- Trigger for updated_at
CREATE TRIGGER update_case_indicator_values_updated_at
BEFORE UPDATE ON public.case_indicator_values
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Table to store change logs for indicator values
CREATE TABLE public.indicator_change_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  instance_id UUID NOT NULL,
  indicator_id TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  changed_by TEXT,
  changed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Index for faster lookups
CREATE INDEX idx_indicator_change_log_case ON public.indicator_change_log(case_id);
CREATE INDEX idx_indicator_change_log_instance ON public.indicator_change_log(instance_id);

-- Enable RLS
ALTER TABLE public.indicator_change_log ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Allow public read access to indicator_change_log" 
ON public.indicator_change_log FOR SELECT USING (true);

CREATE POLICY "Allow public insert access to indicator_change_log" 
ON public.indicator_change_log FOR INSERT WITH CHECK (true);