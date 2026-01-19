import { useState, useMemo } from 'react';
import { Plus, Loader2, Layers } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { DataTable } from '@/components/admin/DataTable';
import { ExcelManager } from '@/components/admin/ExcelManager';
import { useProducts, useCreateProgram, useUpdateProgram, useDeleteProgram, Program, CreateProgramInput } from '@/hooks/useProductMaster';
import { useBulkImportPrograms, ImportResult, ImportMode } from '@/hooks/useBulkImport';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface ProgramFormData {
  product_id: string;
  program_code: string;
  program_name: string;
  description: string;
  risk_tier: string;
  assessment_method: string;
  banking_mode: string;
  min_bureau_score: string;
  ltv_cap_pct: string;
  foir_cap_pct: string;
  gst_required_flag: boolean;
}

const emptyForm: ProgramFormData = {
  product_id: '',
  program_code: '',
  program_name: '',
  description: '',
  risk_tier: '',
  assessment_method: '',
  banking_mode: '',
  min_bureau_score: '',
  ltv_cap_pct: '',
  foir_cap_pct: '',
  gst_required_flag: false,
};

export default function ProgramMaster() {
  const { data: products } = useProducts();
  const createProgram = useCreateProgram();
  const updateProgram = useUpdateProgram();
  const deleteProgram = useDeleteProgram();
  const bulkImport = useBulkImportPrograms();
  
  const [selectedProduct, setSelectedProduct] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);
  const [formData, setFormData] = useState<ProgramFormData>(emptyForm);

  const { data: allPrograms, isLoading } = useQuery({
    queryKey: ['all-programs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('program_master')
        .select('*')
        .order('program_name');
      if (error) throw error;
      return data as Program[];
    },
  });

  const filteredPrograms = useMemo(() => {
    if (!allPrograms) return [];
    if (selectedProduct === 'all') return allPrograms;
    return allPrograms.filter(p => p.product_id === selectedProduct);
  }, [allPrograms, selectedProduct]);

  const columns = [
    { key: 'program_code' as const, label: 'Code' },
    { key: 'program_name' as const, label: 'Name' },
    { key: 'product_id' as const, label: 'Product' },
    { 
      key: 'risk_tier' as const, 
      label: 'Risk Tier',
      render: (value: string) => value ? <Badge variant="outline">{value}</Badge> : '-'
    },
    { 
      key: 'assessment_method' as const, 
      label: 'Assessment',
      render: (value: string) => value ? <Badge variant="secondary">{value}</Badge> : '-'
    },
    { 
      key: 'active_flag' as const, 
      label: 'Status',
      render: (value: boolean) => (
        <Badge variant={value ? 'default' : 'muted'}>
          {value ? 'Active' : 'Inactive'}
        </Badge>
      )
    },
  ];

  const excelColumns = [
    { key: 'program_id' as const, label: 'Program ID' },
    { key: 'program_code' as const, label: 'Program Code' },
    { key: 'program_name' as const, label: 'Program Name' },
    { key: 'product_id' as const, label: 'Product ID' },
    { key: 'description' as const, label: 'Description' },
    { key: 'risk_tier' as const, label: 'Risk Tier' },
    { key: 'assessment_method' as const, label: 'Assessment Method' },
    { key: 'banking_mode' as const, label: 'Banking Mode' },
    { key: 'min_bureau_score' as const, label: 'Min Bureau Score' },
    { key: 'ltv_cap_pct' as const, label: 'LTV Cap %' },
    { key: 'foir_cap_pct' as const, label: 'FOIR Cap %' },
    { key: 'active_flag' as const, label: 'Active' },
  ];

  const handleImport = async (data: Record<string, unknown>[], mode: ImportMode): Promise<ImportResult> => {
    return await bulkImport.mutateAsync({ records: data, mode });
  };

  const openCreateDialog = () => {
    setEditingProgram(null);
    setFormData(emptyForm);
    setDialogOpen(true);
  };

  const openEditDialog = (program: Program) => {
    setEditingProgram(program);
    setFormData({
      product_id: program.product_id,
      program_code: program.program_code,
      program_name: program.program_name,
      description: program.description || '',
      risk_tier: program.risk_tier || '',
      assessment_method: program.assessment_method || '',
      banking_mode: program.banking_mode || '',
      min_bureau_score: program.min_bureau_score?.toString() || '',
      ltv_cap_pct: program.ltv_cap_pct?.toString() || '',
      foir_cap_pct: program.foir_cap_pct?.toString() || '',
      gst_required_flag: program.gst_required_flag,
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.product_id || !formData.program_code || !formData.program_name) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const input: CreateProgramInput = {
        product_id: formData.product_id,
        program_code: formData.program_code,
        program_name: formData.program_name,
        description: formData.description || undefined,
        risk_tier: formData.risk_tier || undefined,
        assessment_method: formData.assessment_method || undefined,
        banking_mode: formData.banking_mode || undefined,
        min_bureau_score: formData.min_bureau_score ? parseInt(formData.min_bureau_score) : undefined,
        ltv_cap_pct: formData.ltv_cap_pct ? parseFloat(formData.ltv_cap_pct) : undefined,
        foir_cap_pct: formData.foir_cap_pct ? parseFloat(formData.foir_cap_pct) : undefined,
        gst_required_flag: formData.gst_required_flag,
      };

      if (editingProgram) {
        await updateProgram.mutateAsync({
          programId: editingProgram.program_id,
          updates: input,
        });
        toast.success('Program updated successfully');
      } else {
        await createProgram.mutateAsync(input);
        toast.success('Program created successfully');
      }
      
      setDialogOpen(false);
      setFormData(emptyForm);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save program');
    }
  };

  const handleDelete = async (program: Program) => {
    try {
      await deleteProgram.mutateAsync(program.program_id);
      toast.success('Program deleted successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete program');
    }
  };

  if (isLoading) {
    return (
      <AppLayout headerContent={<AdminHeader icon={Layers} title="Program Master" />}>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  const tableData = filteredPrograms.map(p => ({
    id: p.program_id,
    ...p,
  }));

  return (
    <AppLayout
      headerContent={<AdminHeader icon={Layers} title="Program Master" />}
      headerActions={
        <div className="flex items-center gap-2">
          <ExcelManager
            data={tableData}
            columns={excelColumns}
            fileName={`programs_${selectedProduct}`}
            onImport={handleImport}
          />
          <Button size="sm" onClick={openCreateDialog}>
            <Plus className="h-4 w-4 mr-2" />
            Add Program
          </Button>
        </div>
      }
    >
      <div className="mb-6">
        <div className="flex items-center gap-4">
          <Label className="shrink-0">Filter by Product:</Label>
          <Select value={selectedProduct} onValueChange={setSelectedProduct}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="All Products" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Products</SelectItem>
              {(products || []).map(p => (
                <SelectItem key={p.product_id} value={p.product_id}>
                  {p.product_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Badge variant="secondary">
            {filteredPrograms.length} programs
          </Badge>
        </div>
      </div>

      <DataTable
        data={tableData}
        columns={columns}
        idField="program_id"
        onEdit={openEditDialog}
        onDelete={handleDelete}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingProgram ? 'Edit Program' : 'Add Program'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="grid gap-2">
              <Label>Product *</Label>
              <Select 
                value={formData.product_id} 
                onValueChange={(v) => setFormData({ ...formData, product_id: v })}
                disabled={!!editingProgram}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {(products || []).map(p => (
                    <SelectItem key={p.product_id} value={p.product_id}>
                      {p.product_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Program Code *</Label>
                <Input
                  value={formData.program_code}
                  onChange={(e) => setFormData({ ...formData, program_code: e.target.value })}
                  placeholder="e.g., HL_SALARIED"
                  disabled={!!editingProgram}
                />
              </div>
              <div className="grid gap-2">
                <Label>Risk Tier</Label>
                <Input
                  value={formData.risk_tier}
                  onChange={(e) => setFormData({ ...formData, risk_tier: e.target.value })}
                  placeholder="e.g., Standard"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Program Name *</Label>
              <Input
                value={formData.program_name}
                onChange={(e) => setFormData({ ...formData, program_name: e.target.value })}
                placeholder="e.g., Home Loan - Salaried"
              />
            </div>
            <div className="grid gap-2">
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Program description..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Assessment Method</Label>
                <Input
                  value={formData.assessment_method}
                  onChange={(e) => setFormData({ ...formData, assessment_method: e.target.value })}
                  placeholder="e.g., Income Based"
                />
              </div>
              <div className="grid gap-2">
                <Label>Banking Mode</Label>
                <Input
                  value={formData.banking_mode}
                  onChange={(e) => setFormData({ ...formData, banking_mode: e.target.value })}
                  placeholder="e.g., Digital"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label>Min Bureau Score</Label>
                <Input
                  type="number"
                  value={formData.min_bureau_score}
                  onChange={(e) => setFormData({ ...formData, min_bureau_score: e.target.value })}
                  placeholder="650"
                />
              </div>
              <div className="grid gap-2">
                <Label>LTV Cap %</Label>
                <Input
                  type="number"
                  value={formData.ltv_cap_pct}
                  onChange={(e) => setFormData({ ...formData, ltv_cap_pct: e.target.value })}
                  placeholder="80"
                />
              </div>
              <div className="grid gap-2">
                <Label>FOIR Cap %</Label>
                <Input
                  type="number"
                  value={formData.foir_cap_pct}
                  onChange={(e) => setFormData({ ...formData, foir_cap_pct: e.target.value })}
                  placeholder="50"
                />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label>GST Required</Label>
              <Switch
                checked={formData.gst_required_flag}
                onCheckedChange={(v) => setFormData({ ...formData, gst_required_flag: v })}
              />
            </div>
            <Button 
              onClick={handleSubmit}
              disabled={createProgram.isPending || updateProgram.isPending}
            >
              {(createProgram.isPending || updateProgram.isPending) ? 'Saving...' : 'Save Program'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
