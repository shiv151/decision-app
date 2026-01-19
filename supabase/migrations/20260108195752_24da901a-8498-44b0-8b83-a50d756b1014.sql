-- Add 'other' to decision_type enum
ALTER TYPE decision_type ADD VALUE IF NOT EXISTS 'other';

-- Add product_id, program_id, and ppd_code columns to product_program_decisions
ALTER TABLE public.product_program_decisions
ADD COLUMN IF NOT EXISTS product_id TEXT REFERENCES public.product_master(product_id),
ADD COLUMN IF NOT EXISTS program_id TEXT REFERENCES public.program_master(program_id),
ADD COLUMN IF NOT EXISTS ppd_code TEXT,
ADD COLUMN IF NOT EXISTS custom_product_name TEXT,
ADD COLUMN IF NOT EXISTS custom_program_name TEXT;

-- Create index for product and program lookups
CREATE INDEX IF NOT EXISTS idx_ppd_product_id ON public.product_program_decisions(product_id);
CREATE INDEX IF NOT EXISTS idx_ppd_program_id ON public.product_program_decisions(program_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_ppd_code ON public.product_program_decisions(ppd_code);