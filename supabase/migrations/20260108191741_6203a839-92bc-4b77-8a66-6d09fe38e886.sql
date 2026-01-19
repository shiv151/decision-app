-- Drop existing tables (in correct order due to foreign keys)
DROP TABLE IF EXISTS public.policy_indicator_mapping CASCADE;
DROP TABLE IF EXISTS public.policy_data_source_mapping CASCADE;
DROP TABLE IF EXISTS public.policy_master CASCADE;
DROP TABLE IF EXISTS public.data_source_variables CASCADE;
DROP TABLE IF EXISTS public.data_source_indicators CASCADE;
DROP TABLE IF EXISTS public.data_source_types CASCADE;
DROP TABLE IF EXISTS public.data_source_master CASCADE;

-- Drop existing enums
DROP TYPE IF EXISTS public.policy_category CASCADE;
DROP TYPE IF EXISTS public.entity_type CASCADE;
DROP TYPE IF EXISTS public.data_source_level CASCADE;

-- Create enum for data source levels
CREATE TYPE public.data_source_level AS ENUM ('Case', 'Co-Applicant', 'Collateral');

-- Create enum for entity types
CREATE TYPE public.entity_type AS ENUM ('Individual', 'Entity', 'Both');

-- Create Data Source Master table
CREATE TABLE public.data_source_master (
  source_id TEXT NOT NULL PRIMARY KEY,
  data_source_group TEXT NOT NULL,
  level data_source_level NOT NULL,
  entity_type entity_type,
  multiple_instance BOOLEAN DEFAULT false,
  min_instances INTEGER,
  max_instances INTEGER,
  is_periodic BOOLEAN DEFAULT false,
  period TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create Capture Mode Master table
CREATE TABLE public.capture_mode_master (
  capture_mode_id TEXT NOT NULL PRIMARY KEY,
  capture_mode_code TEXT NOT NULL,
  capture_mode_name TEXT NOT NULL,
  supports_ai_extraction BOOLEAN DEFAULT false,
  supports_multiple_files BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create Data Source Capture Mode Mapping table
CREATE TABLE public.ds_capture_mode_mapping (
  ds_capture_mode_map_id TEXT NOT NULL PRIMARY KEY,
  data_source_id TEXT NOT NULL REFERENCES public.data_source_master(source_id) ON DELETE CASCADE,
  capture_mode_id TEXT NOT NULL REFERENCES public.capture_mode_master(capture_mode_id) ON DELETE CASCADE,
  is_default BOOLEAN DEFAULT false,
  max_files_allowed INTEGER,
  api_version TEXT,
  mandatory_flag BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(data_source_id, capture_mode_id)
);

-- Enable RLS on all tables
ALTER TABLE public.data_source_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.capture_mode_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ds_capture_mode_mapping ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Allow public read access to data sources"
  ON public.data_source_master FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access to capture modes"
  ON public.capture_mode_master FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access to ds capture mode mapping"
  ON public.ds_capture_mode_mapping FOR SELECT
  USING (true);

-- Create indexes for better query performance
CREATE INDEX idx_ds_capture_mode_mapping_ds ON public.ds_capture_mode_mapping(data_source_id);
CREATE INDEX idx_ds_capture_mode_mapping_cm ON public.ds_capture_mode_mapping(capture_mode_id);

-- Create function to update timestamps if not exists
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_data_source_master_updated_at
  BEFORE UPDATE ON public.data_source_master
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();