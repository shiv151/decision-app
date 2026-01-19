import { useState, useMemo } from 'react';
import { Loader2, Link, Plus } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/admin/DataTable';
import { ExcelManager } from '@/components/admin/ExcelManager';
import { useDataSources } from '@/hooks/useDataSources';
import { useCreateApiMapping, useUpdateApiMapping, useDeleteApiMapping } from '@/hooks/useMasterCrud';
import { useBulkImportApiMapping, ImportResult, ImportMode } from '@/hooks/useBulkImport';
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
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface ApiMappingFormData {
  data_source_id: string;
  api_id: string;
  is_active: boolean;
}

const emptyFormData: ApiMappingFormData = {
  data_source_id: '',
  api_id: '',
  is_active: true,
};

export default function ApiMappingMaster() {
  const { data: dataSources } = useDataSources();
  const [selectedDataSource, setSelectedDataSource] = useState<string>('all');
  const bulkImport = useBulkImportApiMapping();

  const createApiMapping = useCreateApiMapping();
  const updateApiMapping = useUpdateApiMapping();
  const deleteApiMapping = useDeleteApiMapping();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingMapping, setEditingMapping] = useState<any>(null);
  const [deletingMappingId, setDeletingMappingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ApiMappingFormData>(emptyFormData);

  const { data: apis } = useQuery({
    queryKey: ['api-master-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('data_source_api_master')
        .select('api_id, api_name')
        .order('api_name');
      if (error) throw error;
      return data;
    },
  });

  const { data: apiMappings, isLoading } = useQuery({
    queryKey: ['api-mappings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('data_source_api_mapping')
        .select(`
          *,
          data_source_api_master (api_name)
        `)
        .order('data_source_id');
      if (error) throw error;
      return data;
    },
  });

  const filteredMappings = useMemo(() => {
    if (!apiMappings) return [];
    if (selectedDataSource === 'all') return apiMappings;
    return apiMappings.filter(m => m.data_source_id === selectedDataSource);
  }, [apiMappings, selectedDataSource]);

  const columns = [
    { key: 'data_source_id' as const, label: 'Data Source' },
    { key: 'api_id' as const, label: 'API ID' },
    { 
      key: 'data_source_api_master' as const, 
      label: 'API Name',
      render: (value: { api_name: string } | null) => value?.api_name || '-'
    },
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
    { key: 'api_id' as const, label: 'API ID' },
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
    setFormData({
      data_source_id: mapping.data_source_id || '',
      api_id: mapping.api_id || '',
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
      await deleteApiMapping.mutateAsync(deletingMappingId);
      toast.success('API mapping deleted successfully');
      setDeleteDialogOpen(false);
      setDeletingMappingId(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete');
    }
  };

  const handleSubmit = async () => {
    if (!formData.data_source_id || !formData.api_id) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      if (editingMapping) {
        await updateApiMapping.mutateAsync({
          id: editingMapping.id,
          updates: {
            data_source_id: formData.data_source_id,
            api_id: formData.api_id,
            is_active: formData.is_active,
          },
        });
        toast.success('API mapping updated successfully');
      } else {
        await createApiMapping.mutateAsync(formData);
        toast.success('API mapping created successfully');
      }
      setDialogOpen(false);
      setFormData(emptyFormData);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save');
    }
  };

  if (isLoading) {
    return (
      <AppLayout headerContent={<AdminHeader icon={Link} title="API Mapping" />}>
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
      headerContent={<AdminHeader icon={Link} title="API Mapping" />}
      headerActions={
        <div className="flex gap-2">
          <Button onClick={handleCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Mapping
          </Button>
          <ExcelManager
            data={tableData}
            columns={excelColumns}
            fileName={`api_mapping_${selectedDataSource}`}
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
            <DialogTitle>{editingMapping ? 'Edit API Mapping' : 'Add API Mapping'}</DialogTitle>
            <DialogDescription>
              Link a data source to an API.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Data Source *</Label>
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
              <Label>API *</Label>
              <Select value={formData.api_id} onValueChange={(v) => setFormData({ ...formData, api_id: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select API" />
                </SelectTrigger>
                <SelectContent>
                  {(apis || []).map(api => (
                    <SelectItem key={api.api_id} value={api.api_id}>
                      {api.api_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
            <Button onClick={handleSubmit} disabled={createApiMapping.isPending || updateApiMapping.isPending}>
              {(createApiMapping.isPending || updateApiMapping.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingMapping ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete API Mapping</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleteApiMapping.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
