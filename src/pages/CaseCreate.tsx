import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Plus, X, Loader2 } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useProductProgramDecisions } from '@/hooks/useProductProgramDecisions';
import { useCreateCase } from '@/hooks/useCases';
import { toast } from '@/hooks/use-toast';

interface CaseReference {
  id: string;
  value: string;
}

function generateCaseId(): string {
  const prefix = 'CASE';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export default function CaseCreate() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedPpdId = searchParams.get('ppd') || '';
  
  const [ppdId, setPpdId] = useState(preselectedPpdId);
  const [caseId, setCaseId] = useState('');
  const [referenceName, setReferenceName] = useState('');
  const [referenceIds, setReferenceIds] = useState<CaseReference[]>([]);

  const { data: ppds, isLoading: loadingPPDs } = useProductProgramDecisions();
  const createCase = useCreateCase();

  // Auto-generate Case ID on mount
  useEffect(() => {
    setCaseId(generateCaseId());
  }, []);

  // Filter to show only active PPDs
  const activePPDs = (ppds || []).filter(p => p.status === 'active');

  const handleAddReferenceId = () => {
    if (referenceIds.length < 3) {
      setReferenceIds([...referenceIds, { id: crypto.randomUUID(), value: '' }]);
    }
  };

  const handleRemoveReferenceId = (id: string) => {
    setReferenceIds(referenceIds.filter((ref) => ref.id !== id));
  };

  const handleReferenceIdChange = (id: string, value: string) => {
    setReferenceIds(referenceIds.map((ref) => (ref.id === id ? { ...ref, value } : ref)));
  };

  const handleSubmit = async () => {
    if (!caseId || !ppdId) return;

    try {
      const newCase = await createCase.mutateAsync({
        caseId,
        referenceName: referenceName || undefined,
        ppdId,
        referenceIds: referenceIds.map((r) => r.value),
      });

      toast({
        title: 'Case Created',
        description: `Case ${caseId} has been created successfully.`,
      });

      navigate(`/cases/${newCase.id}/stakeholders?ppdId=${ppdId}`);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create case. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const isValid = caseId.trim() !== '' && ppdId !== '';

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <Button
          variant="ghost"
          className="mb-6 gap-2 text-muted-foreground hover:text-foreground"
          onClick={() => navigate('/cases')}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Cases
        </Button>

        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">Create New Case</h1>
          <p className="text-muted-foreground">
            Select a product program decision and provide case details.
          </p>
        </div>

        <div className="bg-card rounded-xl border border-border p-6 space-y-6">
          {/* Product Program Decision Selection - FIRST */}
          <div className="space-y-2">
            <Label htmlFor="ppdId">Product Program Decision *</Label>
            <Select value={ppdId} onValueChange={setPpdId} disabled={loadingPPDs}>
              <SelectTrigger>
                <SelectValue placeholder={loadingPPDs ? 'Loading...' : 'Select a product program decision'} />
              </SelectTrigger>
              <SelectContent>
                {activePPDs.length === 0 ? (
                  <div className="p-2 text-sm text-muted-foreground text-center">
                    No active PPDs available
                  </div>
                ) : (
                  activePPDs.map((ppd) => (
                    <SelectItem key={ppd.id} value={ppd.id}>
                      <div className="flex flex-col">
                        <span>{ppd.name}</span>
                        {ppd.ppd_code && (
                          <span className="text-xs text-muted-foreground">{ppd.ppd_code}</span>
                        )}
                      </div>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Select the product program decision that will be used to evaluate this case.
            </p>
          </div>

          {/* Case ID - Auto-generated */}
          <div className="space-y-2">
            <Label htmlFor="caseId">Case ID *</Label>
            <Input
              id="caseId"
              placeholder="Auto-generated Case ID"
              value={caseId}
              onChange={(e) => setCaseId(e.target.value)}
              className="font-mono"
            />
            <p className="text-xs text-muted-foreground">
              System-generated unique identifier. You can modify if needed.
            </p>
          </div>

          {/* Reference Case Name */}
          <div className="space-y-2">
            <Label htmlFor="referenceName">Reference Case Name</Label>
            <Input
              id="referenceName"
              placeholder="e.g., John Doe - Home Loan"
              value={referenceName}
              onChange={(e) => setReferenceName(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Optional friendly name to identify this case.
            </p>
          </div>

          {/* Reference IDs */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Reference IDs (Optional, up to 3)</Label>
              {referenceIds.length < 3 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleAddReferenceId}
                  className="gap-1 text-primary"
                >
                  <Plus className="h-4 w-4" />
                  Add Reference
                </Button>
              )}
            </div>
            {referenceIds.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No reference IDs added. Click "Add Reference" to add up to 3 reference IDs.
              </p>
            ) : (
              <div className="space-y-2">
                {referenceIds.map((ref, index) => (
                  <div key={ref.id} className="flex gap-2">
                    <Input
                      placeholder={`Reference ID ${index + 1}`}
                      value={ref.value}
                      onChange={(e) => handleReferenceIdChange(ref.id, e.target.value)}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveReferenceId(ref.id)}
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button variant="outline" onClick={() => navigate('/cases')}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={!isValid || createCase.isPending}>
              {createCase.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Create & Continue
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
