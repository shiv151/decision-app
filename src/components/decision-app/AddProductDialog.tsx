import { useState } from 'react';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useCreateProduct, Product } from '@/hooks/useProductMaster';
import { toast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const productSchema = z.object({
  product_name: z.string().trim().min(1, 'Product name is required').max(100, 'Name must be less than 100 characters'),
  product_code: z.string().trim().min(1, 'Product code is required').max(50, 'Code must be less than 50 characters'),
  product_type: z.string().min(1, 'Product type is required'),
  segment: z.string().min(1, 'Segment is required'),
  secured_flag: z.boolean(),
  collateral_type: z.string().optional(),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
});

interface AddProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProductCreated: (product: Product) => void;
}

const productTypes = [
  { value: 'RETAIL_SECURED', label: 'Retail Secured' },
  { value: 'RETAIL_UNSECURED', label: 'Retail Unsecured' },
  { value: 'SME_SECURED', label: 'SME Secured' },
  { value: 'SME_UNSECURED', label: 'SME Unsecured' },
  { value: 'CORPORATE', label: 'Corporate' },
];

const segments = [
  { value: 'INDIVIDUAL', label: 'Individual' },
  { value: 'SME', label: 'SME' },
  { value: 'CORPORATE', label: 'Corporate' },
];

const collateralTypes = [
  { value: 'RESIDENTIAL_PROPERTY', label: 'Residential Property' },
  { value: 'COMMERCIAL_PROPERTY', label: 'Commercial Property' },
  { value: 'RESIDENTIAL_OR_COMMERCIAL_PROPERTY', label: 'Residential or Commercial Property' },
  { value: 'VEHICLE', label: 'Vehicle' },
  { value: 'GOLD', label: 'Gold' },
  { value: 'FIXED_DEPOSIT', label: 'Fixed Deposit' },
  { value: 'OTHER', label: 'Other' },
];

export function AddProductDialog({ open, onOpenChange, onProductCreated }: AddProductDialogProps) {
  const [formData, setFormData] = useState({
    product_name: '',
    product_code: '',
    product_type: '',
    segment: '',
    secured_flag: false,
    collateral_type: '',
    description: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const createProduct = useCreateProduct();

  const handleSubmit = async () => {
    setErrors({});
    
    const result = productSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    try {
      const product = await createProduct.mutateAsync({
        product_name: formData.product_name.trim(),
        product_code: formData.product_code.trim(),
        product_type: formData.product_type,
        segment: formData.segment,
        secured_flag: formData.secured_flag,
        collateral_type: formData.secured_flag ? formData.collateral_type : undefined,
        description: formData.description.trim() || undefined,
      });

      toast({
        title: 'Product Created',
        description: `${product.product_name} has been added to the master list.`,
      });

      onProductCreated(product);
      onOpenChange(false);
      resetForm();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create product. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const resetForm = () => {
    setFormData({
      product_name: '',
      product_code: '',
      product_type: '',
      segment: '',
      secured_flag: false,
      collateral_type: '',
      description: '',
    });
    setErrors({});
  };

  const handleNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      product_name: name,
      product_code: name.toUpperCase().replace(/\s+/g, '_').replace(/[^A-Z0-9_]/g, ''),
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New Product</DialogTitle>
          <DialogDescription>
            Create a new product in the master list. This will be available for all future PPD configurations.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="product_name">Product Name *</Label>
            <Input
              id="product_name"
              placeholder="e.g., Home Loan"
              value={formData.product_name}
              onChange={(e) => handleNameChange(e.target.value)}
              className={errors.product_name ? 'border-destructive' : ''}
            />
            {errors.product_name && (
              <p className="text-xs text-destructive">{errors.product_name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="product_code">Product Code *</Label>
            <Input
              id="product_code"
              placeholder="e.g., HOME_LOAN"
              value={formData.product_code}
              onChange={(e) => setFormData(prev => ({ ...prev, product_code: e.target.value }))}
              className={`font-mono ${errors.product_code ? 'border-destructive' : ''}`}
            />
            {errors.product_code && (
              <p className="text-xs text-destructive">{errors.product_code}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Product Type *</Label>
              <Select
                value={formData.product_type}
                onValueChange={(value) => setFormData(prev => ({ ...prev, product_type: value }))}
              >
                <SelectTrigger className={errors.product_type ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {productTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.product_type && (
                <p className="text-xs text-destructive">{errors.product_type}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Segment *</Label>
              <Select
                value={formData.segment}
                onValueChange={(value) => setFormData(prev => ({ ...prev, segment: value }))}
              >
                <SelectTrigger className={errors.segment ? 'border-destructive' : ''}>
                  <SelectValue placeholder="Select segment" />
                </SelectTrigger>
                <SelectContent>
                  {segments.map((seg) => (
                    <SelectItem key={seg.value} value={seg.value}>
                      {seg.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.segment && (
                <p className="text-xs text-destructive">{errors.segment}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-card">
            <div>
              <p className="font-medium text-foreground">Secured Product</p>
              <p className="text-sm text-muted-foreground">Requires collateral</p>
            </div>
            <Switch
              checked={formData.secured_flag}
              onCheckedChange={(checked) => setFormData(prev => ({ 
                ...prev, 
                secured_flag: checked,
                collateral_type: checked ? prev.collateral_type : '',
              }))}
            />
          </div>

          {formData.secured_flag && (
            <div className="space-y-2">
              <Label>Collateral Type</Label>
              <Select
                value={formData.collateral_type}
                onValueChange={(value) => setFormData(prev => ({ ...prev, collateral_type: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select collateral type" />
                </SelectTrigger>
                <SelectContent>
                  {collateralTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Brief description of the product"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="resize-none"
              rows={2}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={createProduct.isPending}>
            {createProduct.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add Product
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
