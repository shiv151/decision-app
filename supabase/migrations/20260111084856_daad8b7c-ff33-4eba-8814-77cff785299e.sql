-- Create user_product_access table to control which products users can access
CREATE TABLE public.user_product_access (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  can_access BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, product_id)
);

-- Enable RLS
ALTER TABLE public.user_product_access ENABLE ROW LEVEL SECURITY;

-- Users can view their own product access
CREATE POLICY "Users can view their own product access"
ON public.user_product_access
FOR SELECT
USING (auth.uid() = user_id);

-- Super admins can view all product access
CREATE POLICY "Super admins can view all product access"
ON public.user_product_access
FOR SELECT
USING (is_super_admin(auth.uid()));

-- Super admins can manage product access
CREATE POLICY "Super admins can manage product access"
ON public.user_product_access
FOR ALL
USING (is_super_admin(auth.uid()));

-- Create function to check if user can access a product
CREATE OR REPLACE FUNCTION public.can_access_product(_user_id UUID, _product_id TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    CASE 
      WHEN public.is_super_admin(_user_id) THEN true
      ELSE EXISTS (
        SELECT 1
        FROM public.user_product_access
        WHERE user_id = _user_id
          AND product_id = _product_id
          AND can_access = true
      )
    END
$$;

-- Create function to get all accessible product IDs for a user
CREATE OR REPLACE FUNCTION public.get_accessible_products(_user_id UUID)
RETURNS SETOF TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT DISTINCT product_id
  FROM public.user_product_access
  WHERE user_id = _user_id
    AND can_access = true
$$;

-- Add trigger for updated_at
CREATE TRIGGER update_user_product_access_updated_at
BEFORE UPDATE ON public.user_product_access
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();