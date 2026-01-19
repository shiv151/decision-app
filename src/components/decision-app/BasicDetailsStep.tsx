import { useState, useEffect, useMemo } from 'react';
import { ArrowRight, ArrowLeft, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DecisionType, StakeholderConfig, CollateralConfig } from '@/types/vdi';
import { useProducts, usePrograms, Product, Program } from '@/hooks/useProductMaster';
import { Skeleton } from '@/components/ui/skeleton';
import { AddProductDialog } from './AddProductDialog';
import { AddProgramDialog } from './AddProgramDialog';

interface BasicDetailsData {
  name: string;
  description: string;
  decisionType: DecisionType;
  stakeholderConfig: StakeholderConfig;
  collateralConfig: CollateralConfig;
  productId: string | null;
  programId: string | null;
  customProductName: string | null;
  customProgramName: string | null;
  ppdCode: string;
}

interface BasicDetailsStepProps {
  onNext: (data: BasicDetailsData) => void;
  onBack: () => void;
  initialData?: BasicDetailsData;
  isEditMode?: boolean;
}

const decisionTypes = [
  { value: 'ftr', label: 'FTR / Gatekeeping', description: 'Quick eligibility screening' },
  { value: 'ipa', label: 'In-Principle Approval', description: 'Preliminary credit decision' },
  { value: 'approval', label: 'Approval / Rejection', description: 'Final credit decision' },
  { value: 'other', label: 'Other', description: 'Custom decision type' },
];

const ADD_NEW_VALUE = '__add_new__';

function generatePPDCode(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `PPD-${timestamp}-${random}`;
}

function generateSuggestedName(
  productName: string | null,
  programName: string | null,
  decisionType: DecisionType
): string {
  const parts: string[] = [];
  
  if (productName) {
    parts.push(productName);
  }
  
  if (programName) {
    parts.push(programName);
  }
  
  const typeLabel = decisionTypes.find(t => t.value === decisionType)?.label || decisionType.toUpperCase();
  parts.push(typeLabel);
  
  return parts.join(' – ');
}

export function BasicDetailsStep({ onNext, onBack, initialData, isEditMode }: BasicDetailsStepProps) {
  // Product & Program selection - initialize from initialData if available
  const [selectedProductId, setSelectedProductId] = useState<string>(initialData?.productId || '');
  const [selectedProgramId, setSelectedProgramId] = useState<string>(initialData?.programId || '');
  
  // Dialog states
  const [showAddProductDialog, setShowAddProductDialog] = useState(false);
  const [showAddProgramDialog, setShowAddProgramDialog] = useState(false);
  
  // Core fields - initialize from initialData if available
  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [decisionType, setDecisionType] = useState<DecisionType>(initialData?.decisionType || 'ipa');
  const [ppdCode, setPpdCode] = useState(initialData?.ppdCode || '');
  
  // Config - initialize from initialData if available
  const [allowMultipleStakeholders, setAllowMultipleStakeholders] = useState(
    initialData?.stakeholderConfig?.allowMultiple ?? true
  );
  const [allowMultipleCollaterals, setAllowMultipleCollaterals] = useState(
    initialData?.collateralConfig?.allowMultiple ?? false
  );

  // Track if values have been initialized from initialData
  const [hasInitialized, setHasInitialized] = useState(!!initialData);

  // Data fetching
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: programs, isLoading: programsLoading } = usePrograms(
    selectedProductId && selectedProductId !== ADD_NEW_VALUE ? selectedProductId : null
  );

  // Update state when initialData changes (for edit mode)
  useEffect(() => {
    if (initialData && !hasInitialized) {
      setSelectedProductId(initialData.productId || '');
      setSelectedProgramId(initialData.programId || '');
      setName(initialData.name || '');
      setDescription(initialData.description || '');
      setDecisionType(initialData.decisionType || 'ipa');
      setPpdCode(initialData.ppdCode || '');
      setAllowMultipleStakeholders(initialData.stakeholderConfig?.allowMultiple ?? true);
      setAllowMultipleCollaterals(initialData.collateralConfig?.allowMultiple ?? false);
      setHasInitialized(true);
    }
  }, [initialData, hasInitialized]);

  // Generate PPD code on mount only if not in edit mode and no initial data
  useEffect(() => {
    if (!ppdCode && !isEditMode) {
      setPpdCode(generatePPDCode());
    }
  }, []);

  // Reset program when product changes - but only for user-initiated changes
  const [prevProductId, setPrevProductId] = useState(selectedProductId);
  useEffect(() => {
    if (selectedProductId !== prevProductId && hasInitialized) {
      // Only reset program if user changed the product after initialization
      if (prevProductId !== '' && prevProductId !== initialData?.productId) {
        setSelectedProgramId('');
      }
      setPrevProductId(selectedProductId);
    }
  }, [selectedProductId, prevProductId, hasInitialized, initialData?.productId]);

  // Auto-suggest name based on selections (only for new PPD, not edit)
  const selectedProduct = useMemo(() => 
    products?.find(p => p.product_id === selectedProductId), 
    [products, selectedProductId]
  );
  
  const selectedProgram = useMemo(() => 
    programs?.find(p => p.program_id === selectedProgramId), 
    [programs, selectedProgramId]
  );

  useEffect(() => {
    // Only auto-generate name for new PPDs, not when editing
    if (!isEditMode) {
      const productName = selectedProduct?.product_name || null;
      const programName = selectedProgram?.program_name || null;
      
      if (productName || programName) {
        const suggested = generateSuggestedName(productName, programName, decisionType);
        setName(suggested);
      }
    }
  }, [selectedProduct, selectedProgram, decisionType, isEditMode]);

  // Handle product selection
  const handleProductChange = (value: string) => {
    if (value === ADD_NEW_VALUE) {
      setShowAddProductDialog(true);
    } else {
      setSelectedProductId(value);
    }
  };

  // Handle program selection
  const handleProgramChange = (value: string) => {
    if (value === ADD_NEW_VALUE) {
      setShowAddProgramDialog(true);
    } else {
      setSelectedProgramId(value);
    }
  };

  // Handle new product created
  const handleProductCreated = (product: Product) => {
    setSelectedProductId(product.product_id);
  };

  // Handle new program created
  const handleProgramCreated = (program: Program) => {
    setSelectedProgramId(program.program_id);
  };

  // Validation
  const isProductSelected = !!selectedProductId && selectedProductId !== ADD_NEW_VALUE;
  const isProgramSelected = !!selectedProgramId && selectedProgramId !== ADD_NEW_VALUE;
  const isValid = isProductSelected && isProgramSelected && name.trim() && ppdCode.trim();

  const handleSubmit = () => {
    const isSecured = selectedProduct?.secured_flag ?? false;
    onNext({
      name,
      description,
      decisionType,
      stakeholderConfig: { allowMultiple: allowMultipleStakeholders },
      collateralConfig: { required: isSecured, allowMultiple: allowMultipleCollaterals },
      productId: selectedProductId,
      programId: selectedProgramId,
      customProductName: null,
      customProgramName: null,
      ppdCode,
    });
  };

  return (
    <div className="max-w-2xl animate-fade-in">
      <div className="mb-8">
        <h2 className="font-display text-2xl font-semibold text-foreground mb-2">
          {isEditMode ? 'Edit Product Program Decision' : 'Define Your Product Program Decision'}
        </h2>
        <p className="text-muted-foreground">
          Select a product and program from the master list, or add a new one.
        </p>
      </div>

      <div className="space-y-6">
        {/* Product Selection */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Product *</Label>
          {productsLoading ? (
            <Skeleton className="h-12 w-full" />
          ) : (
            <Select value={selectedProductId} onValueChange={handleProductChange}>
              <SelectTrigger className="h-12">
                <SelectValue placeholder="Select a product..." />
              </SelectTrigger>
              <SelectContent>
                {products?.map((product) => (
                  <SelectItem key={product.product_id} value={product.product_id}>
                    <div className="flex flex-col">
                      <span>{product.product_name}</span>
                      <span className="text-xs text-muted-foreground">{product.product_code}</span>
                    </div>
                  </SelectItem>
                ))}
                <SelectItem value={ADD_NEW_VALUE}>
                  <span className="text-primary font-medium flex items-center gap-1">
                    <Plus className="h-4 w-4" />
                    Add New Product
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Program Selection */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Program *</Label>
          {isProductSelected && programsLoading ? (
            <Skeleton className="h-12 w-full" />
          ) : (
            <Select 
              value={selectedProgramId} 
              onValueChange={handleProgramChange}
              disabled={!isProductSelected}
            >
              <SelectTrigger className="h-12">
                <SelectValue placeholder={isProductSelected ? "Select a program..." : "Select a product first"} />
              </SelectTrigger>
              <SelectContent>
                {programs?.map((program) => (
                  <SelectItem key={program.program_id} value={program.program_id}>
                    <div className="flex flex-col">
                      <span>{program.program_name}</span>
                      <span className="text-xs text-muted-foreground">
                        {program.assessment_method} • {program.banking_mode || 'N/A'}
                      </span>
                    </div>
                  </SelectItem>
                ))}
                <SelectItem value={ADD_NEW_VALUE}>
                  <span className="text-primary font-medium flex items-center gap-1">
                    <Plus className="h-4 w-4" />
                    Add New Program
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Decision Type */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Decision Type *</Label>
          <RadioGroup
            value={decisionType}
            onValueChange={(value) => setDecisionType(value as DecisionType)}
            className="grid gap-3"
          >
            {decisionTypes.map((type) => (
              <div key={type.value} className="relative">
                <RadioGroupItem
                  value={type.value}
                  id={type.value}
                  className="peer sr-only"
                />
                <Label
                  htmlFor={type.value}
                  className="flex items-center gap-4 p-4 rounded-lg border border-border bg-card cursor-pointer transition-all peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 hover:border-primary/50"
                >
                  <div className="h-4 w-4 rounded-full border-2 border-muted-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary flex items-center justify-center">
                    {decisionType === type.value && (
                      <div className="h-2 w-2 rounded-full bg-primary-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{type.label}</p>
                    <p className="text-sm text-muted-foreground">{type.description}</p>
                  </div>
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        {/* PPD Code & Name */}
        <div className="space-y-4 pt-4 border-t border-border">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ppdCode" className="text-sm font-medium">
                PPD Code *
              </Label>
              <Input
                id="ppdCode"
                value={ppdCode}
                onChange={(e) => setPpdCode(e.target.value)}
                className="h-12 font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">
                PPD Name *
              </Label>
              <Input
                id="name"
                placeholder="Auto-generated from selections"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-12"
              />
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="description" className="text-sm font-medium">
            Description
          </Label>
          <Textarea
            id="description"
            placeholder="Optional description for this PPD configuration"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[80px] resize-none"
          />
        </div>

        {/* Stakeholder Configuration */}
        <div className="space-y-4 pt-4 border-t border-border">
          <Label className="text-sm font-medium">Stakeholder Configuration</Label>
          <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-card">
            <div>
              <p className="font-medium text-foreground">Allow Multiple Stakeholders</p>
              <p className="text-sm text-muted-foreground">Enable adding co-applicants and other stakeholders</p>
            </div>
            <Switch
              checked={allowMultipleStakeholders}
              onCheckedChange={setAllowMultipleStakeholders}
            />
          </div>
        </div>

        {/* Collateral Configuration - only show if product is secured */}
        {selectedProduct?.secured_flag && (
          <div className="space-y-4">
            <Label className="text-sm font-medium">Collateral Configuration</Label>
            <div className="p-4 rounded-lg border border-border bg-muted/30 mb-3">
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">Collateral Required:</span> Yes (based on selected secured product)
              </p>
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-card">
              <div>
                <p className="font-medium text-foreground">Allow Multiple Collaterals</p>
                <p className="text-sm text-muted-foreground">Enable adding more than one collateral</p>
              </div>
              <Switch
                checked={allowMultipleCollaterals}
                onCheckedChange={setAllowMultipleCollaterals}
              />
            </div>
          </div>
        )}
      </div>

      {/* CTA */}
      <div className="mt-8 pt-6 border-t border-border flex justify-between">
        <Button variant="ghost" size="lg" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
          Back
        </Button>
        <Button
          variant="hero"
          size="lg"
          onClick={handleSubmit}
          disabled={!isValid}
        >
          Proceed to Policy Selection
          <ArrowRight className="h-5 w-5" />
        </Button>
      </div>

      {/* Dialogs */}
      <AddProductDialog
        open={showAddProductDialog}
        onOpenChange={setShowAddProductDialog}
        onProductCreated={handleProductCreated}
      />

      {isProductSelected && selectedProduct && (
        <AddProgramDialog
          open={showAddProgramDialog}
          onOpenChange={setShowAddProgramDialog}
          productId={selectedProductId}
          productName={selectedProduct.product_name}
          onProgramCreated={handleProgramCreated}
        />
      )}
    </div>
  );
}
