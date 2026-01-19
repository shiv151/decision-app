-- Add new status values to ppd_status enum
ALTER TYPE ppd_status ADD VALUE IF NOT EXISTS 'pending_review';
ALTER TYPE ppd_status ADD VALUE IF NOT EXISTS 'approved';

-- Add governance columns to product_program_decisions
ALTER TABLE product_program_decisions 
ADD COLUMN IF NOT EXISTS change_type TEXT DEFAULT 'create', -- 'create' or 'edit'
ADD COLUMN IF NOT EXISTS change_summary TEXT, -- Human-readable summary of changes for edit
ADD COLUMN IF NOT EXISTS previous_snapshot JSONB, -- Store previous values for comparison during edit review
ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS submitted_by TEXT;

-- Create PPD reviews table for audit trail
CREATE TABLE IF NOT EXISTS ppd_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ppd_id UUID NOT NULL REFERENCES product_program_decisions(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('submit', 'approve', 'reject', 'publish', 'request_changes')),
  comments TEXT,
  reviewed_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on ppd_reviews
ALTER TABLE ppd_reviews ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for ppd_reviews
CREATE POLICY "Allow public read access to ppd_reviews" 
ON ppd_reviews 
FOR SELECT 
USING (true);

CREATE POLICY "Allow public insert access to ppd_reviews" 
ON ppd_reviews 
FOR INSERT 
WITH CHECK (true);

-- Create index for efficient querying
CREATE INDEX IF NOT EXISTS idx_ppd_reviews_ppd_id ON ppd_reviews(ppd_id);
CREATE INDEX IF NOT EXISTS idx_ppd_status ON product_program_decisions(status);