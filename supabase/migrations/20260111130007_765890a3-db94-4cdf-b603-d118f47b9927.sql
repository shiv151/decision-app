-- Add sample API Master entries for different data sources
INSERT INTO public.data_source_api_master (api_id, api_name, request_json, response_json, is_active)
VALUES 
  ('CIBIL_API_V2', 'CIBIL Credit Bureau API v2', '{"endpoint": "/v2/credit-report", "method": "POST"}', '{"score": 750, "accounts": []}', true),
  ('EXPERIAN_API', 'Experian Credit Check API', '{"endpoint": "/api/credit-check", "method": "POST"}', '{"score": 720, "status": "active"}', true),
  ('PAN_VERIFICATION_API', 'PAN Card Verification API', '{"endpoint": "/verify/pan", "method": "POST"}', '{"valid": true, "name": ""}', true),
  ('AADHAAR_EKYC_API', 'Aadhaar eKYC API', '{"endpoint": "/ekyc/aadhaar", "method": "POST"}', '{"verified": true}', true),
  ('GST_RETURNS_API', 'GST Returns Fetch API', '{"endpoint": "/gst/returns", "method": "GET"}', '{"returns": []}', true),
  ('BANK_STMT_ANALYZER_API', 'Bank Statement Analyzer API', '{"endpoint": "/analyze/statement", "method": "POST"}', '{"analysis": {}}', true)
ON CONFLICT (api_id) DO NOTHING;

-- Add API Mappings to Data Sources
INSERT INTO public.data_source_api_mapping (data_source_id, api_id, is_active)
VALUES 
  ('CONSUMER_BUREAU', 'CIBIL_API_V2', true),
  ('CONSUMER_BUREAU', 'EXPERIAN_API', true),
  ('COMMERCIAL_BUREAU', 'CIBIL_API_V2', true),
  ('BANK_STATEMENT_SA', 'BANK_STMT_ANALYZER_API', true),
  ('BANK_STATEMENT_CA', 'BANK_STMT_ANALYZER_API', true),
  ('BANK_STATEMENT_CCOD', 'BANK_STMT_ANALYZER_API', true)
ON CONFLICT DO NOTHING;

-- Add API Request Parameters for CIBIL API
INSERT INTO public.api_request_params (api_id, param_id, parameter_label, parameter_request_json_path, param_data_type, param_min_len, param_max_len, is_active)
VALUES 
  ('CIBIL_API_V2', 'PAN_NUMBER', 'PAN Number', '$.request.pan', 'Text', 10, 10, true),
  ('CIBIL_API_V2', 'MOBILE_NUMBER', 'Mobile Number', '$.request.mobile', 'Number', 10, 10, true),
  ('CIBIL_API_V2', 'DOB', 'Date of Birth', '$.request.dob', 'Date', null, null, true),
  ('CIBIL_API_V2', 'CONSENT_ID', 'Consent ID', '$.request.consentId', 'Text', 5, 50, true)
ON CONFLICT DO NOTHING;

-- Add API Request Parameters for Experian API
INSERT INTO public.api_request_params (api_id, param_id, parameter_label, parameter_request_json_path, param_data_type, param_min_len, param_max_len, is_active)
VALUES 
  ('EXPERIAN_API', 'PAN', 'PAN Number', '$.pan', 'Text', 10, 10, true),
  ('EXPERIAN_API', 'NAME', 'Full Name', '$.name', 'Text', 3, 100, true),
  ('EXPERIAN_API', 'PHONE', 'Phone Number', '$.phone', 'Number', 10, 10, true)
ON CONFLICT DO NOTHING;

-- Add API Request Parameters for PAN Verification
INSERT INTO public.api_request_params (api_id, param_id, parameter_label, parameter_request_json_path, param_data_type, param_min_len, param_max_len, is_active)
VALUES 
  ('PAN_VERIFICATION_API', 'PAN', 'PAN Number', '$.pan', 'Text', 10, 10, true)
ON CONFLICT DO NOTHING;

-- Add API Request Parameters for Aadhaar eKYC
INSERT INTO public.api_request_params (api_id, param_id, parameter_label, parameter_request_json_path, param_data_type, param_min_len, param_max_len, is_active)
VALUES 
  ('AADHAAR_EKYC_API', 'AADHAAR', 'Aadhaar Number', '$.aadhaar', 'Number', 12, 12, true),
  ('AADHAAR_EKYC_API', 'OTP', 'OTP', '$.otp', 'Number', 6, 6, true)
ON CONFLICT DO NOTHING;

-- Add API Request Parameters for GST Returns
INSERT INTO public.api_request_params (api_id, param_id, parameter_label, parameter_request_json_path, param_data_type, param_min_len, param_max_len, is_active)
VALUES 
  ('GST_RETURNS_API', 'GSTIN', 'GST Number', '$.gstin', 'Text', 15, 15, true),
  ('GST_RETURNS_API', 'FY', 'Financial Year', '$.fy', 'Text', 7, 7, true)
ON CONFLICT DO NOTHING;

-- Add API Request Parameters for Bank Statement Analyzer
INSERT INTO public.api_request_params (api_id, param_id, parameter_label, parameter_request_json_path, param_data_type, param_min_len, param_max_len, is_active)
VALUES 
  ('BANK_STMT_ANALYZER_API', 'ACCOUNT_NUMBER', 'Account Number', '$.accountNumber', 'Text', 8, 18, true),
  ('BANK_STMT_ANALYZER_API', 'IFSC', 'IFSC Code', '$.ifsc', 'Text', 11, 11, true),
  ('BANK_STMT_ANALYZER_API', 'FROM_DATE', 'Statement From Date', '$.fromDate', 'Date', null, null, true),
  ('BANK_STMT_ANALYZER_API', 'TO_DATE', 'Statement To Date', '$.toDate', 'Date', null, null, true)
ON CONFLICT DO NOTHING;