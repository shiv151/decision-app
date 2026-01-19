import { useState } from 'react';
import { Plus, Loader2, Database } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/admin/DataTable';
import { ExcelManager } from '@/components/admin/ExcelManager';
import { useDataSources, useCreateDataSource, useUpdateDataSource, useDeleteDataSource, CreateDataSourceInput, DataSourceWithRelations } from '@/hooks/useDataSources';
import { useBulkImportDataSources, ImportResult, ImportMode } from '@/hooks/useBulkImport';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

interface DataSourceFormData {
  source_id: string;
  data_source_group: string;
  level: 'Case' | 'Co-Applicant' | 'Collateral';
  entity_type: 'Individual' | 'Entity' | 'Both';
  multiple_instance: boolean;
  min_instances: string;
  max_instances: string;
  is_periodic: boolean;
  period: string;
}

const emptyForm: DataSourceFormData = {
  source_id: '',
  data_source_group: '',
  level: 'Case',
  entity_type: 'Both',
  multiple_instance: false,
  min_instances: '1',
  max_instances: '1',
  is_periodic: false,
  period: '',
};

export default function DataSourceMaster() {
  const { data: dataSources, isLoading } = useDataSources();
  const createDataSource = useCreateDataSource();
  const updateDataSource = useUpdateDataSource();
  const deleteDataSource = useDeleteDataSource();
  const bulkImport = useBulkImportDataSources();
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingDataSource, setEditingDataSource] = useState<DataSourceWithRelations | null>(null);
  const [formData, setFormData] = useState<DataSourceFormData>(emptyForm);

  const columns = [
    { key: 'source_id' as const, label: 'Source ID' },
    { key: 'data_source_group' as const, label: 'Group' },
    { 
      key: 'level' as const, 
      label: 'Level',
      render: (value: string) => <Badge variant="outline">{value}</Badge>
    },
    { 
      key: 'entity_type' as const, 
      label: 'Entity Type',
      render: (value: string) => value ? <Badge variant="secondary">{value}</Badge> : '-'
    },
    { 
      key: 'multiple_instance' as const, 
      label: 'Multi-Instance',
      render: (value: boolean) => value ? 'Yes' : 'No'
    },
  ];

  const excelColumns = [
    { key: 'source_id' as const, label: 'Source ID' },
    { key: 'data_source_group' as const, label: 'Group' },
    { key: 'level' as const, label: 'Level' },
    { key: 'entity_type' as const, label: 'Entity Type' },
    { key: 'multiple_instance' as const, label: 'Multiple Instance' },
    { key: 'min_instances' as const, label: 'Min Instances' },
    { key: 'max_instances' as const, label: 'Max Instances' },
    { key: 'is_periodic' as const, label: 'Is Periodic' },
    { key: 'period' as const, label: 'Period' },
  ];

  const handleImport = async (data: Record<string, unknown>[], mode: ImportMode): Promise<ImportResult> => {
    return await bulkImport.mutateAsync({ records: data, mode });
  };

  const openCreateDialog = () => {
    setEditingDataSource(null);
    setFormData(emptyForm);
    setDialogOpen(true);
  };

  const openEditDialog = (dataSource: DataSourceWithRelations) => {
    setEditingDataSource(dataSource);
    setFormData({
      source_id: dataSource.source_id,
      data_source_group: dataSource.data_source_group,
      level: dataSource.level as 'Case' | 'Co-Applicant' | 'Collateral',
      entity_type: (dataSource.entity_type as 'Individual' | 'Entity' | 'Both') || 'Both',
      multiple_instance: dataSource.multiple_instance || false,
      min_instances: dataSource.min_instances?.toString() || '1',
      max_instances: dataSource.max_instances?.toString() || '1',
      is_periodic: dataSource.is_periodic || false,
      period: dataSource.period || '',
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.source_id || !formData.data_source_group || !formData.level) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const input: CreateDataSourceInput = {
        source_id: formData.source_id,
        data_source_group: formData.data_source_group,
        level: formData.level,
        entity_type: formData.entity_type,
        multiple_instance: formData.multiple_instance,
        min_instances: parseInt(formData.min_instances) || 1,
        max_instances: parseInt(formData.max_instances) || 1,
        is_periodic: formData.is_periodic,
        period: formData.period || undefined,
      };

      if (editingDataSource) {
        const { source_id, ...updates } = input;
        await updateDataSource.mutateAsync({
          sourceId: editingDataSource.source_id,
          updates,
        });
        toast.success('Data source updated successfully');
      } else {
        await createDataSource.mutateAsync(input);
        toast.success('Data source created successfully');
      }
      
      setDialogOpen(false);
      setFormData(emptyForm);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save data source');
    }
  };

  const handleDelete = async (dataSource: DataSourceWithRelations) => {
    try {
      await deleteDataSource.mutateAsync(dataSource.source_id);
      toast.success('Data source deleted successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete data source');
    }
  };

  if (isLoading) {
    return (
      <AppLayout headerContent={<AdminHeader icon={Database} title="Data Source Master" />}>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  const tableData = (dataSources || []).map(ds => ({
    id: ds.source_id,
    source_id: ds.source_id,
    data_source_group: ds.data_source_group,
    level: ds.level,
    entity_type: ds.entity_type,
    multiple_instance: ds.multiple_instance,
    min_instances: ds.min_instances,
    max_instances: ds.max_instances,
    is_periodic: ds.is_periodic,
    period: ds.period,
    // Include full object for edit
    ...ds,
  }));

  return (
    <AppLayout
      headerContent={<AdminHeader icon={Database} title="Data Source Master" />}
      headerActions={
        <div className="flex items-center gap-2">
          <ExcelManager
            data={tableData}
            columns={excelColumns}
            fileName="data_sources"
            onImport={handleImport}
          />
          <Button size="sm" onClick={openCreateDialog}>
            <Plus className="h-4 w-4 mr-2" />
            Add Data Source
          </Button>
        </div>
      }
    >
      <DataTable
        data={tableData}
        columns={columns}
        idField="source_id"
        onEdit={openEditDialog}
        onDelete={handleDelete}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingDataSource ? 'Edit Data Source' : 'Add Data Source'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Source ID *</Label>
              <Input
                value={formData.source_id}
                onChange={(e) => setFormData({ ...formData, source_id: e.target.value })}
                placeholder="e.g., CONSUMER_BUREAU"
                disabled={!!editingDataSource}
              />
            </div>
            <div className="grid gap-2">
              <Label>Group *</Label>
              <Input
                value={formData.data_source_group}
                onChange={(e) => setFormData({ ...formData, data_source_group: e.target.value })}
                placeholder="e.g., Bureau"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Level *</Label>
                <Select
                  value={formData.level}
                  onValueChange={(v) => setFormData({ ...formData, level: v as 'Case' | 'Co-Applicant' | 'Collateral' })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Case">Case</SelectItem>
                    <SelectItem value="Co-Applicant">Co-Applicant</SelectItem>
                    <SelectItem value="Collateral">Collateral</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Entity Type</Label>
                <Select
                  value={formData.entity_type}
                  onValueChange={(v) => setFormData({ ...formData, entity_type: v as 'Individual' | 'Entity' | 'Both' })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Individual">Individual</SelectItem>
                    <SelectItem value="Entity">Entity</SelectItem>
                    <SelectItem value="Both">Both</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label>Multiple Instances</Label>
              <Switch
                checked={formData.multiple_instance}
                onCheckedChange={(v) => setFormData({ ...formData, multiple_instance: v })}
              />
            </div>
            {formData.multiple_instance && (
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Min Instances</Label>
                  <Input
                    type="number"
                    value={formData.min_instances}
                    onChange={(e) => setFormData({ ...formData, min_instances: e.target.value })}
                    min="1"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Max Instances</Label>
                  <Input
                    type="number"
                    value={formData.max_instances}
                    onChange={(e) => setFormData({ ...formData, max_instances: e.target.value })}
                    min="1"
                  />
                </div>
              </div>
            )}
            <div className="flex items-center justify-between">
              <Label>Is Periodic</Label>
              <Switch
                checked={formData.is_periodic}
                onCheckedChange={(v) => setFormData({ ...formData, is_periodic: v })}
              />
            </div>
            {formData.is_periodic && (
              <div className="grid gap-2">
                <Label>Period</Label>
                <Input
                  value={formData.period}
                  onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                  placeholder="e.g., Monthly"
                />
              </div>
            )}
            <Button 
              onClick={handleSubmit}
              disabled={createDataSource.isPending || updateDataSource.isPending}
            >
              {(createDataSource.isPending || updateDataSource.isPending) ? 'Saving...' : 'Save Data Source'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
