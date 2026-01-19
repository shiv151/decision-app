import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface CaseDocument {
  id: string;
  case_id: string;
  instance_id: string;
  doc_mapping_id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  file_type: string;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface DocMapping {
  id: string;
  data_source_id: string;
  document_name: string;
  file_types_allowed: string[] | null;
  max_size_mb: number | null;
  max_file_count: number | null;
  is_active: boolean | null;
}

// Fetch document mappings for a data source
export function useDocMappings(dataSourceId: string | null) {
  return useQuery({
    queryKey: ['doc-mappings', dataSourceId],
    queryFn: async () => {
      if (!dataSourceId) return [];
      
      const { data, error } = await supabase
        .from('data_source_doc_mapping')
        .select('*')
        .eq('data_source_id', dataSourceId)
        .eq('is_active', true);
      
      if (error) throw error;
      
      // Parse file_types_allowed from JSON
      return (data || []).map(d => ({
        ...d,
        file_types_allowed: Array.isArray(d.file_types_allowed) 
          ? d.file_types_allowed 
          : typeof d.file_types_allowed === 'string' 
            ? JSON.parse(d.file_types_allowed)
            : d.file_types_allowed,
      })) as DocMapping[];
    },
    enabled: !!dataSourceId,
  });
}

// Fetch uploaded documents for a case instance
export function useCaseDocuments(caseId: string | null, instanceId: string | null) {
  return useQuery({
    queryKey: ['case-documents', caseId, instanceId],
    queryFn: async () => {
      if (!caseId || !instanceId) return [];
      
      const { data, error } = await supabase
        .from('case_documents')
        .select('*')
        .eq('case_id', caseId)
        .eq('instance_id', instanceId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as CaseDocument[];
    },
    enabled: !!caseId && !!instanceId,
  });
}

// Upload document
export function useUploadDocument() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({
      caseId,
      instanceId,
      docMappingId,
      file,
    }: {
      caseId: string;
      instanceId: string;
      docMappingId: string;
      file: File;
    }) => {
      // Generate unique file path
      const timestamp = Date.now();
      const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const filePath = `${caseId}/${instanceId}/${docMappingId}/${timestamp}_${sanitizedName}`;
      
      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('case-documents')
        .upload(filePath, file);
      
      if (uploadError) throw uploadError;
      
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      // Create document record
      const { data, error } = await supabase
        .from('case_documents')
        .insert({
          case_id: caseId,
          instance_id: instanceId,
          doc_mapping_id: docMappingId,
          file_name: file.name,
          file_path: filePath,
          file_size: file.size,
          file_type: file.type,
          uploaded_by: user?.email || null,
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['case-documents', variables.caseId, variables.instanceId] 
      });
    },
  });
}

// Delete document
export function useDeleteDocument() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({
      documentId,
      filePath,
      caseId,
      instanceId,
    }: {
      documentId: string;
      filePath: string;
      caseId: string;
      instanceId: string;
    }) => {
      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('case-documents')
        .remove([filePath]);
      
      if (storageError) {
        console.error('Storage delete error:', storageError);
        // Continue to delete record even if storage delete fails
      }
      
      // Delete record
      const { error } = await supabase
        .from('case_documents')
        .delete()
        .eq('id', documentId);
      
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: ['case-documents', variables.caseId, variables.instanceId] 
      });
    },
  });
}

// Get public URL for document
export function getDocumentUrl(filePath: string): string {
  const { data } = supabase.storage
    .from('case-documents')
    .getPublicUrl(filePath);
  
  return data.publicUrl;
}
