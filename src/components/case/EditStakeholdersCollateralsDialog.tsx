import { useState, useEffect } from 'react';
import { Plus, X, Shuffle, Users, Building2, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { 
  useAddStakeholders, 
  useAddCollaterals, 
  useUpdateStakeholder, 
  useUpdateCollateral,
  useDeleteStakeholder,
  useDeleteCollateral
} from '@/hooks/useCases';

type StakeholderRole = 'applicant' | 'co_applicant' | 'operational_contact' | 'others';
type CollateralType = 'immovable_property' | 'machinery' | 'equipment' | 'stock' | 'movable_property' | 'gold' | 'others';

interface Stakeholder {
  id: string;
  dbId?: string; // Database ID for existing records
  stakeholderId?: string;
  referenceName: string;
  role: StakeholderRole;
  referenceId?: string;
  isNew?: boolean;
  isDeleted?: boolean;
}

interface Collateral {
  id: string;
  dbId?: string; // Database ID for existing records
  collateralId?: string;
  referenceName: string;
  collateralType: CollateralType;
  referenceId?: string;
  isNew?: boolean;
  isDeleted?: boolean;
}

interface EditStakeholdersCollateralsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseId: string;
  existingStakeholders: Array<{
    id: string;
    referenceName: string;
    role: StakeholderRole;
    referenceId?: string;
    stakeholderId?: string;
  }>;
  existingCollaterals: Array<{
    id: string;
    referenceName: string;
    collateralType: CollateralType;
    referenceId?: string;
    collateralId?: string;
  }>;
  stakeholderConfig: {
    allowMultiple: boolean;
    maxCount?: number;
  };
  collateralConfig: {
    required: boolean;
    allowMultiple: boolean;
    maxCount?: number;
  };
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

export function EditStakeholdersCollateralsDialog({
  open,
  onOpenChange,
  caseId,
  existingStakeholders,
  existingCollaterals,
  stakeholderConfig,
  collateralConfig,
}: EditStakeholdersCollateralsDialogProps) {
  const [stakeholders, setStakeholders] = useState<Stakeholder[]>([]);
  const [collaterals, setCollaterals] = useState<Collateral[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('stakeholders');

  const addStakeholders = useAddStakeholders();
  const addCollaterals = useAddCollaterals();
  const updateStakeholder = useUpdateStakeholder();
  const updateCollateral = useUpdateCollateral();
  const deleteStakeholder = useDeleteStakeholder();
  const deleteCollateral = useDeleteCollateral();

  // Initialize from existing data when dialog opens
  useEffect(() => {
    if (open) {
      setStakeholders(
        existingStakeholders.map(s => ({
          id: crypto.randomUUID(),
          dbId: s.id,
          stakeholderId: s.stakeholderId || generateId('STK'),
          referenceName: s.referenceName,
          role: s.role,
          referenceId: s.referenceId,
          isNew: false,
          isDeleted: false,
        }))
      );
      setCollaterals(
        existingCollaterals.map(c => ({
          id: crypto.randomUUID(),
          dbId: c.id,
          collateralId: c.collateralId || generateId('COL'),
          referenceName: c.referenceName,
          collateralType: c.collateralType,
          referenceId: c.referenceId,
          isNew: false,
          isDeleted: false,
        }))
      );
    }
  }, [open, existingStakeholders, existingCollaterals]);

  const handleAddStakeholder = () => {
    const newId = generateId('STK');
    setStakeholders([
      ...stakeholders,
      {
        id: crypto.randomUUID(),
        stakeholderId: newId,
        referenceName: '',
        role: 'applicant',
        isNew: true,
        isDeleted: false,
      },
    ]);
  };

  const handleRemoveStakeholder = (id: string) => {
    const stakeholder = stakeholders.find(s => s.id === id);
    if (!stakeholder) return;

    const activeStakeholders = stakeholders.filter(s => !s.isDeleted);
    if (activeStakeholders.length <= 1) {
      toast.error('At least one stakeholder is required');
      return;
    }

    if (stakeholder.isNew) {
      // Just remove from list
      setStakeholders(stakeholders.filter(s => s.id !== id));
    } else {
      // Mark as deleted
      setStakeholders(stakeholders.map(s => (s.id === id ? { ...s, isDeleted: true } : s)));
    }
  };

  const handleStakeholderChange = (id: string, field: keyof Stakeholder, value: string) => {
    setStakeholders(stakeholders.map(s => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const handleGenerateStakeholderId = (id: string) => {
    handleStakeholderChange(id, 'stakeholderId', generateId('STK'));
  };

  const handleAddCollateral = () => {
    const newId = generateId('COL');
    setCollaterals([
      ...collaterals,
      {
        id: crypto.randomUUID(),
        collateralId: newId,
        referenceName: '',
        collateralType: 'immovable_property',
        isNew: true,
        isDeleted: false,
      },
    ]);
  };

  const handleRemoveCollateral = (id: string) => {
    const collateral = collaterals.find(c => c.id === id);
    if (!collateral) return;

    const activeCollaterals = collaterals.filter(c => !c.isDeleted);
    if (collateralConfig.required && activeCollaterals.length <= 1) {
      toast.error('At least one collateral is required for this product');
      return;
    }

    if (collateral.isNew) {
      setCollaterals(collaterals.filter(c => c.id !== id));
    } else {
      setCollaterals(collaterals.map(c => (c.id === id ? { ...c, isDeleted: true } : c)));
    }
  };

  const handleCollateralChange = (id: string, field: keyof Collateral, value: string) => {
    setCollaterals(collaterals.map(c => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const handleGenerateCollateralId = (id: string) => {
    handleCollateralChange(id, 'collateralId', generateId('COL'));
  };

  const handleSave = async () => {
    setIsSaving(true);

    try {
      // Process stakeholder changes
      const newStakeholders = stakeholders.filter(s => s.isNew && !s.isDeleted && s.referenceName.trim());
      const updatedStakeholders = stakeholders.filter(s => !s.isNew && !s.isDeleted);
      const deletedStakeholders = stakeholders.filter(s => s.isDeleted && s.dbId);

      // Process collateral changes
      const newCollaterals = collaterals.filter(c => c.isNew && !c.isDeleted && c.referenceName.trim());
      const updatedCollaterals = collaterals.filter(c => !c.isNew && !c.isDeleted);
      const deletedCollaterals = collaterals.filter(c => c.isDeleted && c.dbId);

      // Delete removed items first
      for (const s of deletedStakeholders) {
        if (s.dbId) {
          await deleteStakeholder.mutateAsync({ id: s.dbId, caseId });
        }
      }

      for (const c of deletedCollaterals) {
        if (c.dbId) {
          await deleteCollateral.mutateAsync({ id: c.dbId, caseId });
        }
      }

      // Update existing items
      for (const s of updatedStakeholders) {
        if (s.dbId) {
          await updateStakeholder.mutateAsync({
            id: s.dbId,
            caseId,
            stakeholderId: s.stakeholderId,
            referenceName: s.referenceName,
            role: s.role,
            referenceId: s.referenceId,
          });
        }
      }

      for (const c of updatedCollaterals) {
        if (c.dbId) {
          await updateCollateral.mutateAsync({
            id: c.dbId,
            caseId,
            collateralId: c.collateralId,
            referenceName: c.referenceName,
            collateralType: c.collateralType,
            referenceId: c.referenceId,
          });
        }
      }

      // Add new items
      if (newStakeholders.length > 0) {
        await addStakeholders.mutateAsync({
          caseId,
          stakeholders: newStakeholders.map(s => ({
            stakeholderId: s.stakeholderId,
            referenceName: s.referenceName,
            role: s.role,
            referenceId: s.referenceId,
          })),
        });
      }

      if (newCollaterals.length > 0) {
        await addCollaterals.mutateAsync({
          caseId,
          collaterals: newCollaterals.map(c => ({
            collateralId: c.collateralId,
            referenceName: c.referenceName,
            collateralType: c.collateralType,
            referenceId: c.referenceId,
          })),
        });
      }

      toast.success('Case updated successfully');
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to update case:', error);
      toast.error('Failed to save changes');
    } finally {
      setIsSaving(false);
    }
  };

  const activeStakeholders = stakeholders.filter(s => !s.isDeleted);
  const activeCollaterals = collaterals.filter(c => !c.isDeleted);

  const canAddMoreStakeholders =
    stakeholderConfig.allowMultiple &&
    (!stakeholderConfig.maxCount || activeStakeholders.length < stakeholderConfig.maxCount);

  const canAddMoreCollaterals =
    collateralConfig.allowMultiple &&
    (!collateralConfig.maxCount || activeCollaterals.length < collateralConfig.maxCount);

  const isValid =
    activeStakeholders.some(s => s.referenceName.trim() !== '') &&
    (!collateralConfig.required || activeCollaterals.some(c => c.referenceName.trim() !== ''));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Edit Stakeholders & Collaterals</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="stakeholders" className="gap-2">
              <Users className="h-4 w-4" />
              Stakeholders ({activeStakeholders.length})
            </TabsTrigger>
            <TabsTrigger value="collaterals" className="gap-2">
              <Building2 className="h-4 w-4" />
              Collaterals ({activeCollaterals.length})
            </TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[500px] mt-4">
            <TabsContent value="stakeholders" className="mt-0 space-y-4">
              <div className="flex justify-end">
                {canAddMoreStakeholders && (
                  <Button variant="outline" size="sm" onClick={handleAddStakeholder} className="gap-1">
                    <Plus className="h-4 w-4" />
                    Add Stakeholder
                  </Button>
                )}
              </div>

              {activeStakeholders.map((stakeholder, index) => (
                <Card key={stakeholder.id} className="bg-muted/30">
                  <CardContent className="pt-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">
                        Stakeholder {index + 1} {stakeholder.isNew && <span className="text-primary">(New)</span>}
                      </span>
                      {activeStakeholders.length > 1 && (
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
                            placeholder="Auto-generated"
                            value={stakeholder.stakeholderId || ''}
                            onChange={(e) => handleStakeholderChange(stakeholder.id, 'stakeholderId', e.target.value)}
                          />
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleGenerateStakeholderId(stakeholder.id)}
                            title="Generate new ID"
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
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="collaterals" className="mt-0 space-y-4">
              <div className="flex justify-end">
                {(canAddMoreCollaterals || activeCollaterals.length === 0) && (
                  <Button variant="outline" size="sm" onClick={handleAddCollateral} className="gap-1">
                    <Plus className="h-4 w-4" />
                    Add Collateral
                  </Button>
                )}
              </div>

              {collateralConfig.required && activeCollaterals.length === 0 && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    At least one collateral is required for this Product Program Decision.
                  </AlertDescription>
                </Alert>
              )}

              {activeCollaterals.length === 0 && !collateralConfig.required ? (
                <p className="text-sm text-muted-foreground text-center py-6">
                  No collaterals added. Click "Add Collateral" to add collateral information.
                </p>
              ) : (
                activeCollaterals.map((collateral, index) => (
                  <Card key={collateral.id} className="bg-muted/30">
                    <CardContent className="pt-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-muted-foreground">
                          Collateral {index + 1} {collateral.isNew && <span className="text-primary">(New)</span>}
                        </span>
                        {(!collateralConfig.required || activeCollaterals.length > 1) && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveCollateral(collateral.id)}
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
                              placeholder="Auto-generated"
                              value={collateral.collateralId || ''}
                              onChange={(e) => handleCollateralChange(collateral.id, 'collateralId', e.target.value)}
                            />
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleGenerateCollateralId(collateral.id)}
                              title="Generate new ID"
                            >
                              <Shuffle className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label>Reference ID</Label>
                          <Input
                            placeholder="e.g., Property ID"
                            value={collateral.referenceId || ''}
                            onChange={(e) => handleCollateralChange(collateral.id, 'referenceId', e.target.value)}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          </ScrollArea>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!isValid || isSaving}>
            {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
