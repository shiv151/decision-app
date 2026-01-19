import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface IndicatorValue {
  id: string;
  case_id: string;
  instance_id: string;
  indicator_id: string;
  indicator_value: string | null;
}

export interface IndicatorChangeLog {
  id: string;
  case_id: string;
  instance_id: string;
  indicator_id: string;
  old_value: string | null;
  new_value: string | null;
  changed_by: string | null;
  changed_at: string;
}

export function useCaseIndicatorValues(caseId: string | null) {
  return useQuery({
    queryKey: ['case-indicator-values', caseId],
    queryFn: async () => {
      if (!caseId) return [];
      
      const { data, error } = await supabase
        .from('case_indicator_values')
        .select('*')
        .eq('case_id', caseId);

      if (error) throw error;
      return data as IndicatorValue[];
    },
    enabled: !!caseId,
  });
}

export function useIndicatorChangeLog(caseId: string | null, instanceId?: string) {
  return useQuery({
    queryKey: ['indicator-change-log', caseId, instanceId],
    queryFn: async () => {
      if (!caseId) return [];
      
      let query = supabase
        .from('indicator_change_log')
        .select('*')
        .eq('case_id', caseId)
        .order('changed_at', { ascending: false });
      
      if (instanceId) {
        query = query.eq('instance_id', instanceId);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as IndicatorChangeLog[];
    },
    enabled: !!caseId,
  });
}

interface SaveIndicatorValuesInput {
  caseId: string;
  instanceId: string;
  indicatorValues: Record<string, string>;
  previousValues: Record<string, string>;
}

export function useSaveIndicatorValues() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async ({ caseId, instanceId, indicatorValues, previousValues }: SaveIndicatorValuesInput) => {
      const changedBy = user?.email || 'Unknown';
      const changes: Array<{
        indicator_id: string;
        old_value: string | null;
        new_value: string | null;
      }> = [];
      
      // Find changed indicators
      for (const [indicatorId, newValue] of Object.entries(indicatorValues)) {
        const oldValue = previousValues[indicatorId] || null;
        if (oldValue !== newValue) {
          changes.push({
            indicator_id: indicatorId,
            old_value: oldValue,
            new_value: newValue || null,
          });
        }
      }
      
      // Upsert indicator values
      const upsertData = Object.entries(indicatorValues).map(([indicatorId, value]) => ({
        case_id: caseId,
        instance_id: instanceId,
        indicator_id: indicatorId,
        indicator_value: value || null,
      }));
      
      if (upsertData.length > 0) {
        const { error: upsertError } = await supabase
          .from('case_indicator_values')
          .upsert(upsertData, { 
            onConflict: 'instance_id,indicator_id',
            ignoreDuplicates: false 
          });
        
        if (upsertError) throw upsertError;
      }
      
      // Log changes
      if (changes.length > 0) {
        const changeLogEntries = changes.map(change => ({
          case_id: caseId,
          instance_id: instanceId,
          indicator_id: change.indicator_id,
          old_value: change.old_value,
          new_value: change.new_value,
          changed_by: changedBy,
        }));
        
        const { error: logError } = await supabase
          .from('indicator_change_log')
          .insert(changeLogEntries);
        
        if (logError) throw logError;
      }
      
      return { saved: upsertData.length, logged: changes.length };
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['case-indicator-values', variables.caseId] });
      queryClient.invalidateQueries({ queryKey: ['indicator-change-log', variables.caseId] });
    },
  });
}
