import { useState } from 'react';
import { Loader2, Globe, Plus } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/admin/DataTable';
import { ExcelManager } from '@/components/admin/ExcelManager';
import { useCreateApiMaster, useUpdateApiMaster, useDeleteApiMaster } from '@/hooks/useMasterCrud';
import { useBulkImportApiMaster, ImportResult, ImportMode } from '@/hooks/useBulkImport';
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface ApiFormData {
  api_id: string;
  api_name: string;
  request_json: string;
  response_json: string;
  is_active: boolean;
}

const emptyFormData: ApiFormData = {
  api_id: '',
  api_name: '',
  request_json: '',
  response_json: '',
  is_active: true,
};

export default function ApiMaster() {
  const bulkImport = useBulkImportApiMaster();
  
  const createApi = useCreateApiMaster();
  const updateApi = useUpdateApiMaster();
  const deleteApi = useDeleteApiMaster();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingApi, setEditingApi] = useState<any>(null);
  const [deletingApiId, setDeletingApiId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ApiFormData>(emptyFormData);

  const { data: apis, isLoading } = useQuery({
    queryKey: ['api-master'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('data_source_api_master')
        .select('*')
        .order('api_name');
      if (error) throw error;
      return data;
    },
  });

  const columns = [
    { key: 'api_id' as const, label: 'API ID' },
    { key: 'api_name' as const, label: 'API Name' },
    { 
      key: 'request_json' as const, 
      label: 'Request JSON',
      render: (value: unknown) => value ? <Badge variant="outline">Defined</Badge> : '-'
    },
    { 
      key: 'response_json' as const, 
      label: 'Response JSON',
      render: (value: unknown) => value ? <Badge variant="outline">Defined</Badge> : '-'
    },
    { 
      key: 'processor_response_json_indicators' as const, 
      label: 'Indicators',
      render: (value: unknown) => value ? <Badge variant="secondary">Mapped</Badge> : '-'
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
    { key: 'api_id' as const, label: 'API ID' },
    { key: 'api_name' as const, label: 'API Name' },
    { key: 'request_json' as const, label: 'Request JSON' },
    { key: 'response_json' as const, label: 'Response JSON' },
    { key: 'processor_response_json_indicators' as const, label: 'Processor Indicators JSON' },
    { key: 'is_active' as const, label: 'Is Active' },
  ];

  const handleImport = async (data: Record<string, unknown>[], mode: ImportMode): Promise<ImportResult> => {
    return await bulkImport.mutateAsync({ records: data, mode });
  };

  const handleCreate = () => {
    setEditingApi(null);
    setFormData(emptyFormData);
    setDialogOpen(true);
  };

  const handleEdit = (api: any) => {
    setEditingApi(api);
    setFormData({
      api_id: api.api_id || '',
      api_name: api.api_name || '',
      request_json: api.request_json ? JSON.stringify(api.request_json, null, 2) : '',
      response_json: api.response_json ? JSON.stringify(api.response_json, null, 2) : '',
      is_active: api.is_active ?? true,
    });
    setDialogOpen(true);
  };

  const handleDelete = (api: any) => {
    setDeletingApiId(api.api_id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingApiId) return;
    try {
      await deleteApi.mutateAsync(deletingApiId);
      toast.success('API deleted successfully');
      setDeleteDialogOpen(false);
      setDeletingApiId(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete');
    }
  };

  const handleSubmit = async () => {
    if (!formData.api_id || !formData.api_name) {
      toast.error('Please fill in required fields');
      return;
    }

    let requestJson = null;
    let responseJson = null;

    try {
      if (formData.request_json) {
        requestJson = JSON.parse(formData.request_json);
      }
      if (formData.response_json) {
        responseJson = JSON.parse(formData.response_json);
      }
    } catch (e) {
      toast.error('Invalid JSON format');
      return;
    }

    try {
      if (editingApi) {
        await updateApi.mutateAsync({
          apiId: editingApi.api_id,
          updates: {
            api_name: formData.api_name,
            request_json: requestJson,
            response_json: responseJson,
            is_active: formData.is_active,
          },
        });
        toast.success('API updated successfully');
      } else {
        await createApi.mutateAsync({
          api_id: formData.api_id,
          api_name: formData.api_name,
          request_json: requestJson,
          response_json: responseJson,
          is_active: formData.is_active,
        });
        toast.success('API created successfully');
      }
      setDialogOpen(false);
      setFormData(emptyFormData);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save');
    }
  };

  if (isLoading) {
    return (
      <AppLayout headerContent={<AdminHeader icon={Globe} title="API Master" />}>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  const tableData = (apis || []).map(a => ({
    id: a.api_id,
    ...a,
  }));

  return (
    <AppLayout
      headerContent={<AdminHeader icon={Globe} title="API Master" />}
      headerActions={
        <div className="flex gap-2">
          <Button onClick={handleCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            Add API
          </Button>
          <ExcelManager
            data={tableData}
            columns={excelColumns}
            fileName="api_master"
            onImport={handleImport}
          />
        </div>
      }
    >
      <DataTable
        data={tableData}
        columns={columns}
        idField="api_id"
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingApi ? 'Edit API' : 'Add New API'}</DialogTitle>
            <DialogDescription>
              Configure API details and JSON structures.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="api_id">API ID *</Label>
                <Input
                  id="api_id"
                  value={formData.api_id}
                  onChange={(e) => setFormData({ ...formData, api_id: e.target.value })}
                  disabled={!!editingApi}
                  placeholder="e.g., CIBIL_API"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="api_name">API Name *</Label>
                <Input
                  id="api_name"
                  value={formData.api_name}
                  onChange={(e) => setFormData({ ...formData, api_name: e.target.value })}
                  placeholder="e.g., CIBIL Score API"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="request_json">Request JSON</Label>
              <Textarea
                id="request_json"
                value={formData.request_json}
                onChange={(e) => setFormData({ ...formData, request_json: e.target.value })}
                placeholder='{"param1": "value1"}'
                className="font-mono text-sm h-24"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="response_json">Response JSON</Label>
              <Textarea
                id="response_json"
                value={formData.response_json}
                onChange={(e) => setFormData({ ...formData, response_json: e.target.value })}
                placeholder='{"result": "..."}'
                className="font-mono text-sm h-24"
              />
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
            <Button onClick={handleSubmit} disabled={createApi.isPending || updateApi.isPending}>
              {(createApi.isPending || updateApi.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingApi ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete API</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure? This may affect linked mappings and parameters.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleteApi.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
