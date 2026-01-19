import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface PolicyMaster {
  policy_id: string;
  policy_code: string;
  policy_name: string;
  description: string | null;
  policy_type: string | null;
  policy_dimension: string | null;
  decision_outcome_type: string | null;
  is_active: boolean | null;
  status: string | null;
  version: string | null;
  effective_from: string | null;
  effective_to: string | null;
  override_allowed: boolean | null;
}

export interface PolicyIndicatorMap {
  policy_indicator_map_id: string;
  policy_id: string;
  indicator_id: string | null;
  rule_operator: string | null;
  rule_value: string | null;
  rule_weight: number | null;
  sequence_order: number | null;
  failure_reason_code: string | null;
  failure_reason_text: string | null;
  is_active: boolean | null;
}

export interface PolicyWithIndicators extends PolicyMaster {
  indicators: PolicyIndicatorMap[];
}

export function usePolicies() {
  return useQuery({
    queryKey: ['policies'],
    queryFn: async () => {
      // Fetch all policies with pagination
      const pageSize = 1000;
      let allData: PolicyMaster[] = [];
      let page = 0;
      let hasMore = true;

      while (hasMore) {
        const { data, error } = await supabase
          .from('policy_master')
          .select('*')
          .eq('is_active', true)
          .order('policy_name')
          .range(page * pageSize, (page + 1) * pageSize - 1);

        if (error) throw error;
        
        if (data && data.length > 0) {
          allData = [...allData, ...(data as PolicyMaster[])];
          hasMore = data.length === pageSize;
          page++;
        } else {
          hasMore = false;
        }
      }

      return allData;
    },
  });
}

export function usePoliciesWithIndicators() {
  return useQuery({
    queryKey: ['policies-with-indicators'],
    queryFn: async () => {
      // Fetch all policies with pagination
      const pageSize = 1000;
      let allPolicies: PolicyMaster[] = [];
      let page = 0;
      let hasMore = true;

      while (hasMore) {
        const { data, error } = await supabase
          .from('policy_master')
          .select('*')
          .eq('is_active', true)
          .order('policy_name')
          .range(page * pageSize, (page + 1) * pageSize - 1);

        if (error) throw error;
        
        if (data && data.length > 0) {
          allPolicies = [...allPolicies, ...(data as PolicyMaster[])];
          hasMore = data.length === pageSize;
          page++;
        } else {
          hasMore = false;
        }
      }

      // Fetch all policy indicator mappings with pagination
      let allIndicators: PolicyIndicatorMap[] = [];
      page = 0;
      hasMore = true;

      while (hasMore) {
        const { data, error } = await supabase
          .from('policy_indicator_map')
          .select('*')
          .eq('is_active', true)
          .range(page * pageSize, (page + 1) * pageSize - 1);

        if (error) throw error;
        
        if (data && data.length > 0) {
          allIndicators = [...allIndicators, ...(data as PolicyIndicatorMap[])];
          hasMore = data.length === pageSize;
          page++;
        } else {
          hasMore = false;
        }
      }

      // Combine policies with their indicators
      const policiesWithIndicators: PolicyWithIndicators[] = allPolicies.map(policy => ({
        ...policy,
        indicators: allIndicators.filter(ind => ind.policy_id === policy.policy_id),
      }));

      return policiesWithIndicators;
    },
  });
}

// Interfaces for CRUD operations
export interface CreatePolicyInput {
  policy_code: string;
  policy_name: string;
  description?: string;
  policy_type?: string;
  policy_dimension?: string;
  decision_outcome_type?: string;
  version?: string;
  override_allowed?: boolean;
}

export interface UpdatePolicyInput extends Partial<CreatePolicyInput> {
  is_active?: boolean;
}

function generatePolicyId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  return `POL_${timestamp}`;
}

export function useCreatePolicy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreatePolicyInput) => {
      const policyId = generatePolicyId();
      
      const { data, error } = await supabase
        .from('policy_master')
        .insert({
          policy_id: policyId,
          policy_code: input.policy_code.toUpperCase().replace(/\s+/g, '_'),
          policy_name: input.policy_name,
          description: input.description || null,
          policy_type: input.policy_type || null,
          policy_dimension: input.policy_dimension || null,
          decision_outcome_type: input.decision_outcome_type || null,
          version: input.version || '1.0',
          override_allowed: input.override_allowed ?? true,
          is_active: true,
          status: 'active',
        })
        .select()
        .single();

      if (error) throw error;
      return data as PolicyMaster;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policies'] });
      queryClient.invalidateQueries({ queryKey: ['policies-with-indicators'] });
    },
  });
}

export function useUpdatePolicy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ policyId, updates }: { policyId: string; updates: UpdatePolicyInput }) => {
      const { data, error } = await supabase
        .from('policy_master')
        .update({
          ...updates,
          policy_code: updates.policy_code?.toUpperCase().replace(/\s+/g, '_'),
        })
        .eq('policy_id', policyId)
        .select()
        .single();

      if (error) throw error;
      return data as PolicyMaster;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policies'] });
      queryClient.invalidateQueries({ queryKey: ['policies-with-indicators'] });
    },
  });
}

export function useDeletePolicy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (policyId: string) => {
      // Soft delete by setting is_active to false
      const { error } = await supabase
        .from('policy_master')
        .update({ is_active: false })
        .eq('policy_id', policyId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policies'] });
      queryClient.invalidateQueries({ queryKey: ['policies-with-indicators'] });
    },
  });
}

// Map policy_dimension to display categories
export function getPolicyCategory(dimension: string | null): string {
  const categoryMap: Record<string, string> = {
    'CREDIT_BUREAU': 'Credit',
    'IDENTITY': 'Identity',
    'INCOME': 'Income',
    'KYC': 'KYC',
    'RISK': 'Risk',
    'COMPLIANCE': 'Compliance',
    'BUREAU': 'Credit',
  };
  
  if (!dimension) return 'Other';
  
  // Try exact match first
  if (categoryMap[dimension]) return categoryMap[dimension];
  
  // Try partial match
  const upperDimension = dimension.toUpperCase();
  for (const [key, value] of Object.entries(categoryMap)) {
    if (upperDimension.includes(key)) return value;
  }
  
  return 'Other';
}
