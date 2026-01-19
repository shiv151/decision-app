import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Json } from '@/integrations/supabase/types';

// ==================== INDICATOR MASTER ====================
export interface CreateIndicatorInput {
  indicator_id: string;
  indicator_code: string;
  indicator_name: string;
  data_source_id?: string;
  indicator_category?: string;
  indicator_type?: string;
  data_type?: string;
  unit?: string;
  derivation_type?: string;
  derivation_logic?: string;
  min_value?: number;
  max_value?: number;
  is_active?: boolean;
  enum_data?: string[] | null;
}

export interface UpdateIndicatorInput extends Partial<Omit<CreateIndicatorInput, 'indicator_id'>> {}

export function useCreateIndicator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateIndicatorInput) => {
      const { data, error } = await supabase
        .from('indicator_master')
        .insert({
          indicator_id: input.indicator_id.toUpperCase().replace(/\s+/g, '_'),
          indicator_code: input.indicator_code.toUpperCase().replace(/\s+/g, '_'),
          indicator_name: input.indicator_name,
          data_source_id: input.data_source_id || null,
          indicator_category: input.indicator_category || null,
          indicator_type: input.indicator_type || null,
          data_type: input.data_type || 'Text',
          unit: input.unit || null,
          derivation_type: input.derivation_type || null,
          derivation_logic: input.derivation_logic || null,
          min_value: input.min_value || null,
          max_value: input.max_value || null,
          is_active: input.is_active ?? true,
          enum_data: input.enum_data || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indicators'] });
    },
  });
}

export function useUpdateIndicator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ indicatorId, updates }: { indicatorId: string; updates: UpdateIndicatorInput }) => {
      const { data, error } = await supabase
        .from('indicator_master')
        .update(updates)
        .eq('indicator_id', indicatorId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indicators'] });
    },
  });
}

export function useDeleteIndicator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (indicatorId: string) => {
      const { error } = await supabase
        .from('indicator_master')
        .delete()
        .eq('indicator_id', indicatorId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indicators'] });
    },
  });
}

// ==================== DOC MAPPING ====================
export interface CreateDocMappingInput {
  data_source_id: string;
  document_name: string;
  file_types_allowed?: string[];
  max_size_mb?: number;
  max_file_count?: number;
  is_active?: boolean;
}

export interface UpdateDocMappingInput extends Partial<CreateDocMappingInput> {}

export function useCreateDocMapping() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateDocMappingInput) => {
      const { data, error } = await supabase
        .from('data_source_doc_mapping')
        .insert({
          data_source_id: input.data_source_id,
          document_name: input.document_name,
          file_types_allowed: input.file_types_allowed || [],
          max_size_mb: input.max_size_mb || null,
          max_file_count: input.max_file_count || null,
          is_active: input.is_active ?? true,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doc-mappings'] });
    },
  });
}

export function useUpdateDocMapping() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: UpdateDocMappingInput }) => {
      const { data, error } = await supabase
        .from('data_source_doc_mapping')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doc-mappings'] });
    },
  });
}

export function useDeleteDocMapping() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('data_source_doc_mapping')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doc-mappings'] });
    },
  });
}

// ==================== API MASTER ====================
export interface CreateApiMasterInput {
  api_id: string;
  api_name: string;
  request_json?: Json;
  response_json?: Json;
  processor_response_json_indicators?: Json;
  is_active?: boolean;
}

export interface UpdateApiMasterInput extends Partial<Omit<CreateApiMasterInput, 'api_id'>> {}

export function useCreateApiMaster() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateApiMasterInput) => {
      const { data, error } = await supabase
        .from('data_source_api_master')
        .insert({
          api_id: input.api_id.toUpperCase().replace(/\s+/g, '_'),
          api_name: input.api_name,
          request_json: input.request_json || null,
          response_json: input.response_json || null,
          processor_response_json_indicators: input.processor_response_json_indicators || null,
          is_active: input.is_active ?? true,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-master'] });
      queryClient.invalidateQueries({ queryKey: ['api-master-list'] });
    },
  });
}

export function useUpdateApiMaster() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ apiId, updates }: { apiId: string; updates: UpdateApiMasterInput }) => {
      const { data, error } = await supabase
        .from('data_source_api_master')
        .update(updates)
        .eq('api_id', apiId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-master'] });
      queryClient.invalidateQueries({ queryKey: ['api-master-list'] });
    },
  });
}

export function useDeleteApiMaster() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (apiId: string) => {
      const { error } = await supabase
        .from('data_source_api_master')
        .delete()
        .eq('api_id', apiId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-master'] });
      queryClient.invalidateQueries({ queryKey: ['api-master-list'] });
    },
  });
}

// ==================== API MAPPING ====================
export interface CreateApiMappingInput {
  data_source_id: string;
  api_id: string;
  is_active?: boolean;
}

export interface UpdateApiMappingInput extends Partial<CreateApiMappingInput> {}

export function useCreateApiMapping() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateApiMappingInput) => {
      const { data, error } = await supabase
        .from('data_source_api_mapping')
        .insert({
          data_source_id: input.data_source_id,
          api_id: input.api_id,
          is_active: input.is_active ?? true,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-mappings'] });
    },
  });
}

export function useUpdateApiMapping() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: UpdateApiMappingInput }) => {
      const { data, error } = await supabase
        .from('data_source_api_mapping')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-mappings'] });
    },
  });
}

export function useDeleteApiMapping() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('data_source_api_mapping')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-mappings'] });
    },
  });
}

// ==================== API PARAMS ====================
export interface CreateApiParamsInput {
  api_id: string;
  param_id: string;
  parameter_label?: string;
  parameter_request_json_path?: string;
  param_data_type?: 'Number' | 'Text' | 'Date' | 'Time' | 'DateTime';
  param_min_len?: number;
  param_max_len?: number;
  is_active?: boolean;
}

export interface UpdateApiParamsInput extends Partial<Omit<CreateApiParamsInput, 'api_id' | 'param_id'>> {}

export function useCreateApiParams() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateApiParamsInput) => {
      const { data, error } = await supabase
        .from('api_request_params')
        .insert({
          api_id: input.api_id,
          param_id: input.param_id,
          parameter_label: input.parameter_label || null,
          parameter_request_json_path: input.parameter_request_json_path || null,
          param_data_type: input.param_data_type || 'Text',
          param_min_len: input.param_min_len || null,
          param_max_len: input.param_max_len || null,
          is_active: input.is_active ?? true,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-params'] });
    },
  });
}

export function useUpdateApiParams() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: UpdateApiParamsInput }) => {
      const { data, error } = await supabase
        .from('api_request_params')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-params'] });
    },
  });
}

export function useDeleteApiParams() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('api_request_params')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-params'] });
    },
  });
}

// ==================== POLICY INDICATOR MAP ====================
export interface CreatePolicyIndicatorInput {
  policy_indicator_map_id: string;
  policy_id: string;
  indicator_id?: string;
  rule_operator?: string;
  rule_value?: string;
  rule_weight?: number;
  sequence_order?: number;
  failure_reason_code?: string;
  failure_reason_text?: string;
  is_active?: boolean;
}

export interface UpdatePolicyIndicatorInput extends Partial<Omit<CreatePolicyIndicatorInput, 'policy_indicator_map_id'>> {}

export function useCreatePolicyIndicator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreatePolicyIndicatorInput) => {
      const { data, error } = await supabase
        .from('policy_indicator_map')
        .insert({
          policy_indicator_map_id: input.policy_indicator_map_id.toUpperCase().replace(/\s+/g, '_'),
          policy_id: input.policy_id,
          indicator_id: input.indicator_id || null,
          rule_operator: input.rule_operator || null,
          rule_value: input.rule_value || null,
          rule_weight: input.rule_weight || null,
          sequence_order: input.sequence_order || null,
          failure_reason_code: input.failure_reason_code || null,
          failure_reason_text: input.failure_reason_text || null,
          is_active: input.is_active ?? true,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policies-with-indicators'] });
      queryClient.invalidateQueries({ queryKey: ['policy-indicators'] });
    },
  });
}

export function useUpdatePolicyIndicator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ mappingId, updates }: { mappingId: string; updates: UpdatePolicyIndicatorInput }) => {
      const { data, error } = await supabase
        .from('policy_indicator_map')
        .update(updates)
        .eq('policy_indicator_map_id', mappingId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policies-with-indicators'] });
      queryClient.invalidateQueries({ queryKey: ['policy-indicators'] });
    },
  });
}

export function useDeletePolicyIndicator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (mappingId: string) => {
      const { error } = await supabase
        .from('policy_indicator_map')
        .delete()
        .eq('policy_indicator_map_id', mappingId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policies-with-indicators'] });
      queryClient.invalidateQueries({ queryKey: ['policy-indicators'] });
    },
  });
}
