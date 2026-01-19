-- Add enum_data column to indicator_master for ENUM data type values
ALTER TABLE public.indicator_master 
ADD COLUMN IF NOT EXISTS enum_data jsonb DEFAULT NULL;

-- Add comment for documentation
COMMENT ON COLUMN public.indicator_master.enum_data IS 'JSON array of allowed values for ENUM data type indicators';

-- Add sample indicators with ENUM, Date, and Time types for testing
INSERT INTO public.indicator_master (indicator_id, indicator_code, indicator_name, data_source_id, data_type, enum_data, is_active)
VALUES 
  ('IND_MARITAL_STATUS', 'MARITAL_STATUS', 'Marital Status', 'CONSUMER_BUREAU', 'ENUM', '["Single", "Married", "Divorced", "Widowed", "Separated"]'::jsonb, true),
  ('IND_DOB', 'DATE_OF_BIRTH', 'Date of Birth', 'CONSUMER_BUREAU', 'Date', NULL, true),
  ('IND_APP_DATE', 'APPLICATION_DATE', 'Application Date', 'CONSUMER_BUREAU', 'Date', NULL, true),
  ('IND_VISIT_TIME', 'VISIT_TIME', 'Preferred Visit Time', 'CONSUMER_BUREAU', 'Time', NULL, true),
  ('IND_EDUCATION', 'EDUCATION_LEVEL', 'Education Level', 'CONSUMER_BUREAU', 'ENUM', '["High School", "Graduate", "Post Graduate", "Doctorate", "Professional Degree"]'::jsonb, true),
  ('IND_INDUSTRY', 'INDUSTRY_TYPE', 'Industry Type', 'GST_RETURN', 'ENUM', '["Manufacturing", "Services", "Trading", "Agriculture", "IT/ITES", "Healthcare", "Finance", "Education", "Others"]'::jsonb, true),
  ('IND_GST_REG_DATE', 'GST_REGISTRATION_DATE', 'GST Registration Date', 'GST_REGISTRATION', 'Date', NULL, true),
  ('IND_GENDER', 'GENDER', 'Gender', 'CONSUMER_BUREAU', 'ENUM', '["Male", "Female", "Other"]'::jsonb, true),
  ('IND_RESIDENCE_TYPE', 'RESIDENCE_TYPE', 'Residence Type', 'CONSUMER_BUREAU', 'ENUM', '["Owned", "Rented", "Company Provided", "Parental", "Others"]'::jsonb, true),
  ('IND_EMPLOYMENT_TYPE', 'EMPLOYMENT_TYPE', 'Employment Type', 'SALARY_SLIP', 'ENUM', '["Salaried", "Self-Employed", "Business Owner", "Professional", "Consultant"]'::jsonb, true)
ON CONFLICT (indicator_id) DO UPDATE SET 
  data_type = EXCLUDED.data_type,
  enum_data = EXCLUDED.enum_data;