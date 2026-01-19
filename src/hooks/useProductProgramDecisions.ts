import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { useAuth } from '@/contexts/AuthContext';

type ProductProgramDecision = Database['public']['Tables']['product_program_decisions']['Row'];
type ProductProgramDecisionInsert = Database['public']['Tables']['product_program_decisions']['Insert'];
type PPDPolicy = Database['public']['Tables']['ppd_policies']['Row'];
type PPDDataSource = Database['public']['Tables']['ppd_data_sources']['Row'];

export interface PPDWithRelations extends ProductProgramDecision {
  ppd_policies: PPDPolicy[];
  ppd_data_sources: (PPDDataSource & {
    data_source_master: Database['public']['Tables']['data_source_master']['Row'] | null;
  })[];
}

export function useProductProgramDecisions() {
  const { isSuperAdmin, accessibleProducts } = useAuth();
  
  return useQuery({
    queryKey: ['product-program-decisions', isSuperAdmin, accessibleProducts],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('product_program_decisions')
        .select(`
          *,
          ppd_policies (*),
          ppd_data_sources (
            *,
            data_source_master (*)
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Filter PPDs by accessible products (client-side filtering)
      if (isSuperAdmin) {
        return data as PPDWithRelations[];
      }
      
      return (data as PPDWithRelations[]).filter(ppd => {
        // If no product_id (custom product), allow access
        if (!ppd.product_id) return true;
        return accessibleProducts.includes(ppd.product_id);
      });
    },
  });
}

export function useProductProgramDecision(id: string | null) {
  return useQuery({
    queryKey: ['product-program-decision', id],
    queryFn: async () => {
      if (!id) return null;
      
      const { data, error } = await supabase
        .from('product_program_decisions')
        .select(`
          *,
          ppd_policies (*),
          ppd_data_sources (
            *,
            data_source_master (*)
          )
        `)
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      return data as PPDWithRelations | null;
    },
    enabled: !!id,
  });
}

interface CreatePPDInput {
  name: string;
  description?: string;
  decisionType: 'ftr' | 'ipa' | 'approval' | 'other';
  allowMultipleStakeholders: boolean;
  maxStakeholders?: number;
  collateralRequired: boolean;
  allowMultipleCollaterals: boolean;
  maxCollaterals?: number;
  productId: string | null;
  programId: string | null;
  customProductName: string | null;
  customProgramName: string | null;
  ppdCode: string;
  policies: { name: string; category: string; description?: string }[];
  dataSourceIds: string[];
}

export function useCreateProductProgramDecision() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreatePPDInput) => {
      // Create the PPD
      const { data: ppd, error: ppdError } = await supabase
        .from('product_program_decisions')
        .insert({
          name: input.name,
          description: input.description,
          decision_type: input.decisionType,
          allow_multiple_stakeholders: input.allowMultipleStakeholders,
          max_stakeholders: input.maxStakeholders,
          collateral_required: input.collateralRequired,
          allow_multiple_collaterals: input.allowMultipleCollaterals,
          max_collaterals: input.maxCollaterals,
          product_id: input.productId,
          program_id: input.programId,
          custom_product_name: input.customProductName,
          custom_program_name: input.customProgramName,
          ppd_code: input.ppdCode,
          status: 'draft',
        })
        .select()
        .single();

      if (ppdError) throw ppdError;

      // Insert policies
      if (input.policies.length > 0) {
        const { error: policiesError } = await supabase
          .from('ppd_policies')
          .insert(
            input.policies.map((p) => ({
              ppd_id: ppd.id,
              policy_name: p.name,
              policy_category: p.category,
              policy_description: p.description,
            }))
          );

        if (policiesError) throw policiesError;
      }

      // Insert data sources
      if (input.dataSourceIds.length > 0) {
        const { error: dsError } = await supabase
          .from('ppd_data_sources')
          .insert(
            input.dataSourceIds.map((dsId) => ({
              ppd_id: ppd.id,
              data_source_id: dsId,
            }))
          );

        if (dsError) throw dsError;
      }

      return ppd;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-program-decisions'] });
    },
  });
}

export function useUpdatePPDStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'draft' | 'active' | 'archived' }) => {
      const { data, error } = await supabase
        .from('product_program_decisions')
        .update({ status })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-program-decisions'] });
    },
  });
}

interface UpdatePPDInput extends CreatePPDInput {
  id: string;
}

export function useUpdateProductProgramDecision() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdatePPDInput) => {
      // Update the PPD
      const { data: ppd, error: ppdError } = await supabase
        .from('product_program_decisions')
        .update({
          name: input.name,
          description: input.description,
          decision_type: input.decisionType,
          allow_multiple_stakeholders: input.allowMultipleStakeholders,
          max_stakeholders: input.maxStakeholders,
          collateral_required: input.collateralRequired,
          allow_multiple_collaterals: input.allowMultipleCollaterals,
          max_collaterals: input.maxCollaterals,
          product_id: input.productId,
          program_id: input.programId,
          custom_product_name: input.customProductName,
          custom_program_name: input.customProgramName,
          ppd_code: input.ppdCode,
        })
        .eq('id', input.id)
        .select()
        .single();

      if (ppdError) throw ppdError;

      // Delete existing policies and data sources
      await supabase.from('ppd_policies').delete().eq('ppd_id', input.id);
      await supabase.from('ppd_data_sources').delete().eq('ppd_id', input.id);

      // Insert new policies
      if (input.policies.length > 0) {
        const { error: policiesError } = await supabase
          .from('ppd_policies')
          .insert(
            input.policies.map((p) => ({
              ppd_id: ppd.id,
              policy_name: p.name,
              policy_category: p.category,
              policy_description: p.description,
            }))
          );

        if (policiesError) throw policiesError;
      }

      // Insert new data sources
      if (input.dataSourceIds.length > 0) {
        const { error: dsError } = await supabase
          .from('ppd_data_sources')
          .insert(
            input.dataSourceIds.map((dsId) => ({
              ppd_id: ppd.id,
              data_source_id: dsId,
            }))
          );

        if (dsError) throw dsError;
      }

      return ppd;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['product-program-decisions'] });
      queryClient.invalidateQueries({ queryKey: ['product-program-decision', variables.id] });
    },
  });
}
