import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, FileStack, Clock, CheckCircle2, AlertCircle, MoreVertical, Loader2 } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCases, CaseWithRelations } from '@/hooks/useCases';

type CaseStatus = 'draft' | 'in_progress' | 'completed' | 'cancelled';

const statusConfig: Record<CaseStatus, { icon: React.ElementType; label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }> = {
  draft: { icon: Clock, label: 'Draft', variant: 'secondary' },
  in_progress: { icon: FileStack, label: 'In Progress', variant: 'default' },
  completed: { icon: CheckCircle2, label: 'Completed', variant: 'outline' },
  cancelled: { icon: AlertCircle, label: 'Cancelled', variant: 'destructive' },
};

export default function Cases() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const { data: cases, isLoading, error } = useCases();

  const filteredCases = (cases || []).filter(
    (c) =>
      c.case_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.reference_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.product_program_decisions?.name || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">Cases</h1>
          <p className="text-muted-foreground">Manage and create cases for your product program decisions.</p>
        </div>
        <Button data-tour="case-create" onClick={() => navigate('/cases/create')} className="gap-2">
          <Plus className="h-4 w-4" />
          Create Case
        </Button>
      </div>

      {/* Search */}
      <div data-tour="case-filters" className="flex gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by Case ID, Reference Name, or Product Program Decision..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="text-center py-12 bg-card rounded-xl border border-border">
          <p className="text-destructive">Failed to load cases. Please try again.</p>
        </div>
      )}

      {/* Cases List */}
      {!isLoading && !error && (
        <div data-tour="case-table" className="space-y-3">
          {filteredCases.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-xl border border-border">
              <FileStack className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="font-medium text-foreground mb-2">No cases found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchQuery ? 'Try adjusting your search.' : 'Create your first case to get started.'}
              </p>
              {!searchQuery && (
                <Button onClick={() => navigate('/cases/create')} variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Case
                </Button>
              )}
            </div>
          ) : (
            filteredCases.map((caseItem) => {
              const status = caseItem.status as CaseStatus;
              const StatusIcon = statusConfig[status]?.icon || Clock;
              return (
                <div
                  key={caseItem.id}
                  className="bg-card rounded-xl border border-border p-5 hover:border-primary/30 transition-colors cursor-pointer"
                  onClick={() => navigate(`/cases/${caseItem.id}/details`)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-display font-semibold text-lg text-foreground">
                          {caseItem.case_id}
                        </h3>
                        <Badge variant={statusConfig[status]?.variant || 'secondary'} className="gap-1">
                          <StatusIcon className="h-3 w-3" />
                          {statusConfig[status]?.label || status}
                        </Badge>
                      </div>
                      {caseItem.reference_name && (
                        <p className="text-sm text-muted-foreground mb-1">{caseItem.reference_name}</p>
                      )}
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span>Product Program Decision: <span className="text-foreground">{caseItem.product_program_decisions?.name || 'Unknown'}</span></span>
                        <span>Created: <span className="text-foreground">{new Date(caseItem.created_at).toLocaleDateString()}</span></span>
                        {(caseItem.case_reference_ids?.length || 0) > 0 && (
                          <span>References: <span className="text-foreground">{caseItem.case_reference_ids.length}</span></span>
                        )}
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/cases/${caseItem.id}/details`); }}>
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                          Duplicate
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </AppLayout>
  );
}
