import { useState } from 'react';
import { Shield, Search, Loader2, FileText, ChevronRight } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { usePoliciesWithIndicators, PolicyWithIndicators, getPolicyCategory } from '@/hooks/usePolicies';
import { cn } from '@/lib/utils';

export default function Policies() {
  const { data: policies, isLoading, error } = usePoliciesWithIndicators();
  const [selectedPolicyId, setSelectedPolicyId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Set default selection once data loads
  if (policies?.length && !selectedPolicyId) {
    setSelectedPolicyId(policies[0].policy_id);
  }

  const selectedPolicy = policies?.find(p => p.policy_id === selectedPolicyId);

  const filteredPolicies = (policies || []).filter(p =>
    p.policy_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.policy_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.policy_dimension || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group policies by dimension/category
  const groupedPolicies = filteredPolicies.reduce((acc, policy) => {
    const category = getPolicyCategory(policy.policy_dimension);
    if (!acc[category]) acc[category] = [];
    acc[category].push(policy);
    return acc;
  }, {} as Record<string, PolicyWithIndicators[]>);

  return (
    <AppLayout
      headerContent={
        <div className="flex items-center gap-3">
          <Shield className="h-6 w-6 text-primary" />
          <h1 className="font-display font-semibold">Policies</h1>
        </div>
      }
    >
      <div className="mb-6">
        <p className="text-muted-foreground">
          View the master list of all policies and their indicator mappings.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-[600px]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : error ? (
        <div className="flex items-center justify-center h-[600px]">
          <p className="text-destructive">Failed to load policies</p>
        </div>
      ) : !policies?.length ? (
        <div className="flex items-center justify-center h-[600px]">
          <p className="text-muted-foreground">No policies found</p>
        </div>
      ) : (
        <div className="flex gap-6 h-[600px]">
          {/* Left Panel - Policy List */}
          <div className="w-80 flex-shrink-0 border border-border rounded-xl bg-card overflow-hidden">
            <div className="p-4 border-b border-border">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search policies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <ScrollArea className="h-[calc(100%-73px)]">
              <div className="p-2">
                {Object.entries(groupedPolicies).map(([category, categoryPolicies]) => (
                  <div key={category} className="mb-4">
                    <p className="text-xs font-medium text-muted-foreground px-3 py-1 flex items-center gap-2">
                      <span>{category}</span>
                      <Badge variant="muted" className="text-xs">{categoryPolicies.length}</Badge>
                    </p>
                    {categoryPolicies.map((policy) => (
                      <button
                        key={policy.policy_id}
                        onClick={() => setSelectedPolicyId(policy.policy_id)}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors",
                          selectedPolicyId === policy.policy_id
                            ? "bg-primary/10 text-primary font-medium"
                            : "text-foreground hover:bg-muted"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <div className="truncate flex-1">
                            <p className="truncate">{policy.policy_name}</p>
                            <p className="text-xs text-muted-foreground truncate">{policy.policy_code}</p>
                          </div>
                          <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        </div>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* Right Panel - Policy Details */}
          {selectedPolicy && (
            <div className="flex-1 border border-border rounded-xl bg-card overflow-hidden">
              <div className="p-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-display font-semibold text-foreground">{selectedPolicy.policy_name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline">{selectedPolicy.policy_code}</Badge>
                      {selectedPolicy.policy_dimension && (
                        <Badge variant="muted">{selectedPolicy.policy_dimension}</Badge>
                      )}
                      {selectedPolicy.policy_type && (
                        <Badge variant="secondary">{selectedPolicy.policy_type}</Badge>
                      )}
                    </div>
                  </div>
                  <Badge variant={selectedPolicy.status === 'ACTIVE' ? 'success' : 'muted'}>
                    {selectedPolicy.status || 'Active'}
                  </Badge>
                </div>
              </div>

              <ScrollArea className="h-[calc(100%-89px)]">
                <div className="p-4 space-y-6">
                  {/* Description */}
                  {selectedPolicy.description && (
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-2">Description</h4>
                      <p className="text-foreground">{selectedPolicy.description}</p>
                    </div>
                  )}

                  {/* Policy Details Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="p-3 rounded-lg border border-border bg-muted/30">
                      <p className="text-xs text-muted-foreground mb-1">Version</p>
                      <p className="font-medium text-foreground">{selectedPolicy.version || '1.0'}</p>
                    </div>
                    <div className="p-3 rounded-lg border border-border bg-muted/30">
                      <p className="text-xs text-muted-foreground mb-1">Decision Outcome</p>
                      <p className="font-medium text-foreground">{selectedPolicy.decision_outcome_type || 'Not specified'}</p>
                    </div>
                    <div className="p-3 rounded-lg border border-border bg-muted/30">
                      <p className="text-xs text-muted-foreground mb-1">Override Allowed</p>
                      <p className="font-medium text-foreground">{selectedPolicy.override_allowed ? 'Yes' : 'No'}</p>
                    </div>
                    {selectedPolicy.effective_from && (
                      <div className="p-3 rounded-lg border border-border bg-muted/30">
                        <p className="text-xs text-muted-foreground mb-1">Effective From</p>
                        <p className="font-medium text-foreground">
                          {new Date(selectedPolicy.effective_from).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                    {selectedPolicy.effective_to && (
                      <div className="p-3 rounded-lg border border-border bg-muted/30">
                        <p className="text-xs text-muted-foreground mb-1">Effective To</p>
                        <p className="font-medium text-foreground">
                          {new Date(selectedPolicy.effective_to).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Indicators Section */}
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Policy Indicators ({selectedPolicy.indicators?.length || 0})
                    </h4>
                    <div className="space-y-2">
                      {selectedPolicy.indicators?.length > 0 ? (
                        selectedPolicy.indicators.map((indicator) => (
                          <div 
                            key={indicator.policy_indicator_map_id} 
                            className="p-3 rounded-lg border border-border bg-muted/30"
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium text-foreground text-sm">
                                  {indicator.indicator_id}
                                </p>
                                {indicator.rule_operator && indicator.rule_value && (
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Rule: {indicator.rule_operator} {indicator.rule_value}
                                  </p>
                                )}
                                {indicator.failure_reason_text && (
                                  <p className="text-xs text-destructive mt-1">
                                    Failure: {indicator.failure_reason_text}
                                  </p>
                                )}
                              </div>
                              <div className="flex gap-2">
                                {indicator.rule_weight && (
                                  <Badge variant="outline">Weight: {indicator.rule_weight}</Badge>
                                )}
                                {indicator.sequence_order && (
                                  <Badge variant="muted">#{indicator.sequence_order}</Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-muted-foreground text-center py-4">No indicators mapped to this policy</p>
                      )}
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </div>
          )}
        </div>
      )}
    </AppLayout>
  );
}