-- Drop the existing foreign key constraint to allow policy indicators that reference indicators not yet in indicator_master
ALTER TABLE public.policy_indicator_map DROP CONSTRAINT policy_indicator_map_indicator_id_fkey;

-- Make indicator_id nullable and add a softer reference (no constraint)
-- This allows policy_indicator_map to store all policy rules even if some indicators aren't in indicator_master yet
COMMENT ON COLUMN public.policy_indicator_map.indicator_id IS 'References indicator_master.indicator_id - soft reference, may contain indicators not yet defined';