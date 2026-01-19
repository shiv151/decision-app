-- Create storage bucket for case documents
INSERT INTO storage.buckets (id, name, public) 
VALUES ('case-documents', 'case-documents', true)
ON CONFLICT (id) DO NOTHING;

-- Create RLS policies for case-documents bucket
CREATE POLICY "Authenticated users can read case documents"
ON storage.objects FOR SELECT
USING (bucket_id = 'case-documents' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can upload case documents"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'case-documents' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update case documents"
ON storage.objects FOR UPDATE
USING (bucket_id = 'case-documents' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete case documents"
ON storage.objects FOR DELETE
USING (bucket_id = 'case-documents' AND auth.role() = 'authenticated');

-- Create table to track uploaded case documents
CREATE TABLE public.case_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  instance_id UUID NOT NULL REFERENCES public.case_data_source_instances(id) ON DELETE CASCADE,
  doc_mapping_id UUID NOT NULL REFERENCES public.data_source_doc_mapping(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  file_type TEXT NOT NULL,
  uploaded_by TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on case_documents
ALTER TABLE public.case_documents ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for case_documents
CREATE POLICY "Allow public read access to case_documents"
ON public.case_documents FOR SELECT
USING (true);

CREATE POLICY "Allow public insert access to case_documents"
ON public.case_documents FOR INSERT
WITH CHECK (true);

CREATE POLICY "Allow public update access to case_documents"
ON public.case_documents FOR UPDATE
USING (true);

CREATE POLICY "Allow public delete access to case_documents"
ON public.case_documents FOR DELETE
USING (true);

-- Add test data to data_source_doc_mapping table
INSERT INTO public.data_source_doc_mapping (data_source_id, document_name, file_types_allowed, max_size_mb, max_file_count, is_active)
VALUES 
  ('CONSUMER_BUREAU', 'Credit Report PDF', '["application/pdf"]', 10, 1, true),
  ('CONSUMER_BUREAU', 'Identity Proof', '["application/pdf", "image/jpeg", "image/png"]', 5, 2, true),
  ('COMMERCIAL_BUREAU', 'Business Credit Report', '["application/pdf"]', 15, 1, true),
  ('COMMERCIAL_BUREAU', 'Company Registration', '["application/pdf"]', 10, 1, true),
  ('BANK_STATEMENT_SA', 'Savings Account Statement', '["application/pdf"]', 20, 6, true),
  ('BANK_STATEMENT_SA', 'Account Opening Form', '["application/pdf", "image/jpeg"]', 5, 1, true),
  ('BANK_STATEMENT_CA', 'Current Account Statement', '["application/pdf"]', 20, 12, true),
  ('BANK_STATEMENT_CCOD', 'CC/OD Statement', '["application/pdf"]', 20, 12, true),
  ('BANK_STATEMENT_CCOD', 'Sanction Letter', '["application/pdf"]', 5, 1, true)
ON CONFLICT DO NOTHING;