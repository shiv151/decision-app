import { useState, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Plus, X, Shuffle, Users, Building2, AlertCircle, Loader2 } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useProductProgramDecision } from '@/hooks/useProductProgramDecisions';
import { useAddStakeholders, useAddCollaterals, useUpdateCaseStatus } from '@/hooks/useCases';
import { toast } from '@/hooks/use-toast';

type StakeholderRole = 'applicant' | 'co_applicant' | 'operational_contact' | 'others';
type CollateralType = 'immovable_property' | 'machinery' | 'equipment' | 'stock' | 'movable_property' | 'gold' | 'others';

interface Stakeholder {
  id: string;
  referenceName: string;
  role: StakeholderRole;
  referenceId?: string;
}

interface Collateral {
  id: string;
  referenceName: string;
  collateralType: CollateralType;
  referenceId?: string;
}

function generateId(prefix: string): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

const stakeholderRoles: { value: StakeholderRole; label: string }[] = [
  { value: 'applicant', label: 'Applicant' },
  { value: 'co_applicant', label: 'Co-Applicant' },
  { value: 'operational_contact', label: 'Operational Contact' },
  { value: 'others', label: 'Others' },
];

const collateralTypes: { value: CollateralType; label: string }[] = [
  { value: 'immovable_property', label: 'Immovable Property' },
  { value: 'machinery', label: 'Machinery' },
  { value: 'equipment', label: 'Equipment' },
  { value: 'stock', label: 'Stock' },
  { value: 'movable_property', label: 'Movable Property' },
  { value: 'gold', label: 'Gold' },
  { value: 'others', label: 'Others' },
];

export default function CaseStakeholders() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const ppdId = searchParams.get('ppdId');
  
  // Get product program decision config
  const { data: ppd, isLoading: loadingPPD } = useProductProgramDecision(ppdId);
  
  const stakeholderConfig = useMemo(() => ({
    allowMultiple: ppd?.allow_multiple_stakeholders ?? true,
    maxCount: ppd?.max_stakeholders ?? undefined,
  }), [ppd]);
  
  const collateralConfig = useMemo(() => ({
    required: ppd?.collateral_required ?? false,
    allowMultiple: ppd?.allow_multiple_collaterals ?? false,
    maxCount: ppd?.max_collaterals ?? undefined,
  }), [ppd]);
  
  const [stakeholders, setStakeholders] = useState<Stakeholder[]>([
    { id: crypto.randomUUID(), referenceName: '', role: 'applicant' }
  ]);
  const [collaterals, setCollaterals] = useState<Collateral[]>([]);

  // Initialize collaterals when PPD loads
  useMemo(() => {
    if (ppd?.collateral_required && collaterals.length === 0) {
      setCollaterals([{ id: crypto.randomUUID(), referenceName: '', collateralType: 'immovable_property' }]);
    }
  }, [ppd?.collateral_required]);

  const addStakeholders = useAddStakeholders();
  const addCollaterals = useAddCollaterals();
  const updateCaseStatus = useUpdateCaseStatus();

  const handleAddStakeholder = () => {
    setStakeholders([...stakeholders, { 
      id: crypto.randomUUID(), 
      referenceName: '', 
      role: 'applicant' 
    }]);
  };

  const handleRemoveStakeholder = (stakeholderId: string) => {
    if (stakeholders.length > 1) {
      setStakeholders(stakeholders.filter(s => s.id !== stakeholderId));
    }
  };

  const handleStakeholderChange = (stakeholderId: string, field: keyof Stakeholder, value: string) => {
    setStakeholders(stakeholders.map(s => 
      s.id === stakeholderId ? { ...s, [field]: value } : s
    ));
  };

  const handleGenerateStakeholderId = (stakeholderId: string) => {
    handleStakeholderChange(stakeholderId, 'id', generateId('STK'));
  };

  const handleAddCollateral = () => {
    setCollaterals([...collaterals, { 
      id: crypto.randomUUID(), 
      referenceName: '', 
      collateralType: 'immovable_property' 
    }]);
  };

  const handleRemoveCollateral = (collateralId: string) => {
    if (collateralConfig.required && collaterals.length <= 1) return;
    setCollaterals(collaterals.filter(c => c.id !== collateralId));
  };

  const handleCollateralChange = (collateralId: string, field: keyof Collateral, value: string) => {
    setCollaterals(collaterals.map(c => 
      c.id === collateralId ? { ...c, [field]: value } : c
    ));
  };

  const handleGenerateCollateralId = (collateralId: string) => {
    handleCollateralChange(collateralId, 'id', generateId('COL'));
  };

  const handleSubmit = async () => {
    if (!id) return;

    const validStakeholders = stakeholders.filter(s => s.referenceName.trim());
    if (validStakeholders.length === 0) return;
    
    if (collateralConfig.required) {
      const validCollaterals = collaterals.filter(c => c.referenceName.trim());
      if (validCollaterals.length === 0) return;
    }

    try {
      // Add stakeholders
      await addStakeholders.mutateAsync({
        caseId: id,
        stakeholders: validStakeholders.map(s => ({
          stakeholderId: s.id.startsWith('STK-') ? s.id : undefined,
          referenceName: s.referenceName,
          role: s.role,
          referenceId: s.referenceId,
        })),
      });

      // Add collaterals if any
      const validCollaterals = collaterals.filter(c => c.referenceName.trim());
      if (validCollaterals.length > 0) {
        await addCollaterals.mutateAsync({
          caseId: id,
          collaterals: validCollaterals.map(c => ({
            collateralId: c.id.startsWith('COL-') ? c.id : undefined,
            referenceName: c.referenceName,
            collateralType: c.collateralType,
            referenceId: c.referenceId,
          })),
        });
      }

      // Update case status to in_progress
      await updateCaseStatus.mutateAsync({ id, status: 'in_progress' });

      toast({
        title: 'Stakeholders Added',
        description: 'Stakeholders and collaterals have been saved.',
      });

      navigate(`/cases/${id}/details`);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save stakeholders. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const isValid = stakeholders.some(s => s.referenceName.trim() !== '') && 
    (!collateralConfig.required || collaterals.some(c => c.referenceName.trim() !== ''));
  
  const canAddMoreStakeholders = stakeholderConfig.allowMultiple && 
    (!stakeholderConfig.maxCount || stakeholders.length < stakeholderConfig.maxCount);
  
  const canAddMoreCollaterals = collateralConfig.allowMultiple && 
    (!collateralConfig.maxCount || collaterals.length < collateralConfig.maxCount);

  const isSubmitting = addStakeholders.isPending || addCollaterals.isPending || updateCaseStatus.isPending;

  if (loadingPPD) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          className="mb-6 gap-2 text-muted-foreground hover:text-foreground"
          onClick={() => navigate('/cases/create')}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Case Details
        </Button>

        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">
            Stakeholders & Collaterals
          </h1>
          <p className="text-muted-foreground">
            Add stakeholders involved in this case{collateralConfig.required ? ' and collateral information' : ' and optionally add collateral information'}.
          </p>
        </div>

        <div className="space-y-6">
          {/* Stakeholders Section */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <CardTitle>Stakeholders *</CardTitle>
                {!stakeholderConfig.allowMultiple && (
                  <span className="text-xs text-muted-foreground">(Single stakeholder only)</span>
                )}
              </div>
              {canAddMoreStakeholders && (
                <Button variant="outline" size="sm" onClick={handleAddStakeholder} className="gap-1">
                  <Plus className="h-4 w-4" />
                  Add Stakeholder
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {stakeholders.map((stakeholder, index) => (
                <div key={stakeholder.id} className="p-4 border border-border rounded-lg space-y-4 bg-muted/30">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-muted-foreground">
                      Stakeholder {index + 1}
                    </span>
                    {stakeholders.length > 1 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveStakeholder(stakeholder.id)}
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Reference Name *</Label>
                      <Input
                        placeholder="e.g., Rajesh Kumar"
                        value={stakeholder.referenceName}
                        onChange={(e) => handleStakeholderChange(stakeholder.id, 'referenceName', e.target.value)}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Role *</Label>
                      <Select 
                        value={stakeholder.role} 
                        onValueChange={(value) => handleStakeholderChange(stakeholder.id, 'role', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {stakeholderRoles.map(role => (
                            <SelectItem key={role.value} value={role.value}>
                              {role.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Stakeholder ID</Label>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter or generate ID"
                          value={stakeholder.id.startsWith('STK-') ? stakeholder.id : ''}
                          onChange={(e) => handleStakeholderChange(stakeholder.id, 'id', e.target.value)}
                        />
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => handleGenerateStakeholderId(stakeholder.id)}
                        >
                          <Shuffle className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Reference ID</Label>
                      <Input
                        placeholder="e.g., PAN, Aadhaar"
                        value={stakeholder.referenceId || ''}
                        onChange={(e) => handleStakeholderChange(stakeholder.id, 'referenceId', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Collaterals Section */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                <CardTitle>Collaterals {collateralConfig.required ? '*' : '(Optional)'}</CardTitle>
                {!collateralConfig.allowMultiple && collateralConfig.required && (
                  <span className="text-xs text-muted-foreground">(Single collateral only)</span>
                )}
              </div>
              {(collateralConfig.required ? canAddMoreCollaterals : (collaterals.length === 0 || canAddMoreCollaterals)) && (
                <Button variant="outline" size="sm" onClick={handleAddCollateral} className="gap-1">
                  <Plus className="h-4 w-4" />
                  Add Collateral
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {collateralConfig.required && collaterals.length === 0 && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    At least one collateral is required for this Product Program Decision.
                  </AlertDescription>
                </Alert>
              )}
              {!collateralConfig.required && collaterals.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">
                  No collaterals added. Click "Add Collateral" to add collateral information.
                </p>
              ) : (
                collaterals.map((collateral, index) => (
                  <div key={collateral.id} className="p-4 border border-border rounded-lg space-y-4 bg-muted/30">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">
                        Collateral {index + 1}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveCollateral(collateral.id)}
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Reference Name *</Label>
                        <Input
                          placeholder="e.g., Factory Building"
                          value={collateral.referenceName}
                          onChange={(e) => handleCollateralChange(collateral.id, 'referenceName', e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Collateral Type *</Label>
                        <Select 
                          value={collateral.collateralType} 
                          onValueChange={(value) => handleCollateralChange(collateral.id, 'collateralType', value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {collateralTypes.map(type => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Collateral ID</Label>
                        <div className="flex gap-2">
                          <Input
                            placeholder="Enter or generate ID"
                            value={collateral.id.startsWith('COL-') ? collateral.id : ''}
                            onChange={(e) => handleCollateralChange(collateral.id, 'id', e.target.value)}
                          />
                          <Button 
                            variant="outline" 
                            size="icon"
                            onClick={() => handleGenerateCollateralId(collateral.id)}
                          >
                            <Shuffle className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Reference ID</Label>
                        <Input
                          placeholder="e.g., Property ID, Serial No."
                          value={collateral.referenceId || ''}
                          onChange={(e) => handleCollateralChange(collateral.id, 'referenceId', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => navigate('/cases')}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={!isValid || isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Continue to Data Input
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
