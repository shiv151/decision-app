-- Add unique constraint for upsert to work correctly
ALTER TABLE public.case_indicator_values 
ADD CONSTRAINT case_indicator_values_instance_indicator_unique 
UNIQUE (instance_id, indicator_id);