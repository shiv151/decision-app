import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, FileSearch, Clock, Edit3, Plus, Eye, CheckCircle, XCircle } from 'lucide-react';
import { usePPDsForReview } from '@/hooks/usePPDGovernance';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

const decisionTypeLabels: Record<string, string> = {
  ftr: 'FTR',
  ipa: 'In-Principle Approval',
  approval: 'Approval',
  other: 'Other',
};

export default function ReviewQueue() {
  const navigate = useNavigate();
  const { data: pendingPPDs, isLoading } = usePPDsForReview();

  return (
    <AppLayout>
      <div className="space-y-6">
        <AdminHeader 
          title="Review Queue" 
          description="Review and approve pending Product Program Decisions"
        />

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground">Loading review queue...</span>
          </div>
        ) : !pendingPPDs || pendingPPDs.length === 0 ? (
          <Card className="p-12 text-center">
            <FileSearch className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Items Pending Review</h3>
            <p className="text-muted-foreground">
              There are no Product Program Decisions waiting for review.
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {pendingPPDs.map((ppd) => (
              <Card 
                key={ppd.id} 
                className="p-5 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => navigate(`/admin/review/${ppd.id}`)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Badge 
                        variant={ppd.change_type === 'create' ? 'default' : 'secondary'}
                        className={cn(
                          "gap-1",
                          ppd.change_type === 'create' 
                            ? "bg-success/10 text-success border-success/20" 
                            : "bg-warning/10 text-warning border-warning/20"
                        )}
                      >
                        {ppd.change_type === 'create' ? (
                          <><Plus className="h-3 w-3" /> New</>
                        ) : (
                          <><Edit3 className="h-3 w-3" /> Edit</>
                        )}
                      </Badge>
                      <Badge variant="outline">
                        {decisionTypeLabels[ppd.decision_type] || ppd.decision_type}
                      </Badge>
                      {ppd.ppd_code && (
                        <span className="text-xs font-mono text-muted-foreground">{ppd.ppd_code}</span>
                      )}
                    </div>
                    
                    <h3 className="text-lg font-semibold text-foreground mb-1">{ppd.name}</h3>
                    
                    {ppd.description && (
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                        {ppd.description}
                      </p>
                    )}

                    {ppd.change_type === 'edit' && ppd.change_summary && (
                      <div className="p-3 rounded-lg bg-warning/5 border border-warning/20 mb-3">
                        <p className="text-sm font-medium text-warning mb-1">Edit Summary:</p>
                        <p className="text-sm text-muted-foreground">{ppd.change_summary}</p>
                      </div>
                    )}

                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        <span>
                          Submitted {ppd.submitted_at 
                            ? formatDistanceToNow(new Date(ppd.submitted_at), { addSuffix: true })
                            : 'recently'
                          }
                        </span>
                      </div>
                      {ppd.submitted_by && (
                        <span>by {ppd.submitted_by}</span>
                      )}
                      <span>•</span>
                      <span>{ppd.ppd_policies?.length || 0} policies</span>
                      <span>•</span>
                      <span>{ppd.ppd_data_sources?.length || 0} data sources</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <Button variant="outline" size="sm" className="gap-1">
                      <Eye className="h-4 w-4" />
                      Review
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
