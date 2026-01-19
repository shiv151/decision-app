-- Create product_master table
CREATE TABLE public.product_master (
  product_id TEXT NOT NULL PRIMARY KEY,
  product_code TEXT NOT NULL UNIQUE,
  product_name TEXT NOT NULL,
  product_type TEXT NOT NULL,
  segment TEXT NOT NULL,
  secured_flag BOOLEAN NOT NULL DEFAULT false,
  collateral_type TEXT,
  min_amount NUMERIC,
  max_amount NUMERIC,
  currency TEXT NOT NULL DEFAULT 'INR',
  min_tenure_months INTEGER,
  max_tenure_months INTEGER,
  min_interest_rate_pct NUMERIC,
  max_interest_rate_pct NUMERIC,
  active_flag BOOLEAN NOT NULL DEFAULT true,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create program_master table
CREATE TABLE public.program_master (
  program_id TEXT NOT NULL PRIMARY KEY,
  program_code TEXT NOT NULL UNIQUE,
  program_name TEXT NOT NULL,
  product_id TEXT NOT NULL REFERENCES public.product_master(product_id),
  assessment_method TEXT,
  decision_scope TEXT,
  primary_data_sources TEXT[],
  banking_mode TEXT,
  min_bureau_score INTEGER,
  foir_cap_pct NUMERIC,
  ltv_cap_pct NUMERIC,
  gst_required_flag BOOLEAN NOT NULL DEFAULT false,
  risk_tier TEXT,
  channels_supported TEXT[],
  is_default_flag BOOLEAN NOT NULL DEFAULT false,
  active_flag BOOLEAN NOT NULL DEFAULT true,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.product_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.program_master ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for read access
CREATE POLICY "Allow public read access to product_master"
  ON public.product_master FOR SELECT USING (true);

CREATE POLICY "Allow public read access to program_master"
  ON public.program_master FOR SELECT USING (true);

-- Create indexes for foreign key
CREATE INDEX idx_program_master_product_id ON public.program_master(product_id);

-- Create updated_at triggers
CREATE TRIGGER update_product_master_updated_at
  BEFORE UPDATE ON public.product_master
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_program_master_updated_at
  BEFORE UPDATE ON public.program_master
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();