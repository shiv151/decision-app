import { useState, useMemo } from 'react';
import { Loader2, Settings2, Plus } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/admin/DataTable';
import { ExcelManager } from '@/components/admin/ExcelManager';
import { useCreateApiParams, useUpdateApiParams, useDeleteApiParams } from '@/hooks/useMasterCrud';
import { useBulkImportApiParams, ImportResult, ImportMode } from '@/hooks/useBulkImport';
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

interface ApiParamsFormData {
  api_id: string;
  param_id: string;
  parameter_label: string;
  parameter_request_json_path: string;
  param_data_type: 'Number' | 'Text' | 'Date' | 'Time' | 'DateTime';
  param_min_len: string;
  param_max_len: string;
  is_active: boolean;
}

const emptyFormData: ApiParamsFormData = {
  api_id: '',
  param_id: '',
  parameter_label: '',
  parameter_request_json_path: '',
  param_data_type: 'Text',
  param_min_len: '',
  param_max_len: '',
  is_active: true,
};

export default function ApiParamsMaster() {
  const [selectedApi, setSelectedApi] = useState<string>('all');
  const bulkImport = useBulkImportApiParams();

  const createApiParams = useCreateApiParams();
  const updateApiParams = useUpdateApiParams();
  const deleteApiParams = useDeleteApiParams();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingParam, setEditingParam] = useState<any>(null);
  const [deletingParamId, setDeletingParamId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ApiParamsFormData>(emptyFormData);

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

  const { data: apiParams, isLoading } = useQuery({
    queryKey: ['api-params'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('api_request_params')
        .select('*')
        .order('api_id, param_id');
      if (error) throw error;
      return data;
    },
  });

  const filteredParams = useMemo(() => {
    if (!apiParams) return [];
    if (selectedApi === 'all') return apiParams;
    return apiParams.filter(p => p.api_id === selectedApi);
  }, [apiParams, selectedApi]);

  const columns = [
    { key: 'api_id' as const, label: 'API ID' },
    { key: 'param_id' as const, label: 'Param ID' },
    { key: 'parameter_label' as const, label: 'Label' },
    { 
      key: 'param_data_type' as const, 
      label: 'Data Type',
      render: (value: string) => value ? <Badge variant="outline">{value}</Badge> : '-'
    },
    { key: 'parameter_request_json_path' as const, label: 'JSON Path' },
    { 
      key: 'param_min_len' as const, 
      label: 'Min/Max Len',
      render: (_: unknown, row: Record<string, unknown>) => {
        const min = row.param_min_len;
        const max = row.param_max_len;
        if (min || max) {
          return `${min ?? '-'} / ${max ?? '-'}`;
        }
        return '-';
      }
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
    { key: 'param_id' as const, label: 'Param ID' },
    { key: 'parameter_label' as const, label: 'Parameter Label' },
    { key: 'parameter_request_json_path' as const, label: 'JSON Path' },
    { key: 'param_data_type' as const, label: 'Data Type (Number/Text/Date/Time/DateTime)' },
    { key: 'param_min_len' as const, label: 'Min Length' },
    { key: 'param_max_len' as const, label: 'Max Length' },
    { key: 'is_active' as const, label: 'Is Active' },
  ];

  const handleImport = async (data: Record<string, unknown>[], mode: ImportMode): Promise<ImportResult> => {
    return await bulkImport.mutateAsync({ records: data, mode });
  };

  const handleCreate = () => {
    setEditingParam(null);
    setFormData(emptyFormData);
    setDialogOpen(true);
  };

  const handleEdit = (param: any) => {
    setEditingParam(param);
    setFormData({
      api_id: param.api_id || '',
      param_id: param.param_id || '',
      parameter_label: param.parameter_label || '',
      parameter_request_json_path: param.parameter_request_json_path || '',
      param_data_type: param.param_data_type || 'Text',
      param_min_len: param.param_min_len?.toString() || '',
      param_max_len: param.param_max_len?.toString() || '',
      is_active: param.is_active ?? true,
    });
    setDialogOpen(true);
  };

  const handleDelete = (param: any) => {
    setDeletingParamId(param.id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingParamId) return;
    try {
      await deleteApiParams.mutateAsync(deletingParamId);
      toast.success('API parameter deleted successfully');
      setDeleteDialogOpen(false);
      setDeletingParamId(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete');
    }
  };

  const handleSubmit = async () => {
    if (!formData.api_id || !formData.param_id) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      if (editingParam) {
        await updateApiParams.mutateAsync({
          id: editingParam.id,
          updates: {
            parameter_label: formData.parameter_label || undefined,
            parameter_request_json_path: formData.parameter_request_json_path || undefined,
            param_data_type: formData.param_data_type,
            param_min_len: formData.param_min_len ? parseInt(formData.param_min_len) : undefined,
            param_max_len: formData.param_max_len ? parseInt(formData.param_max_len) : undefined,
            is_active: formData.is_active,
          },
        });
        toast.success('API parameter updated successfully');
      } else {
        await createApiParams.mutateAsync({
          api_id: formData.api_id,
          param_id: formData.param_id,
          parameter_label: formData.parameter_label || undefined,
          parameter_request_json_path: formData.parameter_request_json_path || undefined,
          param_data_type: formData.param_data_type,
          param_min_len: formData.param_min_len ? parseInt(formData.param_min_len) : undefined,
          param_max_len: formData.param_max_len ? parseInt(formData.param_max_len) : undefined,
          is_active: formData.is_active,
        });
        toast.success('API parameter created successfully');
      }
      setDialogOpen(false);
      setFormData(emptyFormData);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save');
    }
  };

  if (isLoading) {
    return (
      <AppLayout headerContent={<AdminHeader icon={Settings2} title="API Parameters" />}>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  const tableData = filteredParams.map(p => ({
    id: p.id,
    ...p,
  }));

  return (
    <AppLayout
      headerContent={<AdminHeader icon={Settings2} title="API Parameters" />}
      headerActions={
        <div className="flex gap-2">
          <Button onClick={handleCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Parameter
          </Button>
          <ExcelManager
            data={tableData}
            columns={excelColumns}
            fileName={`api_params_${selectedApi}`}
            onImport={handleImport}
          />
        </div>
      }
    >
      <div className="mb-6">
        <div className="flex items-center gap-4">
          <Label className="shrink-0">Filter by API:</Label>
          <Select value={selectedApi} onValueChange={setSelectedApi}>
            <SelectTrigger className="w-72">
              <SelectValue placeholder="All APIs" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All APIs</SelectItem>
              {(apis || []).map(api => (
                <SelectItem key={api.api_id} value={api.api_id}>
                  {api.api_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Badge variant="secondary">
            {filteredParams.length} parameters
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
            <DialogTitle>{editingParam ? 'Edit API Parameter' : 'Add API Parameter'}</DialogTitle>
            <DialogDescription>
              Configure parameter details for an API.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>API *</Label>
                <Select 
                  value={formData.api_id} 
                  onValueChange={(v) => setFormData({ ...formData, api_id: v })}
                  disabled={!!editingParam}
                >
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
              <div className="space-y-2">
                <Label htmlFor="param_id">Param ID *</Label>
                <Input
                  id="param_id"
                  value={formData.param_id}
                  onChange={(e) => setFormData({ ...formData, param_id: e.target.value })}
                  disabled={!!editingParam}
                  placeholder="e.g., PAN_NUMBER"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="parameter_label">Parameter Label</Label>
              <Input
                id="parameter_label"
                value={formData.parameter_label}
                onChange={(e) => setFormData({ ...formData, parameter_label: e.target.value })}
                placeholder="e.g., PAN Number"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="parameter_request_json_path">JSON Path</Label>
              <Input
                id="parameter_request_json_path"
                value={formData.parameter_request_json_path}
                onChange={(e) => setFormData({ ...formData, parameter_request_json_path: e.target.value })}
                placeholder="e.g., $.request.pan"
              />
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Data Type</Label>
                <Select value={formData.param_data_type} onValueChange={(v: any) => setFormData({ ...formData, param_data_type: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Text">Text</SelectItem>
                    <SelectItem value="Number">Number</SelectItem>
                    <SelectItem value="Date">Date</SelectItem>
                    <SelectItem value="Time">Time</SelectItem>
                    <SelectItem value="DateTime">DateTime</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="param_min_len">Min Length</Label>
                <Input
                  id="param_min_len"
                  type="number"
                  value={formData.param_min_len}
                  onChange={(e) => setFormData({ ...formData, param_min_len: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="param_max_len">Max Length</Label>
                <Input
                  id="param_max_len"
                  type="number"
                  value={formData.param_max_len}
                  onChange={(e) => setFormData({ ...formData, param_max_len: e.target.value })}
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
            <Button onClick={handleSubmit} disabled={createApiParams.isPending || updateApiParams.isPending}>
              {(createApiParams.isPending || updateApiParams.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingParam ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete API Parameter</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleteApiParams.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
