import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface CaseDataSourceInstance {
  id: string;
  case_id: string;
  data_source_id: string;
  instance_number: number;
  level: string;
  entity_id: string | null;
  status: 'pending' | 'input_complete' | 'processing' | 'processed' | 'failed' | 'not_applicable';
  created_at: string;
  updated_at: string;
}

export function useCaseDataSourceInstances(caseId: string | null) {
  return useQuery({
    queryKey: ['case-data-source-instances', caseId],
    queryFn: async () => {
      if (!caseId) return [];
      
      const { data, error } = await supabase
        .from('case_data_source_instances')
        .select('*')
        .eq('case_id', caseId);

      if (error) throw error;
      return data as CaseDataSourceInstance[];
    },
    enabled: !!caseId,
  });
}

interface CreateInstancesInput {
  caseId: string;
  instances: Array<{
    data_source_id: string;
    level: string;
    entity_id?: string | null;
    instance_number?: number;
  }>;
}

export function useCreateCaseDataSourceInstances() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ caseId, instances }: CreateInstancesInput) => {
      const insertData = instances.map(inst => ({
        case_id: caseId,
        data_source_id: inst.data_source_id,
        level: inst.level,
        entity_id: inst.entity_id || null,
        instance_number: inst.instance_number || 1,
        status: 'pending' as const,
      }));
      
      const { data, error } = await supabase
        .from('case_data_source_instances')
        .insert(insertData)
        .select();
      
      if (error) throw error;
      return data as CaseDataSourceInstance[];
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['case-data-source-instances', variables.caseId] });
    },
  });
}

interface UpdateInstanceStatusInput {
  instanceId: string;
  status: 'pending' | 'input_complete' | 'processing' | 'processed' | 'failed' | 'not_applicable';
  caseId: string;
}

export function useUpdateInstanceStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ instanceId, status }: UpdateInstanceStatusInput) => {
      const { data, error } = await supabase
        .from('case_data_source_instances')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', instanceId)
        .select()
        .single();
      
      if (error) throw error;
      return data as CaseDataSourceInstance;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['case-data-source-instances', variables.caseId] });
    },
  });
}

interface AddInstanceInput {
  caseId: string;
  dataSourceId: string;
  level: string;
  entityId?: string | null;
}

export function useAddInstance() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ caseId, dataSourceId, level, entityId }: AddInstanceInput) => {
      // Get current max instance number
      const { data: existing, error: fetchError } = await supabase
        .from('case_data_source_instances')
        .select('instance_number')
        .eq('case_id', caseId)
        .eq('data_source_id', dataSourceId)
        .eq('level', level);
      
      if (fetchError) throw fetchError;
      
      const maxNumber = existing?.reduce((max, inst) => Math.max(max, inst.instance_number), 0) || 0;
      
      const { data, error } = await supabase
        .from('case_data_source_instances')
        .insert({
          case_id: caseId,
          data_source_id: dataSourceId,
          level,
          entity_id: entityId || null,
          instance_number: maxNumber + 1,
          status: 'pending',
        })
        .select()
        .single();
      
      if (error) throw error;
      return data as CaseDataSourceInstance;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['case-data-source-instances', variables.caseId] });
    },
  });
}
