import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type ImportMode = 'clean' | 'replace' | 'append';

export interface ImportResult {
  success: number;
  failed: number;
  deleted?: number;
  rejected: {
    row: number;
    data: Record<string, unknown>;
    error: string;
  }[];
}

export function useBulkImportIndicators() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ records, mode }: { records: Record<string, unknown>[]; mode: ImportMode }): Promise<ImportResult> => {
      const result: ImportResult = { success: 0, failed: 0, deleted: 0, rejected: [] };
      
      // Clean mode: delete all existing records first
      if (mode === 'clean') {
        const { data: deleted, error } = await supabase
          .from('indicator_master')
          .delete()
          .neq('indicator_id', '')
          .select('indicator_id');
        
        if (error) {
          throw new Error(`Failed to clean table: ${error.message}`);
        }
        result.deleted = deleted?.length || 0;
      }

      // Get existing IDs for append mode duplicate checking
      let existingIds = new Set<string>();
      if (mode === 'append') {
        const { data: existing } = await supabase
          .from('indicator_master')
          .select('indicator_id');
        existingIds = new Set((existing || []).map(r => r.indicator_id));
      }
      
      // Process in batches of 100 for better performance
      const batchSize = 100;
      
      for (let i = 0; i < records.length; i += batchSize) {
        const batch = records.slice(i, i + batchSize);
        
        for (let j = 0; j < batch.length; j++) {
          const record = batch[j];
          const rowNum = i + j + 2; // +2 for 1-indexed and header row
          
          try {
            // Validate required fields
            if (!record.indicator_id) {
              result.rejected.push({
                row: rowNum,
                data: record,
                error: 'Missing required field: indicator_id'
              });
              result.failed++;
              continue;
            }

            if (!record.indicator_code) {
              result.rejected.push({
                row: rowNum,
                data: record,
                error: 'Missing required field: indicator_code'
              });
              result.failed++;
              continue;
            }

            if (!record.indicator_name) {
              result.rejected.push({
                row: rowNum,
                data: record,
                error: 'Missing required field: indicator_name'
              });
              result.failed++;
              continue;
            }

            // Check for duplicates in append mode
            if (mode === 'append' && existingIds.has(String(record.indicator_id))) {
              result.rejected.push({
                row: rowNum,
                data: record,
                error: 'Duplicate: Record with this indicator_id already exists'
              });
              result.failed++;
              continue;
            }

            const insertData = {
              indicator_id: String(record.indicator_id),
              indicator_code: String(record.indicator_code),
              indicator_name: String(record.indicator_name),
              data_source_id: record.data_source_id ? String(record.data_source_id) : null,
              indicator_category: record.indicator_category ? String(record.indicator_category) : null,
              indicator_type: record.indicator_type ? String(record.indicator_type) : null,
              data_type: record.data_type ? String(record.data_type) : null,
              derivation_type: record.derivation_type ? String(record.derivation_type) : null,
              derivation_logic: record.derivation_logic ? String(record.derivation_logic) : null,
              unit: record.unit ? String(record.unit) : null,
              is_active: true,
            };

            // Use upsert for replace mode, insert for clean/append
            const { error } = mode === 'replace'
              ? await supabase.from('indicator_master').upsert(insertData, { onConflict: 'indicator_id' })
              : await supabase.from('indicator_master').insert(insertData);

            if (error) {
              result.rejected.push({
                row: rowNum,
                data: record,
                error: error.message
              });
              result.failed++;
            } else {
              result.success++;
            }
          } catch (err) {
            result.rejected.push({
              row: rowNum,
              data: record,
              error: err instanceof Error ? err.message : 'Unknown error'
            });
            result.failed++;
          }
        }
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['indicators'] });
    },
  });
}

export function useBulkImportDataSources() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ records, mode }: { records: Record<string, unknown>[]; mode: ImportMode }): Promise<ImportResult> => {
      const result: ImportResult = { success: 0, failed: 0, deleted: 0, rejected: [] };
      
      if (mode === 'clean') {
        const { data: deleted, error } = await supabase
          .from('data_source_master')
          .delete()
          .neq('source_id', '')
          .select('source_id');
        
        if (error) throw new Error(`Failed to clean table: ${error.message}`);
        result.deleted = deleted?.length || 0;
      }

      let existingIds = new Set<string>();
      if (mode === 'append') {
        const { data: existing } = await supabase.from('data_source_master').select('source_id');
        existingIds = new Set((existing || []).map(r => r.source_id));
      }
      
      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        const rowNum = i + 2;
        
        try {
          if (!record.source_id) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: source_id' });
            result.failed++;
            continue;
          }

          if (!record.data_source_group) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: data_source_group' });
            result.failed++;
            continue;
          }

          if (!record.level) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: level (Case, Co-Applicant, or Collateral)' });
            result.failed++;
            continue;
          }

          const validLevels = ['Case', 'Co-Applicant', 'Collateral'];
          if (!validLevels.includes(String(record.level))) {
            result.rejected.push({ row: rowNum, data: record, error: `Invalid level. Must be one of: ${validLevels.join(', ')}` });
            result.failed++;
            continue;
          }

          if (mode === 'append' && existingIds.has(String(record.source_id))) {
            result.rejected.push({ row: rowNum, data: record, error: 'Duplicate: Record with this source_id already exists' });
            result.failed++;
            continue;
          }

          const insertData = {
            source_id: String(record.source_id),
            data_source_group: String(record.data_source_group),
            level: String(record.level) as 'Case' | 'Co-Applicant' | 'Collateral',
            entity_type: record.entity_type ? String(record.entity_type) as 'Individual' | 'Entity' | 'Both' : null,
            multiple_instance: record.multiple_instance === true || record.multiple_instance === 'true' || record.multiple_instance === 'Yes',
            min_instances: record.min_instances ? Number(record.min_instances) : null,
            max_instances: record.max_instances ? Number(record.max_instances) : null,
            is_periodic: record.is_periodic === true || record.is_periodic === 'true' || record.is_periodic === 'Yes',
            period: record.period ? String(record.period) : null,
          };

          const { error } = mode === 'replace'
            ? await supabase.from('data_source_master').upsert(insertData, { onConflict: 'source_id' })
            : await supabase.from('data_source_master').insert(insertData);

          if (error) {
            result.rejected.push({ row: rowNum, data: record, error: error.message });
            result.failed++;
          } else {
            result.success++;
          }
        } catch (err) {
          result.rejected.push({ row: rowNum, data: record, error: err instanceof Error ? err.message : 'Unknown error' });
          result.failed++;
        }
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['data-sources'] });
    },
  });
}

export function useBulkImportPolicies() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ records, mode }: { records: Record<string, unknown>[]; mode: ImportMode }): Promise<ImportResult> => {
      const result: ImportResult = { success: 0, failed: 0, deleted: 0, rejected: [] };
      
      if (mode === 'clean') {
        const { data: deleted, error } = await supabase
          .from('policy_master')
          .delete()
          .neq('policy_id', '')
          .select('policy_id');
        
        if (error) throw new Error(`Failed to clean table: ${error.message}`);
        result.deleted = deleted?.length || 0;
      }

      let existingIds = new Set<string>();
      if (mode === 'append') {
        const { data: existing } = await supabase.from('policy_master').select('policy_id');
        existingIds = new Set((existing || []).map(r => r.policy_id));
      }
      
      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        const rowNum = i + 2;
        
        try {
          if (!record.policy_id) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: policy_id' });
            result.failed++;
            continue;
          }

          if (!record.policy_code) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: policy_code' });
            result.failed++;
            continue;
          }

          if (!record.policy_name) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: policy_name' });
            result.failed++;
            continue;
          }

          if (mode === 'append' && existingIds.has(String(record.policy_id))) {
            result.rejected.push({ row: rowNum, data: record, error: 'Duplicate: Record with this policy_id already exists' });
            result.failed++;
            continue;
          }

          const insertData = {
            policy_id: String(record.policy_id),
            policy_code: String(record.policy_code),
            policy_name: String(record.policy_name),
            description: record.description ? String(record.description) : null,
            policy_dimension: record.policy_dimension ? String(record.policy_dimension) : null,
            policy_type: record.policy_type ? String(record.policy_type) : null,
            decision_outcome_type: record.decision_outcome_type ? String(record.decision_outcome_type) : null,
            version: record.version ? String(record.version) : null,
            is_active: record.is_active !== false && record.is_active !== 'false' && record.is_active !== 'No',
          };

          const { error } = mode === 'replace'
            ? await supabase.from('policy_master').upsert(insertData, { onConflict: 'policy_id' })
            : await supabase.from('policy_master').insert(insertData);

          if (error) {
            result.rejected.push({ row: rowNum, data: record, error: error.message });
            result.failed++;
          } else {
            result.success++;
          }
        } catch (err) {
          result.rejected.push({ row: rowNum, data: record, error: err instanceof Error ? err.message : 'Unknown error' });
          result.failed++;
        }
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policies'] });
    },
  });
}

export function useBulkImportProducts() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ records, mode }: { records: Record<string, unknown>[]; mode: ImportMode }): Promise<ImportResult> => {
      const result: ImportResult = { success: 0, failed: 0, deleted: 0, rejected: [] };
      
      if (mode === 'clean') {
        const { data: deleted, error } = await supabase
          .from('product_master')
          .delete()
          .neq('product_id', '')
          .select('product_id');
        
        if (error) throw new Error(`Failed to clean table: ${error.message}`);
        result.deleted = deleted?.length || 0;
      }

      let existingIds = new Set<string>();
      if (mode === 'append') {
        const { data: existing } = await supabase.from('product_master').select('product_id');
        existingIds = new Set((existing || []).map(r => r.product_id));
      }
      
      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        const rowNum = i + 2;
        
        try {
          if (!record.product_id) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: product_id' });
            result.failed++;
            continue;
          }

          if (!record.product_code) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: product_code' });
            result.failed++;
            continue;
          }

          if (!record.product_name) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: product_name' });
            result.failed++;
            continue;
          }

          if (!record.product_type) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: product_type' });
            result.failed++;
            continue;
          }

          if (!record.segment) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: segment' });
            result.failed++;
            continue;
          }

          if (mode === 'append' && existingIds.has(String(record.product_id))) {
            result.rejected.push({ row: rowNum, data: record, error: 'Duplicate: Record with this product_id already exists' });
            result.failed++;
            continue;
          }

          const insertData = {
            product_id: String(record.product_id),
            product_code: String(record.product_code),
            product_name: String(record.product_name),
            product_type: String(record.product_type),
            segment: String(record.segment),
            description: record.description ? String(record.description) : null,
            secured_flag: record.secured_flag === true || record.secured_flag === 'true' || record.secured_flag === 'Yes',
            collateral_type: record.collateral_type ? String(record.collateral_type) : null,
            min_amount: record.min_amount ? Number(record.min_amount) : null,
            max_amount: record.max_amount ? Number(record.max_amount) : null,
            currency: record.currency ? String(record.currency) : 'INR',
            active_flag: record.active_flag !== false && record.active_flag !== 'false' && record.active_flag !== 'No',
          };

          const { error } = mode === 'replace'
            ? await supabase.from('product_master').upsert(insertData, { onConflict: 'product_id' })
            : await supabase.from('product_master').insert(insertData);

          if (error) {
            result.rejected.push({ row: rowNum, data: record, error: error.message });
            result.failed++;
          } else {
            result.success++;
          }
        } catch (err) {
          result.rejected.push({ row: rowNum, data: record, error: err instanceof Error ? err.message : 'Unknown error' });
          result.failed++;
        }
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

export function useBulkImportPrograms() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ records, mode }: { records: Record<string, unknown>[]; mode: ImportMode }): Promise<ImportResult> => {
      const result: ImportResult = { success: 0, failed: 0, deleted: 0, rejected: [] };
      
      if (mode === 'clean') {
        const { data: deleted, error } = await supabase
          .from('program_master')
          .delete()
          .neq('program_id', '')
          .select('program_id');
        
        if (error) throw new Error(`Failed to clean table: ${error.message}`);
        result.deleted = deleted?.length || 0;
      }

      let existingIds = new Set<string>();
      if (mode === 'append') {
        const { data: existing } = await supabase.from('program_master').select('program_id');
        existingIds = new Set((existing || []).map(r => r.program_id));
      }
      
      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        const rowNum = i + 2;
        
        try {
          if (!record.program_id) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: program_id' });
            result.failed++;
            continue;
          }

          if (!record.program_code) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: program_code' });
            result.failed++;
            continue;
          }

          if (!record.program_name) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: program_name' });
            result.failed++;
            continue;
          }

          if (!record.product_id) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: product_id' });
            result.failed++;
            continue;
          }

          if (mode === 'append' && existingIds.has(String(record.program_id))) {
            result.rejected.push({ row: rowNum, data: record, error: 'Duplicate: Record with this program_id already exists' });
            result.failed++;
            continue;
          }

          const insertData = {
            program_id: String(record.program_id),
            program_code: String(record.program_code),
            program_name: String(record.program_name),
            product_id: String(record.product_id),
            description: record.description ? String(record.description) : null,
            risk_tier: record.risk_tier ? String(record.risk_tier) : null,
            assessment_method: record.assessment_method ? String(record.assessment_method) : null,
            banking_mode: record.banking_mode ? String(record.banking_mode) : null,
            min_bureau_score: record.min_bureau_score ? Number(record.min_bureau_score) : null,
            ltv_cap_pct: record.ltv_cap_pct ? Number(record.ltv_cap_pct) : null,
            foir_cap_pct: record.foir_cap_pct ? Number(record.foir_cap_pct) : null,
            active_flag: record.active_flag !== false && record.active_flag !== 'false' && record.active_flag !== 'No',
          };

          const { error } = mode === 'replace'
            ? await supabase.from('program_master').upsert(insertData, { onConflict: 'program_id' })
            : await supabase.from('program_master').insert(insertData);

          if (error) {
            result.rejected.push({ row: rowNum, data: record, error: error.message });
            result.failed++;
          } else {
            result.success++;
          }
        } catch (err) {
          result.rejected.push({ row: rowNum, data: record, error: err instanceof Error ? err.message : 'Unknown error' });
          result.failed++;
        }
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-programs'] });
      queryClient.invalidateQueries({ queryKey: ['programs'] });
    },
  });
}

export function useBulkImportPolicyIndicators() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ records, mode }: { records: Record<string, unknown>[]; mode: ImportMode }): Promise<ImportResult> => {
      const result: ImportResult = { success: 0, failed: 0, deleted: 0, rejected: [] };
      
      if (mode === 'clean') {
        const { data: deleted, error } = await supabase
          .from('policy_indicator_map')
          .delete()
          .neq('policy_indicator_map_id', '')
          .select('policy_indicator_map_id');
        
        if (error) throw new Error(`Failed to clean table: ${error.message}`);
        result.deleted = deleted?.length || 0;
      }

      let existingIds = new Set<string>();
      if (mode === 'append') {
        const { data: existing } = await supabase.from('policy_indicator_map').select('policy_indicator_map_id');
        existingIds = new Set((existing || []).map(r => r.policy_indicator_map_id));
      }
      
      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        const rowNum = i + 2;
        
        try {
          if (!record.policy_id) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: policy_id' });
            result.failed++;
            continue;
          }

          if (!record.policy_indicator_map_id) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: policy_indicator_map_id' });
            result.failed++;
            continue;
          }

          if (mode === 'append' && existingIds.has(String(record.policy_indicator_map_id))) {
            result.rejected.push({ row: rowNum, data: record, error: 'Duplicate: Record with this policy_indicator_map_id already exists' });
            result.failed++;
            continue;
          }

          const insertData = {
            policy_indicator_map_id: String(record.policy_indicator_map_id),
            policy_id: String(record.policy_id),
            indicator_id: record.indicator_id ? String(record.indicator_id) : null,
            rule_operator: record.rule_operator ? String(record.rule_operator) : null,
            rule_value: record.rule_value ? String(record.rule_value) : null,
            rule_weight: record.rule_weight ? Number(record.rule_weight) : null,
            sequence_order: record.sequence_order ? Number(record.sequence_order) : null,
            failure_reason_text: record.failure_reason_text ? String(record.failure_reason_text) : null,
            is_active: record.is_active !== false && record.is_active !== 'false' && record.is_active !== 'No',
          };

          const { error } = mode === 'replace'
            ? await supabase.from('policy_indicator_map').upsert(insertData, { onConflict: 'policy_indicator_map_id' })
            : await supabase.from('policy_indicator_map').insert(insertData);

          if (error) {
            result.rejected.push({ row: rowNum, data: record, error: error.message });
            result.failed++;
          } else {
            result.success++;
          }
        } catch (err) {
          result.rejected.push({ row: rowNum, data: record, error: err instanceof Error ? err.message : 'Unknown error' });
          result.failed++;
        }
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policies-with-indicators'] });
    },
  });
}

// Document Mapping bulk import
export function useBulkImportDocMapping() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ records, mode }: { records: Record<string, unknown>[]; mode: ImportMode }): Promise<ImportResult> => {
      const result: ImportResult = { success: 0, failed: 0, deleted: 0, rejected: [] };
      
      if (mode === 'clean') {
        const { data: deleted, error } = await supabase
          .from('data_source_doc_mapping')
          .delete()
          .neq('id', '00000000-0000-0000-0000-000000000000')
          .select('id');
        
        if (error) throw new Error(`Failed to clean table: ${error.message}`);
        result.deleted = deleted?.length || 0;
      }

      let existingIds = new Set<string>();
      if (mode === 'append') {
        const { data: existing } = await supabase
          .from('data_source_doc_mapping')
          .select('data_source_id, document_name');
        existingIds = new Set((existing || []).map(r => `${r.data_source_id}|${r.document_name}`));
      }
      
      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        const rowNum = i + 2;
        
        try {
          if (!record.data_source_id) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: data_source_id' });
            result.failed++;
            continue;
          }

          if (!record.document_name) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: document_name' });
            result.failed++;
            continue;
          }

          const key = `${record.data_source_id}|${record.document_name}`;
          if (mode === 'append' && existingIds.has(key)) {
            result.rejected.push({ row: rowNum, data: record, error: 'Duplicate: Record with this data_source_id and document_name already exists' });
            result.failed++;
            continue;
          }

          // Parse file types if provided as comma-separated string
          let fileTypes: string[] = [];
          if (record.file_types_allowed) {
            if (typeof record.file_types_allowed === 'string') {
              fileTypes = record.file_types_allowed.split(',').map(t => t.trim()).filter(Boolean);
            } else if (Array.isArray(record.file_types_allowed)) {
              fileTypes = record.file_types_allowed.map(String);
            }
          }

          const insertData = {
            data_source_id: String(record.data_source_id),
            document_name: String(record.document_name),
            file_types_allowed: fileTypes,
            max_size_mb: record.max_size_mb ? Number(record.max_size_mb) : null,
            max_file_count: record.max_file_count ? Number(record.max_file_count) : null,
            is_active: record.is_active !== false && record.is_active !== 'false' && record.is_active !== 'No',
          };

          const { error } = await supabase.from('data_source_doc_mapping').insert(insertData);

          if (error) {
            result.rejected.push({ row: rowNum, data: record, error: error.message });
            result.failed++;
          } else {
            result.success++;
          }
        } catch (err) {
          result.rejected.push({ row: rowNum, data: record, error: err instanceof Error ? err.message : 'Unknown error' });
          result.failed++;
        }
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doc-mappings'] });
    },
  });
}

// API Master bulk import
export function useBulkImportApiMaster() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ records, mode }: { records: Record<string, unknown>[]; mode: ImportMode }): Promise<ImportResult> => {
      const result: ImportResult = { success: 0, failed: 0, deleted: 0, rejected: [] };
      
      if (mode === 'clean') {
        const { data: deleted, error } = await supabase
          .from('data_source_api_master')
          .delete()
          .neq('api_id', '')
          .select('api_id');
        
        if (error) throw new Error(`Failed to clean table: ${error.message}`);
        result.deleted = deleted?.length || 0;
      }

      let existingIds = new Set<string>();
      if (mode === 'append') {
        const { data: existing } = await supabase.from('data_source_api_master').select('api_id');
        existingIds = new Set((existing || []).map(r => r.api_id));
      }
      
      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        const rowNum = i + 2;
        
        try {
          if (!record.api_id) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: api_id' });
            result.failed++;
            continue;
          }

          if (!record.api_name) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: api_name' });
            result.failed++;
            continue;
          }

          if (mode === 'append' && existingIds.has(String(record.api_id))) {
            result.rejected.push({ row: rowNum, data: record, error: 'Duplicate: Record with this api_id already exists' });
            result.failed++;
            continue;
          }

          // Parse JSON fields if provided as strings
          let requestJson = null;
          let responseJson = null;
          let processorJson = null;

          try {
            if (record.request_json) {
              requestJson = typeof record.request_json === 'string' ? JSON.parse(record.request_json) : record.request_json;
            }
          } catch { /* ignore parse errors */ }

          try {
            if (record.response_json) {
              responseJson = typeof record.response_json === 'string' ? JSON.parse(record.response_json) : record.response_json;
            }
          } catch { /* ignore parse errors */ }

          try {
            if (record.processor_response_json_indicators) {
              processorJson = typeof record.processor_response_json_indicators === 'string' 
                ? JSON.parse(record.processor_response_json_indicators) 
                : record.processor_response_json_indicators;
            }
          } catch { /* ignore parse errors */ }

          const insertData = {
            api_id: String(record.api_id),
            api_name: String(record.api_name),
            request_json: requestJson,
            response_json: responseJson,
            processor_response_json_indicators: processorJson,
            is_active: record.is_active !== false && record.is_active !== 'false' && record.is_active !== 'No',
          };

          const { error } = mode === 'replace'
            ? await supabase.from('data_source_api_master').upsert(insertData, { onConflict: 'api_id' })
            : await supabase.from('data_source_api_master').insert(insertData);

          if (error) {
            result.rejected.push({ row: rowNum, data: record, error: error.message });
            result.failed++;
          } else {
            result.success++;
          }
        } catch (err) {
          result.rejected.push({ row: rowNum, data: record, error: err instanceof Error ? err.message : 'Unknown error' });
          result.failed++;
        }
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-master'] });
    },
  });
}

// API Mapping bulk import
export function useBulkImportApiMapping() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ records, mode }: { records: Record<string, unknown>[]; mode: ImportMode }): Promise<ImportResult> => {
      const result: ImportResult = { success: 0, failed: 0, deleted: 0, rejected: [] };
      
      if (mode === 'clean') {
        const { data: deleted, error } = await supabase
          .from('data_source_api_mapping')
          .delete()
          .neq('id', '00000000-0000-0000-0000-000000000000')
          .select('id');
        
        if (error) throw new Error(`Failed to clean table: ${error.message}`);
        result.deleted = deleted?.length || 0;
      }

      let existingIds = new Set<string>();
      if (mode === 'append') {
        const { data: existing } = await supabase
          .from('data_source_api_mapping')
          .select('data_source_id, api_id');
        existingIds = new Set((existing || []).map(r => `${r.data_source_id}|${r.api_id}`));
      }
      
      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        const rowNum = i + 2;
        
        try {
          if (!record.data_source_id) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: data_source_id' });
            result.failed++;
            continue;
          }

          if (!record.api_id) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: api_id' });
            result.failed++;
            continue;
          }

          const key = `${record.data_source_id}|${record.api_id}`;
          if (mode === 'append' && existingIds.has(key)) {
            result.rejected.push({ row: rowNum, data: record, error: 'Duplicate: Record with this data_source_id and api_id already exists' });
            result.failed++;
            continue;
          }

          const insertData = {
            data_source_id: String(record.data_source_id),
            api_id: String(record.api_id),
            is_active: record.is_active !== false && record.is_active !== 'false' && record.is_active !== 'No',
          };

          const { error } = await supabase.from('data_source_api_mapping').insert(insertData);

          if (error) {
            result.rejected.push({ row: rowNum, data: record, error: error.message });
            result.failed++;
          } else {
            result.success++;
          }
        } catch (err) {
          result.rejected.push({ row: rowNum, data: record, error: err instanceof Error ? err.message : 'Unknown error' });
          result.failed++;
        }
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-mappings'] });
    },
  });
}

// API Request Params bulk import
export function useBulkImportApiParams() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ records, mode }: { records: Record<string, unknown>[]; mode: ImportMode }): Promise<ImportResult> => {
      const result: ImportResult = { success: 0, failed: 0, deleted: 0, rejected: [] };
      
      if (mode === 'clean') {
        const { data: deleted, error } = await supabase
          .from('api_request_params')
          .delete()
          .neq('id', '00000000-0000-0000-0000-000000000000')
          .select('id');
        
        if (error) throw new Error(`Failed to clean table: ${error.message}`);
        result.deleted = deleted?.length || 0;
      }

      let existingIds = new Set<string>();
      if (mode === 'append') {
        const { data: existing } = await supabase
          .from('api_request_params')
          .select('api_id, param_id');
        existingIds = new Set((existing || []).map(r => `${r.api_id}|${r.param_id}`));
      }
      
      const validDataTypes = ['Number', 'Text', 'Date', 'Time', 'DateTime'];
      
      for (let i = 0; i < records.length; i++) {
        const record = records[i];
        const rowNum = i + 2;
        
        try {
          if (!record.api_id) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: api_id' });
            result.failed++;
            continue;
          }

          if (!record.param_id) {
            result.rejected.push({ row: rowNum, data: record, error: 'Missing required field: param_id' });
            result.failed++;
            continue;
          }

          const key = `${record.api_id}|${record.param_id}`;
          if (mode === 'append' && existingIds.has(key)) {
            result.rejected.push({ row: rowNum, data: record, error: 'Duplicate: Record with this api_id and param_id already exists' });
            result.failed++;
            continue;
          }

          // Validate data type if provided
          let dataType = null;
          if (record.param_data_type) {
            const typeStr = String(record.param_data_type);
            if (!validDataTypes.includes(typeStr)) {
              result.rejected.push({ row: rowNum, data: record, error: `Invalid param_data_type. Must be one of: ${validDataTypes.join(', ')}` });
              result.failed++;
              continue;
            }
            dataType = typeStr as 'Number' | 'Text' | 'Date' | 'Time' | 'DateTime';
          }

          const insertData = {
            api_id: String(record.api_id),
            param_id: String(record.param_id),
            parameter_label: record.parameter_label ? String(record.parameter_label) : null,
            parameter_request_json_path: record.parameter_request_json_path ? String(record.parameter_request_json_path) : null,
            param_data_type: dataType,
            param_min_len: record.param_min_len ? Number(record.param_min_len) : null,
            param_max_len: record.param_max_len ? Number(record.param_max_len) : null,
            is_active: record.is_active !== false && record.is_active !== 'false' && record.is_active !== 'No',
          };

          const { error } = await supabase.from('api_request_params').insert(insertData);

          if (error) {
            result.rejected.push({ row: rowNum, data: record, error: error.message });
            result.failed++;
          } else {
            result.success++;
          }
        } catch (err) {
          result.rejected.push({ row: rowNum, data: record, error: err instanceof Error ? err.message : 'Unknown error' });
          result.failed++;
        }
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-params'] });
    },
  });
}
