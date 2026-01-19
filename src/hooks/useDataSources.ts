import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

type DataSourceMaster = Database['public']['Tables']['data_source_master']['Row'];
type CaptureModeMapping = Database['public']['Tables']['ds_capture_mode_mapping']['Row'];
type CaptureModeMaster = Database['public']['Tables']['capture_mode_master']['Row'];
type IndicatorMaster = Database['public']['Tables']['indicator_master']['Row'];

export interface DataSourceWithRelations extends DataSourceMaster {
  ds_capture_mode_mapping: (CaptureModeMapping & {
    capture_mode_master: CaptureModeMaster | null;
  })[];
  indicator_master: IndicatorMaster[];
}

export function useDataSources() {
  return useQuery({
    queryKey: ['data-sources'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('data_source_master')
        .select(`
          *,
          ds_capture_mode_mapping (
            *,
            capture_mode_master (*)
          ),
          indicator_master (*)
        `)
        .order('data_source_group');

      if (error) throw error;
      return data as DataSourceWithRelations[];
    },
  });
}

// Interfaces for CRUD operations
export interface CreateDataSourceInput {
  source_id: string;
  data_source_group: string;
  level: 'Case' | 'Co-Applicant' | 'Collateral';
  entity_type?: 'Individual' | 'Entity' | 'Both';
  multiple_instance?: boolean;
  min_instances?: number;
  max_instances?: number;
  is_periodic?: boolean;
  period?: string;
}

export interface UpdateDataSourceInput extends Partial<Omit<CreateDataSourceInput, 'source_id'>> {}

export function useCreateDataSource() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateDataSourceInput) => {
      const { data, error } = await supabase
        .from('data_source_master')
        .insert({
          source_id: input.source_id.toUpperCase().replace(/\s+/g, '_'),
          data_source_group: input.data_source_group,
          level: input.level,
          entity_type: input.entity_type || 'Both',
          multiple_instance: input.multiple_instance || false,
          min_instances: input.min_instances || 1,
          max_instances: input.max_instances || 1,
          is_periodic: input.is_periodic || false,
          period: input.period || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['data-sources'] });
    },
  });
}

export function useUpdateDataSource() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ sourceId, updates }: { sourceId: string; updates: UpdateDataSourceInput }) => {
      const { data, error } = await supabase
        .from('data_source_master')
        .update(updates)
        .eq('source_id', sourceId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['data-sources'] });
    },
  });
}

export function useDeleteDataSource() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sourceId: string) => {
      const { error } = await supabase
        .from('data_source_master')
        .delete()
        .eq('source_id', sourceId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['data-sources'] });
    },
  });
}

export function useDataSource(sourceId: string | null) {
  return useQuery({
    queryKey: ['data-source', sourceId],
    queryFn: async () => {
      if (!sourceId) return null;

      const { data, error } = await supabase
        .from('data_source_master')
        .select(`
          *,
          ds_capture_mode_mapping (
            *,
            capture_mode_master (*)
          ),
          indicator_master (*)
        `)
        .eq('source_id', sourceId)
        .maybeSingle();

      if (error) throw error;
      return data as DataSourceWithRelations | null;
    },
    enabled: !!sourceId,
  });
}

export function useCaptureModes() {
  return useQuery({
    queryKey: ['capture-modes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('capture_mode_master')
        .select('*')
        .eq('is_active', true)
        .order('capture_mode_name');

      if (error) throw error;
      return data;
    },
  });
}

export function useIndicators() {
  return useQuery({
    queryKey: ['indicators'],
    queryFn: async () => {
      // Supabase has a default limit of 1000 rows, so we need to fetch in batches
      const pageSize = 1000;
      let allData: any[] = [];
      let page = 0;
      let hasMore = true;

      while (hasMore) {
        const { data, error } = await supabase
          .from('indicator_master')
          .select('*')
          .eq('is_active', true)
          .order('indicator_name')
          .range(page * pageSize, (page + 1) * pageSize - 1);

        if (error) throw error;
        
        if (data && data.length > 0) {
          allData = [...allData, ...data];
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

export function useIndicatorsByDataSource(dataSourceId: string | null) {
  return useQuery({
    queryKey: ['indicators', dataSourceId],
    queryFn: async () => {
      if (!dataSourceId) return [];

      const { data, error } = await supabase
        .from('indicator_master')
        .select('*')
        .eq('data_source_id', dataSourceId)
        .eq('is_active', true)
        .order('indicator_name');

      if (error) throw error;
      return data;
    },
    enabled: !!dataSourceId,
  });
}

// Policy traceability mapping: which policies require which data sources
export interface PolicyDataSourceMapping {
  dataSourceId: string;
  policies: {
    policyId: string;
    policyName: string;
    indicators: {
      indicatorId: string;
      indicatorName: string;
    }[];
  }[];
}

export interface DataSourcesWithTraceability {
  dataSources: DataSourceWithRelations[];
  traceability: PolicyDataSourceMapping[];
}

// Fetch data sources linked to selected policies via policy_indicator_map -> indicator_master
export function useDataSourcesByPolicies(policyIds: string[]) {
  return useQuery({
    queryKey: ['data-sources-by-policies', policyIds],
    queryFn: async (): Promise<DataSourcesWithTraceability> => {
      if (policyIds.length === 0) return { dataSources: [], traceability: [] };

      // Step 1: Get policy details
      const { data: policies, error: polError } = await supabase
        .from('policy_master')
        .select('policy_id, policy_name')
        .in('policy_id', policyIds);

      if (polError) throw polError;

      const policyMap = new Map(
        (policies || []).map(p => [p.policy_id, p.policy_name])
      );

      // Step 2: Get indicator IDs linked to selected policies with full details
      const { data: policyIndicators, error: pimError } = await supabase
        .from('policy_indicator_map')
        .select('policy_id, indicator_id')
        .in('policy_id', policyIds)
        .eq('is_active', true);

      if (pimError) throw pimError;

      const indicatorIds = [...new Set(
        (policyIndicators || [])
          .map(pi => pi.indicator_id)
          .filter(Boolean) as string[]
      )];

      if (indicatorIds.length === 0) return { dataSources: [], traceability: [] };

      // Step 3: Get indicator details with data source IDs
      const { data: indicators, error: indError } = await supabase
        .from('indicator_master')
        .select('indicator_id, indicator_name, data_source_id')
        .in('indicator_id', indicatorIds)
        .eq('is_active', true);

      if (indError) throw indError;

      const indicatorMap = new Map(
        (indicators || []).map(ind => [ind.indicator_id, ind])
      );

      const dataSourceIds = [...new Set(
        (indicators || [])
          .map(ind => ind.data_source_id)
          .filter(Boolean) as string[]
      )];

      if (dataSourceIds.length === 0) return { dataSources: [], traceability: [] };

      // Step 4: Build traceability mapping
      const traceabilityMap = new Map<string, PolicyDataSourceMapping>();

      for (const pi of policyIndicators || []) {
        if (!pi.indicator_id) continue;
        const indicator = indicatorMap.get(pi.indicator_id);
        if (!indicator || !indicator.data_source_id) continue;

        const dsId = indicator.data_source_id;
        
        if (!traceabilityMap.has(dsId)) {
          traceabilityMap.set(dsId, {
            dataSourceId: dsId,
            policies: [],
          });
        }

        const entry = traceabilityMap.get(dsId)!;
        let policyEntry = entry.policies.find(p => p.policyId === pi.policy_id);
        
        if (!policyEntry) {
          policyEntry = {
            policyId: pi.policy_id,
            policyName: policyMap.get(pi.policy_id) || pi.policy_id,
            indicators: [],
          };
          entry.policies.push(policyEntry);
        }

        if (!policyEntry.indicators.find(i => i.indicatorId === indicator.indicator_id)) {
          policyEntry.indicators.push({
            indicatorId: indicator.indicator_id,
            indicatorName: indicator.indicator_name,
          });
        }
      }

      // Step 5: Get full data source details with capture modes and indicators
      const { data: dataSources, error: dsError } = await supabase
        .from('data_source_master')
        .select(`
          *,
          ds_capture_mode_mapping (
            *,
            capture_mode_master (*)
          ),
          indicator_master (*)
        `)
        .in('source_id', dataSourceIds)
        .order('data_source_group');

      if (dsError) throw dsError;

      return {
        dataSources: dataSources as DataSourceWithRelations[],
        traceability: Array.from(traceabilityMap.values()),
      };
    },
    enabled: policyIds.length > 0,
  });
}
