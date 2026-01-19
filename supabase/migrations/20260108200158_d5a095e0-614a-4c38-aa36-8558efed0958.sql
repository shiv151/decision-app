-- Add insert policies for product_master and program_master
CREATE POLICY "Allow public insert access to product_master"
  ON public.product_master FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public insert access to program_master"
  ON public.program_master FOR INSERT WITH CHECK (true);