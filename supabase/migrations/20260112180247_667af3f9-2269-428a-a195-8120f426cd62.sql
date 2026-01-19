-- Create table for case assessment versions
CREATE TABLE public.case_assessment_versions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL DEFAULT 1,
  assessed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  assessed_by TEXT,
  assessment_type TEXT NOT NULL DEFAULT 'initial', -- 'initial' or 'reassessment'
  
  -- Case 360 snapshot data
  case360_data JSONB,
  
  -- Compliance 360 snapshot data
  compliance360_data JSONB,
  
  -- Summary metrics
  final_decision TEXT,
  rules_passed INTEGER,
  total_rules INTEGER,
  flags_count INTEGER,
  compliance_score INTEGER,
  
  -- Indicator values snapshot at time of assessment
  indicator_values_snapshot JSONB,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create unique constraint for version number per case
CREATE UNIQUE INDEX idx_case_assessment_versions_case_version ON public.case_assessment_versions(case_id, version_number);

-- Create index for faster lookups
CREATE INDEX idx_case_assessment_versions_case_id ON public.case_assessment_versions(case_id);

-- Enable RLS
ALTER TABLE public.case_assessment_versions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Allow public read access to case_assessment_versions" 
ON public.case_assessment_versions 
FOR SELECT 
USING (true);

CREATE POLICY "Allow public insert access to case_assessment_versions" 
ON public.case_assessment_versions 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public update access to case_assessment_versions" 
ON public.case_assessment_versions 
FOR UPDATE 
USING (true);

-- Add assessed_version column to cases table for tracking current version
ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS current_assessment_version INTEGER;