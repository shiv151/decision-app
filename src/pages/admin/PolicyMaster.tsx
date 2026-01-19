import { useState } from 'react';
import { Plus, Loader2, Shield } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/admin/DataTable';
import { ExcelManager } from '@/components/admin/ExcelManager';
import { usePolicies, useCreatePolicy, useUpdatePolicy, useDeletePolicy, PolicyMaster as PolicyMasterType, CreatePolicyInput } from '@/hooks/usePolicies';
import { useBulkImportPolicies, ImportResult, ImportMode } from '@/hooks/useBulkImport';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

interface PolicyFormData {
  policy_code: string;
  policy_name: string;
  description: string;
  policy_dimension: string;
  policy_type: string;
  decision_outcome_type: string;
  version: string;
  override_allowed: boolean;
}

const emptyForm: PolicyFormData = {
  policy_code: '',
  policy_name: '',
  description: '',
  policy_dimension: '',
  policy_type: '',
  decision_outcome_type: '',
  version: '1.0',
  override_allowed: true,
};

export default function PolicyMaster() {
  const { data: policies, isLoading } = usePolicies();
  const createPolicy = useCreatePolicy();
  const updatePolicy = useUpdatePolicy();
  const deletePolicy = useDeletePolicy();
  const bulkImport = useBulkImportPolicies();
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<PolicyMasterType | null>(null);
  const [formData, setFormData] = useState<PolicyFormData>(emptyForm);

  const columns = [
    { key: 'policy_code' as const, label: 'Code' },
    { key: 'policy_name' as const, label: 'Name' },
    { 
      key: 'policy_dimension' as const, 
      label: 'Dimension',
      render: (value: string) => value ? <Badge variant="outline">{value}</Badge> : '-'
    },
    { 
      key: 'policy_type' as const, 
      label: 'Type',
      render: (value: string) => value ? <Badge variant="secondary">{value}</Badge> : '-'
    },
    { 
      key: 'version' as const, 
      label: 'Version',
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
    { key: 'policy_id' as const, label: 'Policy ID' },
    { key: 'policy_code' as const, label: 'Policy Code' },
    { key: 'policy_name' as const, label: 'Policy Name' },
    { key: 'description' as const, label: 'Description' },
    { key: 'policy_dimension' as const, label: 'Dimension' },
    { key: 'policy_type' as const, label: 'Type' },
    { key: 'decision_outcome_type' as const, label: 'Outcome Type' },
    { key: 'version' as const, label: 'Version' },
    { key: 'is_active' as const, label: 'Is Active' },
  ];

  const handleImport = async (data: Record<string, unknown>[], mode: ImportMode): Promise<ImportResult> => {
    return await bulkImport.mutateAsync({ records: data, mode });
  };

  const openCreateDialog = () => {
    setEditingPolicy(null);
    setFormData(emptyForm);
    setDialogOpen(true);
  };

  const openEditDialog = (policy: PolicyMasterType) => {
    setEditingPolicy(policy);
    setFormData({
      policy_code: policy.policy_code,
      policy_name: policy.policy_name,
      description: policy.description || '',
      policy_dimension: policy.policy_dimension || '',
      policy_type: policy.policy_type || '',
      decision_outcome_type: policy.decision_outcome_type || '',
      version: policy.version || '1.0',
      override_allowed: policy.override_allowed ?? true,
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.policy_code || !formData.policy_name) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const input: CreatePolicyInput = {
        policy_code: formData.policy_code,
        policy_name: formData.policy_name,
        description: formData.description || undefined,
        policy_dimension: formData.policy_dimension || undefined,
        policy_type: formData.policy_type || undefined,
        decision_outcome_type: formData.decision_outcome_type || undefined,
        version: formData.version || '1.0',
        override_allowed: formData.override_allowed,
      };

      if (editingPolicy) {
        await updatePolicy.mutateAsync({
          policyId: editingPolicy.policy_id,
          updates: input,
        });
        toast.success('Policy updated successfully');
      } else {
        await createPolicy.mutateAsync(input);
        toast.success('Policy created successfully');
      }
      
      setDialogOpen(false);
      setFormData(emptyForm);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save policy');
    }
  };

  const handleDelete = async (policy: PolicyMasterType) => {
    try {
      await deletePolicy.mutateAsync(policy.policy_id);
      toast.success('Policy deleted successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete policy');
    }
  };

  if (isLoading) {
    return (
      <AppLayout headerContent={<AdminHeader icon={Shield} title="Policy Master" />}>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  const tableData = (policies || []).map(p => ({
    id: p.policy_id,
    ...p,
  }));

  return (
    <AppLayout
      headerContent={<AdminHeader icon={Shield} title="Policy Master" />}
      headerActions={
        <div className="flex items-center gap-2">
          <ExcelManager
            data={tableData}
            columns={excelColumns}
            fileName="policies"
            onImport={handleImport}
          />
          <Button size="sm" onClick={openCreateDialog}>
            <Plus className="h-4 w-4 mr-2" />
            Add Policy
          </Button>
        </div>
      }
    >
      <DataTable
        data={tableData}
        columns={columns}
        idField="policy_id"
        onEdit={openEditDialog}
        onDelete={handleDelete}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingPolicy ? 'Edit Policy' : 'Add Policy'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Policy Code *</Label>
                <Input
                  value={formData.policy_code}
                  onChange={(e) => setFormData({ ...formData, policy_code: e.target.value })}
                  placeholder="e.g., KYC_AGE_CHECK"
                  disabled={!!editingPolicy}
                />
              </div>
              <div className="grid gap-2">
                <Label>Version</Label>
                <Input
                  value={formData.version}
                  onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                  placeholder="1.0"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Policy Name *</Label>
              <Input
                value={formData.policy_name}
                onChange={(e) => setFormData({ ...formData, policy_name: e.target.value })}
                placeholder="e.g., Age Verification Policy"
              />
            </div>
            <div className="grid gap-2">
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Policy description..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Dimension</Label>
                <Input
                  value={formData.policy_dimension}
                  onChange={(e) => setFormData({ ...formData, policy_dimension: e.target.value })}
                  placeholder="e.g., KYC"
                />
              </div>
              <div className="grid gap-2">
                <Label>Type</Label>
                <Input
                  value={formData.policy_type}
                  onChange={(e) => setFormData({ ...formData, policy_type: e.target.value })}
                  placeholder="e.g., Eligibility"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Decision Outcome Type</Label>
              <Input
                value={formData.decision_outcome_type}
                onChange={(e) => setFormData({ ...formData, decision_outcome_type: e.target.value })}
                placeholder="e.g., Pass/Fail"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Override Allowed</Label>
              <Switch
                checked={formData.override_allowed}
                onCheckedChange={(v) => setFormData({ ...formData, override_allowed: v })}
              />
            </div>
            <Button 
              onClick={handleSubmit}
              disabled={createPolicy.isPending || updatePolicy.isPending}
            >
              {(createPolicy.isPending || updatePolicy.isPending) ? 'Saving...' : 'Save Policy'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
