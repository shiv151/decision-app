import { useState, useMemo } from 'react';
import { Loader2, BarChart3, Plus, Pencil, Trash2 } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/admin/DataTable';
import { ExcelManager } from '@/components/admin/ExcelManager';
import { useIndicators, useDataSources } from '@/hooks/useDataSources';
import { useCreateIndicator, useUpdateIndicator, useDeleteIndicator } from '@/hooks/useMasterCrud';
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
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { useBulkImportIndicators, ImportResult, ImportMode } from '@/hooks/useBulkImport';

interface IndicatorFormData {
  indicator_id: string;
  indicator_code: string;
  indicator_name: string;
  data_source_id: string;
  indicator_category: string;
  indicator_type: string;
  data_type: string;
  unit: string;
  derivation_type: string;
  derivation_logic: string;
  is_active: boolean;
  enum_data: string;
}

const emptyFormData: IndicatorFormData = {
  indicator_id: '',
  indicator_code: '',
  indicator_name: '',
  data_source_id: '',
  indicator_category: '',
  indicator_type: '',
  data_type: 'Text',
  unit: '',
  derivation_type: '',
  derivation_logic: '',
  is_active: true,
  enum_data: '',
};

export default function IndicatorMaster() {
  const { data: indicators, isLoading } = useIndicators();
  const { data: dataSources } = useDataSources();
  const [selectedDataSource, setSelectedDataSource] = useState<string>('all');
  const bulkImport = useBulkImportIndicators();
  
  const createIndicator = useCreateIndicator();
  const updateIndicator = useUpdateIndicator();
  const deleteIndicator = useDeleteIndicator();
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingIndicator, setEditingIndicator] = useState<any>(null);
  const [deletingIndicatorId, setDeletingIndicatorId] = useState<string | null>(null);
  const [formData, setFormData] = useState<IndicatorFormData>(emptyFormData);
  
  const filteredIndicators = useMemo(() => {
    if (!indicators) return [];
    if (selectedDataSource === 'all') return indicators;
    return indicators.filter(ind => ind.data_source_id === selectedDataSource);
  }, [indicators, selectedDataSource]);

  const columns = [
    { key: 'indicator_id' as const, label: 'Indicator ID' },
    { key: 'indicator_name' as const, label: 'Name' },
    { key: 'indicator_code' as const, label: 'Code' },
    { 
      key: 'data_source_id' as const, 
      label: 'Data Source',
      render: (value: string) => value ? <Badge variant="outline">{value?.replace(/_/g, ' ')}</Badge> : '-'
    },
    { 
      key: 'indicator_category' as const, 
      label: 'Category',
      render: (value: string) => value ? <Badge variant="secondary">{value}</Badge> : '-'
    },
    { key: 'data_type' as const, label: 'Data Type' },
  ];

  const excelColumns = [
    { key: 'indicator_id' as const, label: 'Indicator ID' },
    { key: 'indicator_code' as const, label: 'Indicator Code' },
    { key: 'indicator_name' as const, label: 'Indicator Name' },
    { key: 'data_source_id' as const, label: 'Data Source ID' },
    { key: 'indicator_category' as const, label: 'Category' },
    { key: 'indicator_type' as const, label: 'Indicator Type' },
    { key: 'data_type' as const, label: 'Data Type' },
    { key: 'enum_data' as const, label: 'Enum Data (JSON)' },
    { key: 'derivation_type' as const, label: 'Derivation Type' },
    { key: 'derivation_logic' as const, label: 'Derivation Logic' },
    { key: 'unit' as const, label: 'Unit' },
  ];

  const handleImport = async (data: Record<string, unknown>[], mode: ImportMode): Promise<ImportResult> => {
    return await bulkImport.mutateAsync({ records: data, mode });
  };

  const handleCreate = () => {
    setEditingIndicator(null);
    setFormData(emptyFormData);
    setDialogOpen(true);
  };

  const handleEdit = (indicator: any) => {
    setEditingIndicator(indicator);
    // Parse enum_data from JSONB to string for editing
    let enumDataStr = '';
    if (indicator.enum_data && Array.isArray(indicator.enum_data)) {
      enumDataStr = JSON.stringify(indicator.enum_data);
    }
    setFormData({
      indicator_id: indicator.indicator_id || '',
      indicator_code: indicator.indicator_code || '',
      indicator_name: indicator.indicator_name || '',
      data_source_id: indicator.data_source_id || '',
      indicator_category: indicator.indicator_category || '',
      indicator_type: indicator.indicator_type || '',
      data_type: indicator.data_type || 'Text',
      unit: indicator.unit || '',
      derivation_type: indicator.derivation_type || '',
      derivation_logic: indicator.derivation_logic || '',
      is_active: indicator.is_active ?? true,
      enum_data: enumDataStr,
    });
    setDialogOpen(true);
  };

  const handleDelete = (indicator: any) => {
    setDeletingIndicatorId(indicator.indicator_id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingIndicatorId) return;
    try {
      await deleteIndicator.mutateAsync(deletingIndicatorId);
      toast.success('Indicator deleted successfully');
      setDeleteDialogOpen(false);
      setDeletingIndicatorId(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete indicator');
    }
  };

  const handleSubmit = async () => {
    if (!formData.indicator_id || !formData.indicator_code || !formData.indicator_name) {
      toast.error('Please fill in required fields');
      return;
    }

    // Validate enum_data JSON if data_type is ENUM
    let parsedEnumData: string[] | null = null;
    if (formData.data_type === 'ENUM' && formData.enum_data) {
      try {
        parsedEnumData = JSON.parse(formData.enum_data);
        if (!Array.isArray(parsedEnumData)) {
          toast.error('Enum Data must be a JSON array (e.g., ["Option1", "Option2"])');
          return;
        }
      } catch {
        toast.error('Invalid JSON format for Enum Data. Use format: ["Option1", "Option2"]');
        return;
      }
    }

    try {
      if (editingIndicator) {
        await updateIndicator.mutateAsync({
          indicatorId: editingIndicator.indicator_id,
          updates: {
            indicator_code: formData.indicator_code,
            indicator_name: formData.indicator_name,
            data_source_id: formData.data_source_id || undefined,
            indicator_category: formData.indicator_category || undefined,
            indicator_type: formData.indicator_type || undefined,
            data_type: formData.data_type || undefined,
            unit: formData.unit || undefined,
            derivation_type: formData.derivation_type || undefined,
            derivation_logic: formData.derivation_logic || undefined,
            is_active: formData.is_active,
            enum_data: parsedEnumData,
          },
        });
        toast.success('Indicator updated successfully');
      } else {
        await createIndicator.mutateAsync({ ...formData, enum_data: parsedEnumData });
        toast.success('Indicator created successfully');
      }
      setDialogOpen(false);
      setFormData(emptyFormData);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save indicator');
    }
  };

  if (isLoading) {
    return (
      <AppLayout headerContent={<AdminHeader icon={BarChart3} title="Indicator Master" />}>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  const tableData = filteredIndicators.map(ind => ({
    id: ind.indicator_id,
    ...ind,
  }));

  return (
    <AppLayout
      headerContent={<AdminHeader icon={BarChart3} title="Indicator Master" />}
      headerActions={
        <div className="flex gap-2">
          <Button onClick={handleCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Indicator
          </Button>
          <ExcelManager
            data={tableData}
            columns={excelColumns}
            fileName={`indicators_${selectedDataSource}`}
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
            {filteredIndicators.length} indicators
          </Badge>
        </div>
      </div>

      <DataTable
        data={tableData}
        columns={columns}
        idField="indicator_id"
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingIndicator ? 'Edit Indicator' : 'Add New Indicator'}</DialogTitle>
            <DialogDescription>
              {editingIndicator ? 'Update indicator details below.' : 'Enter indicator details below.'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="indicator_id">Indicator ID *</Label>
                <Input
                  id="indicator_id"
                  value={formData.indicator_id}
                  onChange={(e) => setFormData({ ...formData, indicator_id: e.target.value })}
                  disabled={!!editingIndicator}
                  placeholder="e.g., IND_CIBIL_SCORE"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="indicator_code">Indicator Code *</Label>
                <Input
                  id="indicator_code"
                  value={formData.indicator_code}
                  onChange={(e) => setFormData({ ...formData, indicator_code: e.target.value })}
                  placeholder="e.g., CIBIL_SCORE"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="indicator_name">Indicator Name *</Label>
              <Input
                id="indicator_name"
                value={formData.indicator_name}
                onChange={(e) => setFormData({ ...formData, indicator_name: e.target.value })}
                placeholder="e.g., CIBIL Score"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="data_source_id">Data Source</Label>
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
                <Label htmlFor="indicator_category">Category</Label>
                <Input
                  id="indicator_category"
                  value={formData.indicator_category}
                  onChange={(e) => setFormData({ ...formData, indicator_category: e.target.value })}
                  placeholder="e.g., Credit"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="data_type">Data Type</Label>
                <Select value={formData.data_type} onValueChange={(v) => setFormData({ ...formData, data_type: v, enum_data: v !== 'ENUM' ? '' : formData.enum_data })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border z-50">
                    <SelectItem value="Text">Text</SelectItem>
                    <SelectItem value="Number">Number</SelectItem>
                    <SelectItem value="Date">Date</SelectItem>
                    <SelectItem value="Time">Time</SelectItem>
                    <SelectItem value="Boolean">Boolean</SelectItem>
                    <SelectItem value="Currency">Currency</SelectItem>
                    <SelectItem value="Percentage">Percentage</SelectItem>
                    <SelectItem value="ENUM">ENUM (Dropdown)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit">Unit</Label>
                <Input
                  id="unit"
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  placeholder="e.g., INR, %, years"
                />
              </div>
            </div>
            
            {formData.data_type === 'ENUM' && (
              <div className="space-y-2">
                <Label htmlFor="enum_data">Enum Values (JSON Array) *</Label>
                <Input
                  id="enum_data"
                  value={formData.enum_data}
                  onChange={(e) => setFormData({ ...formData, enum_data: e.target.value })}
                  placeholder='e.g., ["Option1", "Option2", "Option3"]'
                />
                <p className="text-xs text-muted-foreground">
                  Enter values as a JSON array. These will appear as dropdown options in user input forms.
                </p>
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="indicator_type">Indicator Type</Label>
                <Input
                  id="indicator_type"
                  value={formData.indicator_type}
                  onChange={(e) => setFormData({ ...formData, indicator_type: e.target.value })}
                  placeholder="e.g., Primary, Derived"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="derivation_type">Derivation Type</Label>
                <Input
                  id="derivation_type"
                  value={formData.derivation_type}
                  onChange={(e) => setFormData({ ...formData, derivation_type: e.target.value })}
                  placeholder="e.g., Formula, API"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="derivation_logic">Derivation Logic</Label>
              <Input
                id="derivation_logic"
                value={formData.derivation_logic}
                onChange={(e) => setFormData({ ...formData, derivation_logic: e.target.value })}
                placeholder="e.g., SUM(income) - SUM(expenses)"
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
            <Button onClick={handleSubmit} disabled={createIndicator.isPending || updateIndicator.isPending}>
              {(createIndicator.isPending || updateIndicator.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingIndicator ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Indicator</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this indicator? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleteIndicator.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
