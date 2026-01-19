
-- Create enum for parameter data types
CREATE TYPE param_data_type AS ENUM ('Number', 'Text', 'Date', 'Time', 'DateTime');

-- Table: data_source_doc_mapping
CREATE TABLE public.data_source_doc_mapping (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  data_source_id text NOT NULL,
  document_name varchar(100) NOT NULL,
  file_types_allowed jsonb DEFAULT '[]'::jsonb,
  max_size_mb decimal(5,2),
  max_file_count integer,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Table: data_source_api_master
CREATE TABLE public.data_source_api_master (
  api_id text NOT NULL PRIMARY KEY,
  api_name varchar(100) NOT NULL,
  request_json jsonb,
  response_json jsonb,
  processor_response_json_indicators jsonb,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Table: data_source_api_mapping
CREATE TABLE public.data_source_api_mapping (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  data_source_id text NOT NULL,
  api_id text NOT NULL REFERENCES public.data_source_api_master(api_id),
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(data_source_id, api_id)
);

-- Table: api_request_params
CREATE TABLE public.api_request_params (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  api_id text NOT NULL REFERENCES public.data_source_api_master(api_id),
  param_id text NOT NULL,
  parameter_request_json_path varchar(256),
  parameter_label varchar(100),
  param_data_type param_data_type,
  param_min_len integer,
  param_max_len integer,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(api_id, param_id)
);

-- Enable RLS on all tables
ALTER TABLE public.data_source_doc_mapping ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_source_api_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_source_api_mapping ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_request_params ENABLE ROW LEVEL SECURITY;

-- RLS policies for data_source_doc_mapping
CREATE POLICY "Allow public read access to data_source_doc_mapping"
ON public.data_source_doc_mapping FOR SELECT USING (true);

-- RLS policies for data_source_api_master
CREATE POLICY "Allow public read access to data_source_api_master"
ON public.data_source_api_master FOR SELECT USING (true);

-- RLS policies for data_source_api_mapping
CREATE POLICY "Allow public read access to data_source_api_mapping"
ON public.data_source_api_mapping FOR SELECT USING (true);

-- RLS policies for api_request_params
CREATE POLICY "Allow public read access to api_request_params"
ON public.api_request_params FOR SELECT USING (true);

-- Add update triggers for updated_at
CREATE TRIGGER update_data_source_doc_mapping_updated_at
BEFORE UPDATE ON public.data_source_doc_mapping
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_data_source_api_master_updated_at
BEFORE UPDATE ON public.data_source_api_master
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_api_request_params_updated_at
BEFORE UPDATE ON public.api_request_params
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
