import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// Fetch APIs mapped to a specific data source
export function useApiMappingsByDataSource(dataSourceId: string | null) {
  return useQuery({
    queryKey: ['api-mappings-by-ds', dataSourceId],
    queryFn: async () => {
      if (!dataSourceId) return [];
      
      const { data, error } = await supabase
        .from('data_source_api_mapping')
        .select(`
          id,
          api_id,
          data_source_id,
          is_active,
          data_source_api_master (
            api_id,
            api_name,
            request_json,
            response_json,
            is_active
          )
        `)
        .eq('data_source_id', dataSourceId)
        .eq('is_active', true);

      if (error) throw error;
      return data || [];
    },
    enabled: !!dataSourceId,
  });
}

// Fetch parameters for a specific API
export function useApiParams(apiId: string | null) {
  return useQuery({
    queryKey: ['api-params-by-api', apiId],
    queryFn: async () => {
      if (!apiId) return [];
      
      const { data, error } = await supabase
        .from('api_request_params')
        .select('*')
        .eq('api_id', apiId)
        .eq('is_active', true)
        .order('param_id');

      if (error) throw error;
      return data || [];
    },
    enabled: !!apiId,
  });
}

// Fetch all APIs mapped to a data source with their parameters
export function useApiMappingsWithParams(dataSourceId: string | null) {
  return useQuery({
    queryKey: ['api-mappings-with-params', dataSourceId],
    queryFn: async () => {
      if (!dataSourceId) return [];
      
      // First get API mappings
      const { data: mappings, error: mappingError } = await supabase
        .from('data_source_api_mapping')
        .select(`
          id,
          api_id,
          data_source_id,
          is_active,
          data_source_api_master (
            api_id,
            api_name,
            request_json,
            response_json,
            is_active
          )
        `)
        .eq('data_source_id', dataSourceId)
        .eq('is_active', true);

      if (mappingError) throw mappingError;
      if (!mappings || mappings.length === 0) return [];
      
      // Get all API IDs
      const apiIds = mappings.map(m => m.api_id);
      
      // Fetch params for all APIs
      const { data: params, error: paramsError } = await supabase
        .from('api_request_params')
        .select('*')
        .in('api_id', apiIds)
        .eq('is_active', true)
        .order('param_id');

      if (paramsError) throw paramsError;
      
      // Group params by api_id
      const paramsByApi: Record<string, typeof params> = {};
      (params || []).forEach(param => {
        if (!paramsByApi[param.api_id]) {
          paramsByApi[param.api_id] = [];
        }
        paramsByApi[param.api_id].push(param);
      });
      
      // Combine mappings with their params
      return mappings.map(mapping => ({
        ...mapping,
        params: paramsByApi[mapping.api_id] || [],
      }));
    },
    enabled: !!dataSourceId,
  });
}
