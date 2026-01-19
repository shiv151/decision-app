-- Add INSERT, UPDATE, DELETE policies to data_source_doc_mapping
CREATE POLICY "Allow public insert access to data_source_doc_mapping" 
ON public.data_source_doc_mapping 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public update access to data_source_doc_mapping" 
ON public.data_source_doc_mapping 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow public delete access to data_source_doc_mapping" 
ON public.data_source_doc_mapping 
FOR DELETE 
USING (true);

-- Add INSERT, UPDATE, DELETE policies to data_source_api_master
CREATE POLICY "Allow public insert access to data_source_api_master" 
ON public.data_source_api_master 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public update access to data_source_api_master" 
ON public.data_source_api_master 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow public delete access to data_source_api_master" 
ON public.data_source_api_master 
FOR DELETE 
USING (true);

-- Add INSERT, UPDATE, DELETE policies to data_source_api_mapping
CREATE POLICY "Allow public insert access to data_source_api_mapping" 
ON public.data_source_api_mapping 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public update access to data_source_api_mapping" 
ON public.data_source_api_mapping 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow public delete access to data_source_api_mapping" 
ON public.data_source_api_mapping 
FOR DELETE 
USING (true);

-- Add INSERT, UPDATE, DELETE policies to api_request_params
CREATE POLICY "Allow public insert access to api_request_params" 
ON public.api_request_params 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public update access to api_request_params" 
ON public.api_request_params 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow public delete access to api_request_params" 
ON public.api_request_params 
FOR DELETE 
USING (true);

-- Add INSERT, UPDATE, DELETE policies to data_source_master
CREATE POLICY "Allow public insert access to data_source_master" 
ON public.data_source_master 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public update access to data_source_master" 
ON public.data_source_master 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow public delete access to data_source_master" 
ON public.data_source_master 
FOR DELETE 
USING (true);

-- Add INSERT, UPDATE, DELETE policies to indicator_master
CREATE POLICY "Allow public insert access to indicator_master" 
ON public.indicator_master 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public update access to indicator_master" 
ON public.indicator_master 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow public delete access to indicator_master" 
ON public.indicator_master 
FOR DELETE 
USING (true);

-- Add UPDATE, DELETE policies to policy_master (INSERT already exists)
CREATE POLICY "Allow public update access to policy_master" 
ON public.policy_master 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow public delete access to policy_master" 
ON public.policy_master 
FOR DELETE 
USING (true);

-- Add UPDATE, DELETE policies to policy_indicator_map (INSERT already exists)
CREATE POLICY "Allow public update access to policy_indicator_map" 
ON public.policy_indicator_map 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow public delete access to policy_indicator_map" 
ON public.policy_indicator_map 
FOR DELETE 
USING (true);

-- Add INSERT, UPDATE, DELETE policies to capture_mode_master
CREATE POLICY "Allow public insert access to capture_mode_master" 
ON public.capture_mode_master 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public update access to capture_mode_master" 
ON public.capture_mode_master 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow public delete access to capture_mode_master" 
ON public.capture_mode_master 
FOR DELETE 
USING (true);

-- Add INSERT, UPDATE, DELETE policies to ds_capture_mode_mapping
CREATE POLICY "Allow public insert access to ds_capture_mode_mapping" 
ON public.ds_capture_mode_mapping 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public update access to ds_capture_mode_mapping" 
ON public.ds_capture_mode_mapping 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow public delete access to ds_capture_mode_mapping" 
ON public.ds_capture_mode_mapping 
FOR DELETE 
USING (true);

-- Add INSERT, UPDATE, DELETE policies to rule_master
CREATE POLICY "Allow public insert access to rule_master" 
ON public.rule_master 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow public update access to rule_master" 
ON public.rule_master 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow public delete access to rule_master" 
ON public.rule_master 
FOR DELETE 
USING (true);

-- Add UPDATE, DELETE policies to product_master (INSERT already exists)
CREATE POLICY "Allow public update access to product_master" 
ON public.product_master 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow public delete access to product_master" 
ON public.product_master 
FOR DELETE 
USING (true);

-- Add UPDATE, DELETE policies to program_master (INSERT already exists)
CREATE POLICY "Allow public update access to program_master" 
ON public.program_master 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow public delete access to program_master" 
ON public.program_master 
FOR DELETE 
USING (true);