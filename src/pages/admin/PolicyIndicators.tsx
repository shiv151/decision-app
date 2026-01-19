import { useState, useMemo } from 'react';
import { Loader2, Link2, Plus } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { DataTable } from '@/components/admin/DataTable';
import { ExcelManager } from '@/components/admin/ExcelManager';
import { usePolicies, usePoliciesWithIndicators } from '@/hooks/usePolicies';
import { useIndicators } from '@/hooks/useDataSources';
import { useBulkImportPolicyIndicators, ImportResult, ImportMode } from '@/hooks/useBulkImport';
import {
  useCreatePolicyIndicator,
  useUpdatePolicyIndicator,
  useDeletePolicyIndicator,
} from '@/hooks/useMasterCrud';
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
import { toast } from 'sonner';

interface PolicyIndicatorFormData {
  policy_indicator_map_id: string;
  policy_id: string;
  indicator_id: string;
  rule_operator: string;
  rule_value: string;
  rule_weight: number | '';
  sequence_order: number | '';
  failure_reason_text: string;
}

const emptyFormData: PolicyIndicatorFormData = {
  policy_indicator_map_id: '',
  policy_id: '',
  indicator_id: '',
  rule_operator: '',
  rule_value: '',
  rule_weight: '',
  sequence_order: '',
  failure_reason_text: '',
};

const RULE_OPERATORS = [
  { value: '=', label: 'Equals (=)' },
  { value: '!=', label: 'Not Equals (!=)' },
  { value: '>', label: 'Greater Than (>)' },
  { value: '>=', label: 'Greater Than or Equal (>=)' },
  { value: '<', label: 'Less Than (<)' },
  { value: '<=', label: 'Less Than or Equal (<=)' },
  { value: 'IN', label: 'In List (IN)' },
  { value: 'NOT_IN', label: 'Not In List (NOT_IN)' },
  { value: 'BETWEEN', label: 'Between (BETWEEN)' },
  { value: 'IS_NULL', label: 'Is Null (IS_NULL)' },
  { value: 'IS_NOT_NULL', label: 'Is Not Null (IS_NOT_NULL)' },
];

export default function PolicyIndicators() {
  const { data: policiesWithIndicators, isLoading } = usePoliciesWithIndicators();
  const { data: policies } = usePolicies();
  const { data: indicators } = useIndicators();
  const [selectedPolicy, setSelectedPolicy] = useState<string>('all');
  const bulkImport = useBulkImportPolicyIndicators();

  // CRUD state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingMapping, setEditingMapping] = useState<string | null>(null);
  const [deletingMapping, setDeletingMapping] = useState<{ id: string; name: string } | null>(null);
  const [formData, setFormData] = useState<PolicyIndicatorFormData>(emptyFormData);

  // CRUD mutations
  const createMutation = useCreatePolicyIndicator();
  const updateMutation = useUpdatePolicyIndicator();
  const deleteMutation = useDeletePolicyIndicator();

  const mappings = useMemo(() => {
    if (!policiesWithIndicators) return [];
    
    return policiesWithIndicators.flatMap(policy => 
      policy.indicators.map(ind => ({
        id: ind.policy_indicator_map_id,
        policy_id: policy.policy_id,
        policy_name: policy.policy_name,
        policy_indicator_map_id: ind.policy_indicator_map_id,
        indicator_id: ind.indicator_id,
        rule_operator: ind.rule_operator,
        rule_value: ind.rule_value,
        rule_weight: ind.rule_weight,
        sequence_order: ind.sequence_order,
        failure_reason_text: ind.failure_reason_text,
      }))
    );
  }, [policiesWithIndicators]);

  const filteredMappings = useMemo(() => {
    if (selectedPolicy === 'all') return mappings;
    return mappings.filter(m => m.policy_id === selectedPolicy);
  }, [mappings, selectedPolicy]);

  // Get indicator name helper
  const getIndicatorName = (indicatorId: string | null) => {
    if (!indicatorId || !indicators) return indicatorId || '-';
    const indicator = indicators.find(i => i.indicator_id === indicatorId);
    return indicator ? indicator.indicator_name : indicatorId;
  };

  const columns = [
    { key: 'policy_name' as const, label: 'Policy' },
    { 
      key: 'indicator_id' as const, 
      label: 'Indicator',
      render: (value: string | null) => (
        <span title={value || undefined}>{getIndicatorName(value)}</span>
      )
    },
    { 
      key: 'rule_operator' as const, 
      label: 'Operator',
      render: (value: string) => value ? <Badge variant="outline">{value}</Badge> : '-'
    },
    { key: 'rule_value' as const, label: 'Value' },
    { key: 'rule_weight' as const, label: 'Weight' },
    { key: 'sequence_order' as const, label: 'Sequence' },
  ];

  const excelColumns = [
    { key: 'policy_indicator_map_id' as const, label: 'Mapping ID' },
    { key: 'policy_id' as const, label: 'Policy ID' },
    { key: 'policy_name' as const, label: 'Policy Name' },
    { key: 'indicator_id' as const, label: 'Indicator ID' },
    { key: 'rule_operator' as const, label: 'Operator' },
    { key: 'rule_value' as const, label: 'Value' },
    { key: 'rule_weight' as const, label: 'Weight' },
    { key: 'sequence_order' as const, label: 'Sequence' },
    { key: 'failure_reason_text' as const, label: 'Failure Reason' },
  ];

  const handleImport = async (data: Record<string, unknown>[], mode: ImportMode): Promise<ImportResult> => {
    return await bulkImport.mutateAsync({ records: data, mode });
  };

  const generateMappingId = () => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `PIM_${timestamp}_${random}`;
  };

  const handleCreate = () => {
    setEditingMapping(null);
    setFormData({
      ...emptyFormData,
      policy_indicator_map_id: generateMappingId(),
      policy_id: selectedPolicy !== 'all' ? selectedPolicy : '',
    });
    setDialogOpen(true);
  };

  const handleEdit = (mapping: typeof mappings[0]) => {
    setEditingMapping(mapping.policy_indicator_map_id);
    setFormData({
      policy_indicator_map_id: mapping.policy_indicator_map_id,
      policy_id: mapping.policy_id,
      indicator_id: mapping.indicator_id || '',
      rule_operator: mapping.rule_operator || '',
      rule_value: mapping.rule_value || '',
      rule_weight: mapping.rule_weight ?? '',
      sequence_order: mapping.sequence_order ?? '',
      failure_reason_text: mapping.failure_reason_text || '',
    });
    setDialogOpen(true);
  };

  const handleDelete = (mapping: typeof mappings[0]) => {
    setDeletingMapping({
      id: mapping.policy_indicator_map_id,
      name: `${mapping.policy_name} → ${getIndicatorName(mapping.indicator_id)}`,
    });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingMapping) return;
    
    try {
      await deleteMutation.mutateAsync(deletingMapping.id);
      toast.success('Mapping deleted successfully');
      setDeleteDialogOpen(false);
      setDeletingMapping(null);
    } catch (error) {
      toast.error(`Failed to delete: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.policy_id) {
      toast.error('Please select a policy');
      return;
    }

    if (!editingMapping && !formData.policy_indicator_map_id) {
      toast.error('Mapping ID is required');
      return;
    }

    try {
      if (editingMapping) {
        await updateMutation.mutateAsync({
          mappingId: editingMapping,
          updates: {
            policy_id: formData.policy_id,
            indicator_id: formData.indicator_id || undefined,
            rule_operator: formData.rule_operator || undefined,
            rule_value: formData.rule_value || undefined,
            rule_weight: formData.rule_weight !== '' ? Number(formData.rule_weight) : undefined,
            sequence_order: formData.sequence_order !== '' ? Number(formData.sequence_order) : undefined,
            failure_reason_text: formData.failure_reason_text || undefined,
          },
        });
        toast.success('Mapping updated successfully');
      } else {
        await createMutation.mutateAsync({
          policy_indicator_map_id: formData.policy_indicator_map_id,
          policy_id: formData.policy_id,
          indicator_id: formData.indicator_id || undefined,
          rule_operator: formData.rule_operator || undefined,
          rule_value: formData.rule_value || undefined,
          rule_weight: formData.rule_weight !== '' ? Number(formData.rule_weight) : undefined,
          sequence_order: formData.sequence_order !== '' ? Number(formData.sequence_order) : undefined,
          failure_reason_text: formData.failure_reason_text || undefined,
        });
        toast.success('Mapping created successfully');
      }
      setDialogOpen(false);
      setFormData(emptyFormData);
      setEditingMapping(null);
    } catch (error) {
      toast.error(`Failed to save: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  if (isLoading) {
    return (
      <AppLayout headerContent={<AdminHeader icon={Link2} title="Policy Indicators" />}>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      headerContent={<AdminHeader icon={Link2} title="Policy Indicators" />}
      headerActions={
        <div className="flex items-center gap-2">
          <Button data-tour="add-record" onClick={handleCreate} size="sm">
            <Plus className="h-4 w-4 mr-1" />
            Add Mapping
          </Button>
          <ExcelManager
            data={filteredMappings}
            columns={excelColumns}
            fileName={`policy_indicators_${selectedPolicy}`}
            onImport={handleImport}
          />
        </div>
      }
    >
      <div data-tour="policy-filter" className="mb-6">
        <div className="flex items-center gap-4">
          <Label className="shrink-0">Filter by Policy:</Label>
          <Select value={selectedPolicy} onValueChange={setSelectedPolicy}>
            <SelectTrigger className="w-72">
              <SelectValue placeholder="All Policies" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Policies</SelectItem>
              {(policies || []).map(p => (
                <SelectItem key={p.policy_id} value={p.policy_id}>
                  {p.policy_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Badge variant="secondary">
            {filteredMappings.length} mappings
          </Badge>
        </div>
      </div>

      <div data-tour="data-table">
        <DataTable
          data={filteredMappings}
          columns={columns}
          idField="id"
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingMapping ? 'Edit Policy Indicator Mapping' : 'Add Policy Indicator Mapping'}
            </DialogTitle>
            <DialogDescription>
              Link an indicator to a policy with rule configuration.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Mapping ID - only for create */}
            {!editingMapping && (
              <div className="grid gap-2">
                <Label htmlFor="mapping_id">Mapping ID *</Label>
                <Input
                  id="mapping_id"
                  value={formData.policy_indicator_map_id}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    policy_indicator_map_id: e.target.value.toUpperCase().replace(/\s+/g, '_') 
                  }))}
                  placeholder="e.g., POL_IND_001"
                />
              </div>
            )}

            {/* Policy Selection */}
            <div className="grid gap-2">
              <Label>Policy *</Label>
              <Select
                value={formData.policy_id}
                onValueChange={(value) => setFormData(prev => ({ ...prev, policy_id: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Policy" />
                </SelectTrigger>
                <SelectContent>
                  {(policies || []).map(p => (
                    <SelectItem key={p.policy_id} value={p.policy_id}>
                      {p.policy_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Indicator Selection */}
            <div className="grid gap-2">
              <Label>Indicator</Label>
              <Select
                value={formData.indicator_id}
                onValueChange={(value) => setFormData(prev => ({ ...prev, indicator_id: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Indicator" />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  {(indicators || []).map(ind => (
                    <SelectItem key={ind.indicator_id} value={ind.indicator_id}>
                      {ind.indicator_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Rule Configuration */}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Operator</Label>
                <Select
                  value={formData.rule_operator}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, rule_operator: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Operator" />
                  </SelectTrigger>
                  <SelectContent>
                    {RULE_OPERATORS.map(op => (
                      <SelectItem key={op.value} value={op.value}>
                        {op.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="rule_value">Rule Value</Label>
                <Input
                  id="rule_value"
                  value={formData.rule_value}
                  onChange={(e) => setFormData(prev => ({ ...prev, rule_value: e.target.value }))}
                  placeholder="e.g., 700, YES, 50000"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="rule_weight">Weight</Label>
                <Input
                  id="rule_weight"
                  type="number"
                  value={formData.rule_weight}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    rule_weight: e.target.value ? Number(e.target.value) : '' 
                  }))}
                  placeholder="e.g., 10"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="sequence_order">Sequence Order</Label>
                <Input
                  id="sequence_order"
                  type="number"
                  value={formData.sequence_order}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    sequence_order: e.target.value ? Number(e.target.value) : '' 
                  }))}
                  placeholder="e.g., 1, 2, 3"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="failure_reason">Failure Reason Text</Label>
              <Input
                id="failure_reason"
                value={formData.failure_reason_text}
                onChange={(e) => setFormData(prev => ({ ...prev, failure_reason_text: e.target.value }))}
                placeholder="Message shown when rule fails"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              {editingMapping ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Mapping?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the mapping "{deletingMapping?.name}"? 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
