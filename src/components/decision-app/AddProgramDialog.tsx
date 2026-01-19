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
import { useCreateProgram, Program } from '@/hooks/useProductMaster';
import { toast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const programSchema = z.object({
  program_name: z.string().trim().min(1, 'Program name is required').max(100, 'Name must be less than 100 characters'),
  program_code: z.string().trim().min(1, 'Program code is required').max(50, 'Code must be less than 50 characters'),
  assessment_method: z.string().optional(),
  decision_scope: z.string().optional(),
  banking_mode: z.string().optional(),
  risk_tier: z.string().optional(),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
});

interface AddProgramDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: string;
  productName: string;
  onProgramCreated: (program: Program) => void;
}

const assessmentMethods = [
  { value: 'HYBRID', label: 'Hybrid' },
  { value: 'BUREAU', label: 'Bureau Only' },
  { value: 'BANKING', label: 'Banking Only' },
  { value: 'GST', label: 'GST Based' },
  { value: 'PREAPPROVED', label: 'Pre-Approved' },
  { value: 'LTV_RULESET', label: 'LTV Ruleset' },
  { value: 'LOW_LTV_RULESET', label: 'Low LTV Ruleset' },
  { value: 'EXISTING_CUSTOMER_RULESET', label: 'Existing Customer Ruleset' },
  { value: 'EMPLOYMENT_INCOME', label: 'Employment Income' },
];

const bankingModes = [
  { value: 'ACCOUNT_AGGREGATOR', label: 'Account Aggregator' },
  { value: 'PDF_UPLOAD', label: 'PDF Upload' },
  { value: 'NET_BANKING', label: 'Net Banking' },
];

const riskTiers = [
  { value: 'A', label: 'Tier A (Low Risk)' },
  { value: 'B', label: 'Tier B (Medium Risk)' },
  { value: 'C', label: 'Tier C (High Risk)' },
];

export function AddProgramDialog({ 
  open, 
  onOpenChange, 
  productId, 
  productName,
  onProgramCreated 
}: AddProgramDialogProps) {
  const [formData, setFormData] = useState({
    program_name: '',
    program_code: '',
    assessment_method: '',
    decision_scope: 'IPA',
    banking_mode: '',
    risk_tier: '',
    description: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const createProgram = useCreateProgram();

  const handleSubmit = async () => {
    setErrors({});
    
    const result = programSchema.safeParse(formData);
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
      const program = await createProgram.mutateAsync({
        program_name: formData.program_name.trim(),
        program_code: formData.program_code.trim(),
        product_id: productId,
        assessment_method: formData.assessment_method || undefined,
        decision_scope: formData.decision_scope || undefined,
        banking_mode: formData.banking_mode || undefined,
        risk_tier: formData.risk_tier || undefined,
        description: formData.description.trim() || undefined,
      });

      toast({
        title: 'Program Created',
        description: `${program.program_name} has been added to the master list.`,
      });

      onProgramCreated(program);
      onOpenChange(false);
      resetForm();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create program. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const resetForm = () => {
    setFormData({
      program_name: '',
      program_code: '',
      assessment_method: '',
      decision_scope: 'IPA',
      banking_mode: '',
      risk_tier: '',
      description: '',
    });
    setErrors({});
  };

  const handleNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      program_name: name,
      program_code: name.toUpperCase().replace(/\s+/g, '_').replace(/[^A-Z0-9_]/g, ''),
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New Program</DialogTitle>
          <DialogDescription>
            Create a new program for <strong>{productName}</strong>. This will be available for all future PPD configurations.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="program_name">Program Name *</Label>
            <Input
              id="program_name"
              placeholder="e.g., Home Loan – Bureau + Banking (AA)"
              value={formData.program_name}
              onChange={(e) => handleNameChange(e.target.value)}
              className={errors.program_name ? 'border-destructive' : ''}
            />
            {errors.program_name && (
              <p className="text-xs text-destructive">{errors.program_name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="program_code">Program Code *</Label>
            <Input
              id="program_code"
              placeholder="e.g., HL_BUREAU_BANKING_AA"
              value={formData.program_code}
              onChange={(e) => setFormData(prev => ({ ...prev, program_code: e.target.value }))}
              className={`font-mono ${errors.program_code ? 'border-destructive' : ''}`}
            />
            {errors.program_code && (
              <p className="text-xs text-destructive">{errors.program_code}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Assessment Method</Label>
              <Select
                value={formData.assessment_method}
                onValueChange={(value) => setFormData(prev => ({ ...prev, assessment_method: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  {assessmentMethods.map((method) => (
                    <SelectItem key={method.value} value={method.value}>
                      {method.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Banking Mode</Label>
              <Select
                value={formData.banking_mode}
                onValueChange={(value) => setFormData(prev => ({ ...prev, banking_mode: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select mode" />
                </SelectTrigger>
                <SelectContent>
                  {bankingModes.map((mode) => (
                    <SelectItem key={mode.value} value={mode.value}>
                      {mode.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Risk Tier</Label>
            <Select
              value={formData.risk_tier}
              onValueChange={(value) => setFormData(prev => ({ ...prev, risk_tier: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select risk tier" />
              </SelectTrigger>
              <SelectContent>
                {riskTiers.map((tier) => (
                  <SelectItem key={tier.value} value={tier.value}>
                    {tier.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Brief description of the program"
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
          <Button onClick={handleSubmit} disabled={createProgram.isPending}>
            {createProgram.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add Program
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
