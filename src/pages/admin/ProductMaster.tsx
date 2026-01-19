import { useState } from 'react';
import { Plus, Loader2, Package } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/admin/DataTable';
import { ExcelManager } from '@/components/admin/ExcelManager';
import { useProducts, useCreateProduct, useUpdateProduct, useDeleteProduct, Product, CreateProductInput } from '@/hooks/useProductMaster';
import { useBulkImportProducts, ImportResult, ImportMode } from '@/hooks/useBulkImport';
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

interface ProductFormData {
  product_code: string;
  product_name: string;
  product_type: string;
  segment: string;
  secured_flag: boolean;
  collateral_type: string;
  min_amount: string;
  max_amount: string;
  description: string;
}

const emptyForm: ProductFormData = {
  product_code: '',
  product_name: '',
  product_type: '',
  segment: '',
  secured_flag: false,
  collateral_type: '',
  min_amount: '',
  max_amount: '',
  description: '',
};

export default function ProductMaster() {
  const { data: products, isLoading } = useProducts();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const bulkImport = useBulkImportProducts();
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(emptyForm);

  const columns = [
    { key: 'product_code' as const, label: 'Code' },
    { key: 'product_name' as const, label: 'Name' },
    { 
      key: 'product_type' as const, 
      label: 'Type',
      render: (value: string) => <Badge variant="outline">{value}</Badge>
    },
    { 
      key: 'segment' as const, 
      label: 'Segment',
      render: (value: string) => <Badge variant="secondary">{value}</Badge>
    },
    { 
      key: 'secured_flag' as const, 
      label: 'Secured',
      render: (value: boolean) => value ? 'Yes' : 'No'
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
    { key: 'product_id' as const, label: 'Product ID' },
    { key: 'product_code' as const, label: 'Product Code' },
    { key: 'product_name' as const, label: 'Product Name' },
    { key: 'product_type' as const, label: 'Product Type' },
    { key: 'segment' as const, label: 'Segment' },
    { key: 'description' as const, label: 'Description' },
    { key: 'secured_flag' as const, label: 'Secured' },
    { key: 'collateral_type' as const, label: 'Collateral Type' },
    { key: 'min_amount' as const, label: 'Min Amount' },
    { key: 'max_amount' as const, label: 'Max Amount' },
    { key: 'currency' as const, label: 'Currency' },
    { key: 'active_flag' as const, label: 'Active' },
  ];

  const handleImport = async (data: Record<string, unknown>[], mode: ImportMode): Promise<ImportResult> => {
    return await bulkImport.mutateAsync({ records: data, mode });
  };

  const openCreateDialog = () => {
    setEditingProduct(null);
    setFormData(emptyForm);
    setDialogOpen(true);
  };

  const openEditDialog = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      product_code: product.product_code,
      product_name: product.product_name,
      product_type: product.product_type,
      segment: product.segment,
      secured_flag: product.secured_flag,
      collateral_type: product.collateral_type || '',
      min_amount: product.min_amount?.toString() || '',
      max_amount: product.max_amount?.toString() || '',
      description: product.description || '',
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.product_code || !formData.product_name || !formData.product_type || !formData.segment) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const input: CreateProductInput = {
        product_code: formData.product_code,
        product_name: formData.product_name,
        product_type: formData.product_type,
        segment: formData.segment,
        secured_flag: formData.secured_flag,
        collateral_type: formData.collateral_type || undefined,
        min_amount: formData.min_amount ? parseFloat(formData.min_amount) : undefined,
        max_amount: formData.max_amount ? parseFloat(formData.max_amount) : undefined,
        description: formData.description || undefined,
      };

      if (editingProduct) {
        await updateProduct.mutateAsync({
          productId: editingProduct.product_id,
          updates: input,
        });
        toast.success('Product updated successfully');
      } else {
        await createProduct.mutateAsync(input);
        toast.success('Product created successfully');
      }
      
      setDialogOpen(false);
      setFormData(emptyForm);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save product');
    }
  };

  const handleDelete = async (product: Product) => {
    try {
      await deleteProduct.mutateAsync(product.product_id);
      toast.success('Product deleted successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete product');
    }
  };

  if (isLoading) {
    return (
      <AppLayout headerContent={<AdminHeader icon={Package} title="Product Master" />}>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  const tableData = (products || []).map(p => ({
    id: p.product_id,
    ...p,
  }));

  return (
    <AppLayout
      headerContent={<AdminHeader icon={Package} title="Product Master" />}
      headerActions={
        <div className="flex items-center gap-2">
          <ExcelManager
            data={tableData}
            columns={excelColumns}
            fileName="products"
            onImport={handleImport}
          />
          <Button size="sm" onClick={openCreateDialog}>
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </div>
      }
    >
      <DataTable
        data={tableData}
        columns={columns}
        idField="product_id"
        onEdit={openEditDialog}
        onDelete={handleDelete}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Edit Product' : 'Add Product'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Product Code *</Label>
                <Input
                  value={formData.product_code}
                  onChange={(e) => setFormData({ ...formData, product_code: e.target.value })}
                  placeholder="e.g., HL"
                  disabled={!!editingProduct}
                />
              </div>
              <div className="grid gap-2">
                <Label>Segment *</Label>
                <Input
                  value={formData.segment}
                  onChange={(e) => setFormData({ ...formData, segment: e.target.value })}
                  placeholder="e.g., Retail"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Product Name *</Label>
              <Input
                value={formData.product_name}
                onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                placeholder="e.g., Home Loan"
              />
            </div>
            <div className="grid gap-2">
              <Label>Product Type *</Label>
              <Input
                value={formData.product_type}
                onChange={(e) => setFormData({ ...formData, product_type: e.target.value })}
                placeholder="e.g., Term Loan"
              />
            </div>
            <div className="grid gap-2">
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Product description..."
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Secured Product</Label>
              <Switch
                checked={formData.secured_flag}
                onCheckedChange={(v) => setFormData({ ...formData, secured_flag: v })}
              />
            </div>
            {formData.secured_flag && (
              <div className="grid gap-2">
                <Label>Collateral Type</Label>
                <Input
                  value={formData.collateral_type}
                  onChange={(e) => setFormData({ ...formData, collateral_type: e.target.value })}
                  placeholder="e.g., Property"
                />
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Min Amount</Label>
                <Input
                  type="number"
                  value={formData.min_amount}
                  onChange={(e) => setFormData({ ...formData, min_amount: e.target.value })}
                  placeholder="100000"
                />
              </div>
              <div className="grid gap-2">
                <Label>Max Amount</Label>
                <Input
                  type="number"
                  value={formData.max_amount}
                  onChange={(e) => setFormData({ ...formData, max_amount: e.target.value })}
                  placeholder="10000000"
                />
              </div>
            </div>
            <Button 
              onClick={handleSubmit} 
              disabled={createProduct.isPending || updateProduct.isPending}
            >
              {(createProduct.isPending || updateProduct.isPending) ? 'Saving...' : 'Save Product'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
