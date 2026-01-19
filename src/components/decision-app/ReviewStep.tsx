import { ArrowLeft, Check, Clock, FileStack, Database, Shield, Zap, Play, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DecisionType, Policy, StakeholderConfig, CollateralConfig } from '@/types/vdi';
import { useDataSources } from '@/hooks/useDataSources';
import { useMemo } from 'react';

interface ReviewStepProps {
  appData: {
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
  };
  policies: Policy[];
  dataSourceIds: string[];
  onBack: () => void;
  onSave: () => void;
  onCreateTestCase: () => void;
}

const decisionTypeLabels: Record<DecisionType, string> = {
  ftr: 'FTR / Gatekeeping',
  ipa: 'In-Principle Approval',
  approval: 'Approval / Rejection',
  other: 'Other',
};

export function ReviewStep({ appData, policies, dataSourceIds, onBack, onSave, onCreateTestCase }: ReviewStepProps) {
  const { data: allDataSources, isLoading } = useDataSources();
  
  const dataSources = useMemo(() => {
    if (!allDataSources) return [];
    return allDataSources.filter(ds => dataSourceIds.includes(ds.source_id));
  }, [allDataSources, dataSourceIds]);
  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h2 className="font-display text-2xl font-semibold text-foreground mb-2">
          Review & Save
        </h2>
        <p className="text-muted-foreground">
          Review your Product Program Decision configuration before saving.
        </p>
      </div>

      {/* Summary Card */}
      <div className="rounded-xl border border-border bg-card overflow-hidden mb-6">
        <div className="p-6 border-b border-border bg-gradient-to-r from-primary/5 to-accent/5">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-1">
                {appData.name || 'Untitled Product Program Decision'}
              </h3>
              <p className="text-sm text-muted-foreground max-w-xl">
                {appData.description || 'No description provided'}
              </p>
            </div>
            <Badge variant="accent" className="text-sm">
              {decisionTypeLabels[appData.decisionType]}
            </Badge>
          </div>
        </div>

        <div className="p-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Policies */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Shield className="h-4 w-4" />
              <span className="text-sm">Policies</span>
            </div>
            <p className="text-2xl font-display font-semibold text-foreground">
              {policies.length}
            </p>
            <p className="text-xs text-muted-foreground">
              Credit policies configured
            </p>
          </div>

          {/* Data Sources */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Database className="h-4 w-4" />
              <span className="text-sm">Data Sources</span>
            </div>
            <p className="text-2xl font-display font-semibold text-foreground">
              {dataSources.length}
            </p>
            <p className="text-xs text-muted-foreground">
              Required for evaluation
            </p>
          </div>

          {/* Expected Outcome */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <FileStack className="h-4 w-4" />
              <span className="text-sm">Expected Outcome</span>
            </div>
            <div className="flex gap-1">
              <Badge variant="success">Pass</Badge>
              <Badge variant="destructive">Fail</Badge>
              <Badge variant="warning">Review</Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Possible case outcomes
            </p>
          </div>

          {/* Execution Time */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="text-sm">Est. Execution</span>
            </div>
            <p className="text-2xl font-display font-semibold text-foreground">
              5-10s
            </p>
            <p className="text-xs text-muted-foreground">
              Per case evaluation
            </p>
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Selected Policies */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h4 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
            <Shield className="h-4 w-4 text-accent" />
            Selected Policies
          </h4>
          <div className="space-y-2">
            {policies.map(policy => (
              <div key={policy.id} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                <Check className="h-4 w-4 text-success" />
                <div>
                  <p className="text-sm font-medium text-foreground">{policy.name}</p>
                  <p className="text-xs text-muted-foreground">{policy.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Required Data Sources */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h4 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
            <Database className="h-4 w-4 text-accent" />
            Required Data Sources
          </h4>
          <div className="space-y-2">
            {isLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : dataSources.length > 0 ? (
              dataSources.map(ds => (
                <div key={ds.source_id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                  <div className="flex items-center gap-3">
                    <Check className="h-4 w-4 text-success" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{ds.source_id.replace(/_/g, ' ')}</p>
                      <p className="text-xs text-muted-foreground">{ds.indicator_master?.length || 0} indicators</p>
                    </div>
                  </div>
                  <Badge variant="muted" className="text-xs">
                    {ds.multiple_instance ? 'Multi' : 'Single'}
                  </Badge>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground py-4 text-center">No data sources selected</p>
            )}
          </div>
        </div>
      </div>

      {/* Configuration Summary */}
      <div className="mt-6 rounded-xl border border-border bg-card p-5">
        <h4 className="font-display font-semibold text-foreground mb-4">
          Configuration Summary
        </h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">PPD Code:</span>
            <span className="ml-2 font-mono font-medium">{appData.ppdCode}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Multiple Stakeholders:</span>
            <span className="ml-2">{appData.stakeholderConfig.allowMultiple ? 'Yes' : 'No'}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Collateral Required:</span>
            <span className="ml-2">{appData.collateralConfig.required ? 'Yes' : 'No'}</span>
          </div>
          {appData.collateralConfig.required && (
            <div>
              <span className="text-muted-foreground">Multiple Collaterals:</span>
              <span className="ml-2">{appData.collateralConfig.allowMultiple ? 'Yes' : 'No'}</span>
            </div>
          )}
        </div>
      </div>

      {/* CTAs */}
      <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row justify-between gap-4">
        <Button variant="ghost" size="lg" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
          Back
        </Button>
        <div className="flex gap-3">
          <Button variant="outline" size="lg" onClick={onCreateTestCase}>
            <Play className="h-5 w-5" />
            Create Test Case
          </Button>
          <Button variant="hero" size="lg" onClick={onSave}>
            <Zap className="h-5 w-5" />
            Save Product Program Decision
          </Button>
        </div>
      </div>
    </div>
  );
}
