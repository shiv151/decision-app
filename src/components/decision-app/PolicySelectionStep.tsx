import { useState, useMemo, useEffect } from 'react';
import { ArrowRight, ArrowLeft, Check, BarChart3, Search, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Policy } from '@/types/vdi';
import { usePoliciesWithIndicators, getPolicyCategory, PolicyWithIndicators } from '@/hooks/usePolicies';
import { cn } from '@/lib/utils';

interface PolicySelectionStepProps {
  onNext: (policies: Policy[]) => void;
  onBack: () => void;
  initialSelectedPolicies?: Policy[];
}

const ITEMS_PER_PAGE = 10;

const categoryColors: Record<string, string> = {
  KYC: 'bg-accent/10 text-accent border-accent/20',
  Credit: 'bg-primary/10 text-primary border-primary/20',
  Income: 'bg-success/10 text-success border-success/20',
  Risk: 'bg-destructive/10 text-destructive border-destructive/20',
  Compliance: 'bg-warning/10 text-warning border-warning/20',
  Identity: 'bg-secondary/10 text-secondary-foreground border-secondary/20',
  Other: 'bg-muted/50 text-muted-foreground border-muted',
};

// Convert database policy to Policy interface
function toPolicy(dbPolicy: PolicyWithIndicators): Policy {
  const category = getPolicyCategory(dbPolicy.policy_dimension);
  return {
    id: dbPolicy.policy_id,
    name: dbPolicy.policy_name,
    category: category as Policy['category'],
    description: dbPolicy.description || '',
    dataSources: [],
    indicators: dbPolicy.indicators.map(ind => ind.indicator_id || '').filter(Boolean),
  };
}

export function PolicySelectionStep({ onNext, onBack, initialSelectedPolicies }: PolicySelectionStepProps) {
  const { data: dbPolicies, isLoading, error } = usePoliciesWithIndicators();

  const policies = useMemo(() => {
    return (dbPolicies || []).map(toPolicy);
  }, [dbPolicies]);

  // Match initial policies by name (since ppd_policies stores names, not IDs)
  const initialPolicyIds = useMemo(() => {
    if (!initialSelectedPolicies || initialSelectedPolicies.length === 0 || policies.length === 0) {
      return [];
    }
    // Try to match by name first (for edit mode), then fallback to id
    const matchedIds: string[] = [];
    initialSelectedPolicies.forEach(initial => {
      const matchByName = policies.find(p => p.name === initial.name);
      if (matchByName) {
        matchedIds.push(matchByName.id);
      } else {
        // Fallback: check if initial.id exists in policies
        const matchById = policies.find(p => p.id === initial.id);
        if (matchById) {
          matchedIds.push(matchById.id);
        }
      }
    });
    return matchedIds;
  }, [initialSelectedPolicies, policies]);

  const [selectedPolicies, setSelectedPolicies] = useState<string[]>([]);
  const [hasInitialized, setHasInitialized] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Initialize selected policies when data is loaded
  useEffect(() => {
    if (!hasInitialized && initialPolicyIds.length > 0) {
      setSelectedPolicies(initialPolicyIds);
      setHasInitialized(true);
    } else if (!hasInitialized && policies.length > 0 && (!initialSelectedPolicies || initialSelectedPolicies.length === 0)) {
      setHasInitialized(true);
    }
  }, [initialPolicyIds, hasInitialized, policies, initialSelectedPolicies]);

  const filteredPolicies = useMemo(() => {
    if (!searchQuery.trim()) return policies;
    const query = searchQuery.toLowerCase();
    return policies.filter(
      policy =>
        policy.name.toLowerCase().includes(query) ||
        policy.category.toLowerCase().includes(query) ||
        policy.description.toLowerCase().includes(query)
    );
  }, [searchQuery, policies]);

  // Reset to page 1 when search changes
  useMemo(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const totalPages = Math.ceil(filteredPolicies.length / ITEMS_PER_PAGE);
  const paginatedPolicies = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredPolicies.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredPolicies, currentPage]);

  const togglePolicy = (policyId: string) => {
    setSelectedPolicies(prev =>
      prev.includes(policyId)
        ? prev.filter(id => id !== policyId)
        : [...prev, policyId]
    );
  };

  const selectedPolicyObjects = policies.filter(p => selectedPolicies.includes(p.id));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading policies...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-destructive">
        Failed to load policies. Please try again.
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h2 className="font-display text-2xl font-semibold text-foreground mb-2">
          Select Credit Policies
        </h2>
        <p className="text-muted-foreground">
          Choose which policies will evaluate cases in this Product Program Decision.
        </p>
      </div>

      {/* Search Bar with Count */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search policies by name, category, or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Badge variant="secondary" className="text-sm px-3 py-1.5 shrink-0">
          {filteredPolicies.length} {filteredPolicies.length === 1 ? 'policy' : 'policies'} found
        </Badge>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Policy Cards */}
        <div className="lg:col-span-2 space-y-4">
          {paginatedPolicies.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No policies found matching "{searchQuery}"
            </div>
          ) : (
            <>
              {paginatedPolicies.map((policy, index) => {
                const isSelected = selectedPolicies.includes(policy.id);
                return (
                  <div
                    key={policy.id}
                    onClick={() => togglePolicy(policy.id)}
                    className={cn(
                      "group p-5 rounded-xl border cursor-pointer transition-all duration-300",
                      "hover:shadow-md animate-slide-up",
                      isSelected 
                        ? "border-primary bg-primary/5 shadow-md" 
                        : "border-border bg-card hover:border-primary/50"
                    )}
                    style={{ animationDelay: `${Math.min(index, 10) * 50}ms` }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Badge variant="outline" className={categoryColors[policy.category] || categoryColors.Other}>
                            {policy.category}
                          </Badge>
                          <h3 className="font-display font-semibold text-foreground">
                            {policy.name}
                          </h3>
                        </div>
                        {policy.description && (
                          <p className="text-sm text-muted-foreground mb-4">
                            {policy.description}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <BarChart3 className="h-3.5 w-3.5" />
                            <span>{policy.indicators.length} Indicator{policy.indicators.length !== 1 ? 's' : ''}</span>
                          </div>
                        </div>
                      </div>
                      <div
                        className={cn(
                          "h-6 w-6 rounded-full border-2 flex items-center justify-center transition-all",
                          isSelected
                            ? "bg-primary border-primary"
                            : "border-muted-foreground/30 group-hover:border-primary/50"
                        )}
                      >
                        {isSelected && <Check className="h-4 w-4 text-primary-foreground" />}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <p className="text-sm text-muted-foreground">
                    Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}-{Math.min(currentPage * ITEMS_PER_PAGE, filteredPolicies.length)} of {filteredPolicies.length}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum: number;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        return (
                          <Button
                            key={pageNum}
                            variant={currentPage === pageNum ? "default" : "ghost"}
                            size="sm"
                            className="w-8 h-8 p-0"
                            onClick={() => setCurrentPage(pageNum)}
                          >
                            {pageNum}
                          </Button>
                        );
                      })}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Selection Preview */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 p-5 rounded-xl border border-border bg-card">
            <h3 className="font-display font-semibold text-foreground mb-4">
              Selected Policies ({selectedPolicyObjects.length})
            </h3>
            {selectedPolicyObjects.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No policies selected yet. Click on policies to add them.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {selectedPolicyObjects.map(policy => (
                    <div key={policy.id} className="flex items-center gap-2 text-sm">
                      <div className="h-2 w-2 rounded-full bg-success flex-shrink-0" />
                      <span className="text-foreground truncate">{policy.name}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t border-border space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Indicators</span>
                    <span className="font-medium text-foreground">
                      {[...new Set(selectedPolicyObjects.flatMap(p => p.indicators))].length}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CTAs */}
      <div className="mt-8 pt-6 border-t border-border flex justify-between">
        <Button variant="ghost" size="lg" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
          Back
        </Button>
        <Button
          variant="hero"
          size="lg"
          onClick={() => onNext(selectedPolicyObjects)}
          disabled={selectedPolicies.length === 0}
        >
          Confirm Selected Policies
          <ArrowRight className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}
