-- Create bank_configuration table (singleton pattern - only one row)
CREATE TABLE public.bank_configuration (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_name TEXT NOT NULL DEFAULT 'Bank Name',
  bank_address TEXT,
  logo_url TEXT,
  primary_color TEXT DEFAULT '#1e40af',
  secondary_color TEXT DEFAULT '#3b82f6',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.bank_configuration ENABLE ROW LEVEL SECURITY;

-- All authenticated users can read (for header logo display)
CREATE POLICY "Authenticated users can view bank configuration"
ON public.bank_configuration
FOR SELECT
TO authenticated
USING (true);

-- Only super_admin can insert/update/delete
CREATE POLICY "Super admins can insert bank configuration"
ON public.bank_configuration
FOR INSERT
TO authenticated
WITH CHECK (public.is_super_admin(auth.uid()));

CREATE POLICY "Super admins can update bank configuration"
ON public.bank_configuration
FOR UPDATE
TO authenticated
USING (public.is_super_admin(auth.uid()));

CREATE POLICY "Super admins can delete bank configuration"
ON public.bank_configuration
FOR DELETE
TO authenticated
USING (public.is_super_admin(auth.uid()));

-- Insert default configuration
INSERT INTO public.bank_configuration (bank_name, bank_address, primary_color, secondary_color)
VALUES ('Your Bank Name', 'Bank Address', '#1e40af', '#3b82f6');

-- Add trigger for updated_at
CREATE TRIGGER update_bank_configuration_updated_at
BEFORE UPDATE ON public.bank_configuration
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();