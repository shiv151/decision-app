import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { useAuth } from '@/contexts/AuthContext';

type CaseRow = Database['public']['Tables']['cases']['Row'];
type CaseStakeholder = Database['public']['Tables']['case_stakeholders']['Row'];
type CaseCollateral = Database['public']['Tables']['case_collaterals']['Row'];
type CaseReferenceId = Database['public']['Tables']['case_reference_ids']['Row'];
type CaseDataSourceInstance = Database['public']['Tables']['case_data_source_instances']['Row'];

export interface CaseWithRelations extends CaseRow {
  case_stakeholders: CaseStakeholder[];
  case_collaterals: CaseCollateral[];
  case_reference_ids: CaseReferenceId[];
  case_data_source_instances: CaseDataSourceInstance[];
  product_program_decisions: Database['public']['Tables']['product_program_decisions']['Row'] | null;
}

export function useCases() {
  const { isSuperAdmin, accessibleProducts } = useAuth();
  
  return useQuery({
    queryKey: ['cases', isSuperAdmin, accessibleProducts],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('cases')
        .select(`
          *,
          case_stakeholders (*),
          case_collaterals (*),
          case_reference_ids (*),
          case_data_source_instances (*),
          product_program_decisions (*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Filter cases by accessible products (client-side filtering)
      if (isSuperAdmin) {
        return data as CaseWithRelations[];
      }
      
      return (data as CaseWithRelations[]).filter(c => {
        const productId = c.product_program_decisions?.product_id;
        // If no product_id (custom product), allow access
        if (!productId) return true;
        return accessibleProducts.includes(productId);
      });
    },
  });
}

export function useCase(id: string | null) {
  return useQuery({
    queryKey: ['case', id],
    queryFn: async () => {
      if (!id) return null;

      const { data, error } = await supabase
        .from('cases')
        .select(`
          *,
          case_stakeholders (*),
          case_collaterals (*),
          case_reference_ids (*),
          case_data_source_instances (*),
          product_program_decisions (
            *,
            ppd_data_sources (
              *,
              data_source_master (*)
            )
          )
        `)
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

interface CreateCaseInput {
  caseId: string;
  referenceName?: string;
  ppdId: string;
  referenceIds: string[];
}

export function useCreateCase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateCaseInput) => {
      // Create the case
      const { data: caseData, error: caseError } = await supabase
        .from('cases')
        .insert({
          case_id: input.caseId,
          reference_name: input.referenceName,
          ppd_id: input.ppdId,
          status: 'draft',
        })
        .select()
        .single();

      if (caseError) throw caseError;

      // Insert reference IDs
      if (input.referenceIds.length > 0) {
        const validRefs = input.referenceIds.filter((r) => r.trim() !== '');
        if (validRefs.length > 0) {
          const { error: refError } = await supabase
            .from('case_reference_ids')
            .insert(
              validRefs.map((refValue) => ({
                case_id: caseData.id,
                reference_value: refValue,
              }))
            );

          if (refError) throw refError;
        }
      }

      return caseData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cases'] });
    },
  });
}

interface AddStakeholdersInput {
  caseId: string;
  stakeholders: {
    stakeholderId?: string;
    referenceName: string;
    role: 'applicant' | 'co_applicant' | 'operational_contact' | 'others';
    referenceId?: string;
  }[];
}

export function useAddStakeholders() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: AddStakeholdersInput) => {
      const { error } = await supabase
        .from('case_stakeholders')
        .insert(
          input.stakeholders.map((s) => ({
            case_id: input.caseId,
            stakeholder_id: s.stakeholderId,
            reference_name: s.referenceName,
            role: s.role,
            reference_id: s.referenceId,
          }))
        );

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['case', variables.caseId] });
      queryClient.invalidateQueries({ queryKey: ['cases'] });
    },
  });
}

interface AddCollateralsInput {
  caseId: string;
  collaterals: {
    collateralId?: string;
    referenceName: string;
    collateralType: 'immovable_property' | 'machinery' | 'equipment' | 'stock' | 'movable_property' | 'gold' | 'others';
    referenceId?: string;
  }[];
}

export function useAddCollaterals() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: AddCollateralsInput) => {
      const { error } = await supabase
        .from('case_collaterals')
        .insert(
          input.collaterals.map((c) => ({
            case_id: input.caseId,
            collateral_id: c.collateralId,
            reference_name: c.referenceName,
            collateral_type: c.collateralType,
            reference_id: c.referenceId,
          }))
        );

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['case', variables.caseId] });
      queryClient.invalidateQueries({ queryKey: ['cases'] });
    },
  });
}

export function useUpdateCaseStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'draft' | 'in_progress' | 'completed' | 'cancelled' }) => {
      const { data, error } = await supabase
        .from('cases')
        .update({ status })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['case', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['cases'] });
    },
  });
}

// Update stakeholder mutation
interface UpdateStakeholderInput {
  id: string;
  caseId: string;
  stakeholderId?: string;
  referenceName: string;
  role: 'applicant' | 'co_applicant' | 'operational_contact' | 'others';
  referenceId?: string;
}

export function useUpdateStakeholder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdateStakeholderInput) => {
      const { data, error } = await supabase
        .from('case_stakeholders')
        .update({
          stakeholder_id: input.stakeholderId,
          reference_name: input.referenceName,
          role: input.role,
          reference_id: input.referenceId,
        })
        .eq('id', input.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['case', variables.caseId] });
      queryClient.invalidateQueries({ queryKey: ['cases'] });
    },
  });
}

// Delete stakeholder mutation
export function useDeleteStakeholder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, caseId }: { id: string; caseId: string }) => {
      const { error } = await supabase
        .from('case_stakeholders')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['case', variables.caseId] });
      queryClient.invalidateQueries({ queryKey: ['cases'] });
    },
  });
}

// Update collateral mutation
interface UpdateCollateralInput {
  id: string;
  caseId: string;
  collateralId?: string;
  referenceName: string;
  collateralType: 'immovable_property' | 'machinery' | 'equipment' | 'stock' | 'movable_property' | 'gold' | 'others';
  referenceId?: string;
}

export function useUpdateCollateral() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdateCollateralInput) => {
      const { data, error } = await supabase
        .from('case_collaterals')
        .update({
          collateral_id: input.collateralId,
          reference_name: input.referenceName,
          collateral_type: input.collateralType,
          reference_id: input.referenceId,
        })
        .eq('id', input.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['case', variables.caseId] });
      queryClient.invalidateQueries({ queryKey: ['cases'] });
    },
  });
}

// Delete collateral mutation
export function useDeleteCollateral() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, caseId }: { id: string; caseId: string }) => {
      const { error } = await supabase
        .from('case_collaterals')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['case', variables.caseId] });
      queryClient.invalidateQueries({ queryKey: ['cases'] });
    },
  });
}
