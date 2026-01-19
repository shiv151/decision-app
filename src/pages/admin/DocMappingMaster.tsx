import { useState, useMemo } from 'react';
import { Loader2, FileText, Plus } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/admin/DataTable';
import { ExcelManager } from '@/components/admin/ExcelManager';
import { useDataSources } from '@/hooks/useDataSources';
import { useCreateDocMapping, useUpdateDocMapping, useDeleteDocMapping } from '@/hooks/useMasterCrud';
import { useBulkImportDocMapping, ImportResult, ImportMode } from '@/hooks/useBulkImport';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface DocMappingFormData {
  data_source_id: string;
  document_name: string;
  file_types_allowed: string;
  max_size_mb: string;
  max_file_count: string;
  is_active: boolean;
}

const emptyFormData: DocMappingFormData = {
  data_source_id: '',
  document_name: '',
  file_types_allowed: '',
  max_size_mb: '',
  max_file_count: '',
  is_active: true,
};

export default function DocMappingMaster() {
  const { data: dataSources } = useDataSources();
  const [selectedDataSource, setSelectedDataSource] = useState<string>('all');
  const bulkImport = useBulkImportDocMapping();

  const createDocMapping = useCreateDocMapping();
  const updateDocMapping = useUpdateDocMapping();
  const deleteDocMapping = useDeleteDocMapping();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingMapping, setEditingMapping] = useState<any>(null);
  const [deletingMappingId, setDeletingMappingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<DocMappingFormData>(emptyFormData);

  const { data: docMappings, isLoading } = useQuery({
    queryKey: ['doc-mappings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('data_source_doc_mapping')
        .select('*')
        .order('data_source_id');
      if (error) throw error;
      return data;
    },
  });

  const filteredMappings = useMemo(() => {
    if (!docMappings) return [];
    if (selectedDataSource === 'all') return docMappings;
    return docMappings.filter(m => m.data_source_id === selectedDataSource);
  }, [docMappings, selectedDataSource]);

  const columns = [
    { key: 'data_source_id' as const, label: 'Data Source' },
    { key: 'document_name' as const, label: 'Document Name' },
    { 
      key: 'file_types_allowed' as const, 
      label: 'Allowed Types',
      render: (value: unknown) => {
        const types = Array.isArray(value) ? value : [];
        return types.length > 0 
          ? types.slice(0, 3).map((t, i) => <Badge key={i} variant="outline" className="mr-1">{String(t)}</Badge>)
          : '-';
      }
    },
    { key: 'max_size_mb' as const, label: 'Max Size (MB)' },
    { key: 'max_file_count' as const, label: 'Max Files' },
    { 
      key: 'is_active' as const, 
      label: 'Status',
      render: (value: boolean) => (
        <Badge variant={value ? 'default' : 'muted'}>
          {value ? 'Active' : 'Inactive'}
        </Badge>
      )
    },
  ];

  const excelColumns = [
    { key: 'data_source_id' as const, label: 'Data Source ID' },
    { key: 'document_name' as const, label: 'Document Name' },
    { key: 'file_types_allowed' as const, label: 'File Types (comma-separated)' },
    { key: 'max_size_mb' as const, label: 'Max Size MB' },
    { key: 'max_file_count' as const, label: 'Max File Count' },
    { key: 'is_active' as const, label: 'Is Active' },
  ];

  const handleImport = async (data: Record<string, unknown>[], mode: ImportMode): Promise<ImportResult> => {
    return await bulkImport.mutateAsync({ records: data, mode });
  };

  const handleCreate = () => {
    setEditingMapping(null);
    setFormData(emptyFormData);
    setDialogOpen(true);
  };

  const handleEdit = (mapping: any) => {
    setEditingMapping(mapping);
    const types = Array.isArray(mapping.file_types_allowed) ? mapping.file_types_allowed.join(', ') : '';
    setFormData({
      data_source_id: mapping.data_source_id || '',
      document_name: mapping.document_name || '',
      file_types_allowed: types,
      max_size_mb: mapping.max_size_mb?.toString() || '',
      max_file_count: mapping.max_file_count?.toString() || '',
      is_active: mapping.is_active ?? true,
    });
    setDialogOpen(true);
  };

  const handleDelete = (mapping: any) => {
    setDeletingMappingId(mapping.id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingMappingId) return;
    try {
      await deleteDocMapping.mutateAsync(deletingMappingId);
      toast.success('Document mapping deleted successfully');
      setDeleteDialogOpen(false);
      setDeletingMappingId(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete');
    }
  };

  const handleSubmit = async () => {
    if (!formData.data_source_id || !formData.document_name) {
      toast.error('Please fill in required fields');
      return;
    }

    const fileTypes = formData.file_types_allowed
      .split(',')
      .map(t => t.trim())
      .filter(t => t);

    try {
      if (editingMapping) {
        await updateDocMapping.mutateAsync({
          id: editingMapping.id,
          updates: {
            data_source_id: formData.data_source_id,
            document_name: formData.document_name,
            file_types_allowed: fileTypes,
            max_size_mb: formData.max_size_mb ? parseFloat(formData.max_size_mb) : undefined,
            max_file_count: formData.max_file_count ? parseInt(formData.max_file_count) : undefined,
            is_active: formData.is_active,
          },
        });
        toast.success('Document mapping updated successfully');
      } else {
        await createDocMapping.mutateAsync({
          data_source_id: formData.data_source_id,
          document_name: formData.document_name,
          file_types_allowed: fileTypes,
          max_size_mb: formData.max_size_mb ? parseFloat(formData.max_size_mb) : undefined,
          max_file_count: formData.max_file_count ? parseInt(formData.max_file_count) : undefined,
          is_active: formData.is_active,
        });
        toast.success('Document mapping created successfully');
      }
      setDialogOpen(false);
      setFormData(emptyFormData);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save');
    }
  };

  if (isLoading) {
    return (
      <AppLayout headerContent={<AdminHeader icon={FileText} title="Document Mapping" />}>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  const tableData = filteredMappings.map(m => ({
    id: m.id,
    ...m,
  }));

  return (
    <AppLayout
      headerContent={<AdminHeader icon={FileText} title="Document Mapping" />}
      headerActions={
        <div className="flex gap-2">
          <Button onClick={handleCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Mapping
          </Button>
          <ExcelManager
            data={tableData}
            columns={excelColumns}
            fileName={`doc_mapping_${selectedDataSource}`}
            onImport={handleImport}
          />
        </div>
      }
    >
      <div className="mb-6">
        <div className="flex items-center gap-4">
          <Label className="shrink-0">Filter by Data Source:</Label>
          <Select value={selectedDataSource} onValueChange={setSelectedDataSource}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="All Data Sources" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Data Sources</SelectItem>
              {(dataSources || []).map(ds => (
                <SelectItem key={ds.source_id} value={ds.source_id}>
                  {ds.source_id.replace(/_/g, ' ')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Badge variant="secondary">
            {filteredMappings.length} mappings
          </Badge>
        </div>
      </div>

      <DataTable
        data={tableData}
        columns={columns}
        idField="id"
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingMapping ? 'Edit Document Mapping' : 'Add Document Mapping'}</DialogTitle>
            <DialogDescription>
              Configure document requirements for a data source.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="data_source_id">Data Source *</Label>
              <Select value={formData.data_source_id} onValueChange={(v) => setFormData({ ...formData, data_source_id: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select data source" />
                </SelectTrigger>
                <SelectContent>
                  {(dataSources || []).map(ds => (
                    <SelectItem key={ds.source_id} value={ds.source_id}>
                      {ds.source_id.replace(/_/g, ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="document_name">Document Name *</Label>
              <Input
                id="document_name"
                value={formData.document_name}
                onChange={(e) => setFormData({ ...formData, document_name: e.target.value })}
                placeholder="e.g., Bank Statement"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="file_types_allowed">Allowed File Types (comma-separated)</Label>
              <Input
                id="file_types_allowed"
                value={formData.file_types_allowed}
                onChange={(e) => setFormData({ ...formData, file_types_allowed: e.target.value })}
                placeholder="e.g., pdf, jpg, png"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="max_size_mb">Max Size (MB)</Label>
                <Input
                  id="max_size_mb"
                  type="number"
                  value={formData.max_size_mb}
                  onChange={(e) => setFormData({ ...formData, max_size_mb: e.target.value })}
                  placeholder="e.g., 10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max_file_count">Max File Count</Label>
                <Input
                  id="max_file_count"
                  type="number"
                  value={formData.max_file_count}
                  onChange={(e) => setFormData({ ...formData, max_file_count: e.target.value })}
                  placeholder="e.g., 5"
                />
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
              <Label htmlFor="is_active">Active</Label>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={createDocMapping.isPending || updateDocMapping.isPending}>
              {(createDocMapping.isPending || updateDocMapping.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingMapping ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Document Mapping</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleteDocMapping.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
