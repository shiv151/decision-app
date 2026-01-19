import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface PolicyIndicatorMapping {
  indicator_id: string;
  data_source_id: string;
  policy_id: string;
}

export function usePolicyIndicators() {
  return useQuery({
    queryKey: ['policy-indicators'],
    queryFn: async () => {
      // Step 1: Get all active policy indicator mappings
      const pageSize = 1000;
      let allPolicyMappings: Array<{ indicator_id: string; policy_id: string }> = [];
      let page = 0;
      let hasMore = true;

      while (hasMore) {
        const { data, error } = await supabase
          .from('policy_indicator_map')
          .select('indicator_id, policy_id')
          .eq('is_active', true)
          .not('indicator_id', 'is', null)
          .range(page * pageSize, (page + 1) * pageSize - 1);

        if (error) throw error;

        if (data && data.length > 0) {
          allPolicyMappings = [...allPolicyMappings, ...data.filter(d => d.indicator_id)];
          hasMore = data.length === pageSize;
          page++;
        } else {
          hasMore = false;
        }
      }

      // Get unique indicator IDs
      const uniqueIndicatorIds = [...new Set(allPolicyMappings.map(m => m.indicator_id))];
      
      if (uniqueIndicatorIds.length === 0) {
        return [];
      }

      // Step 2: Get data_source_id for each indicator from indicator_master
      // Fetch in batches to avoid query limits
      const batchSize = 100;
      const indicatorDataSourceMap = new Map<string, string>();
      
      for (let i = 0; i < uniqueIndicatorIds.length; i += batchSize) {
        const batch = uniqueIndicatorIds.slice(i, i + batchSize);
        const { data: indicators, error: indicatorError } = await supabase
          .from('indicator_master')
          .select('indicator_id, data_source_id')
          .in('indicator_id', batch)
          .eq('is_active', true);

        if (indicatorError) throw indicatorError;

        indicators?.forEach(ind => {
          if (ind.indicator_id && ind.data_source_id) {
            indicatorDataSourceMap.set(ind.indicator_id, ind.data_source_id);
          }
        });
      }

      // Step 3: Combine the data
      const result: PolicyIndicatorMapping[] = [];
      const seen = new Set<string>();

      allPolicyMappings.forEach(pm => {
        const dataSourceId = indicatorDataSourceMap.get(pm.indicator_id);
        if (dataSourceId && !seen.has(pm.indicator_id)) {
          seen.add(pm.indicator_id);
          result.push({
            indicator_id: pm.indicator_id,
            data_source_id: dataSourceId,
            policy_id: pm.policy_id,
          });
        }
      });

      return result;
    },
  });
}

// Get set of indicator IDs that are mapped to policies for quick lookup
export function usePolicyIndicatorIds() {
  const { data: mappings, isLoading, error } = usePolicyIndicators();
  
  const indicatorIds = new Set<string>(mappings?.map(m => m.indicator_id) || []);
  const indicatorsByDataSource = new Map<string, Set<string>>();
  
  mappings?.forEach(m => {
    if (!indicatorsByDataSource.has(m.data_source_id)) {
      indicatorsByDataSource.set(m.data_source_id, new Set());
    }
    indicatorsByDataSource.get(m.data_source_id)!.add(m.indicator_id);
  });
  
  return {
    indicatorIds,
    indicatorsByDataSource,
    isLoading,
    error,
  };
}
