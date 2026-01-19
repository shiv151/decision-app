import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Loader2, ArrowLeft, Shield, Database, Clock, Plus, Edit3, 
  CheckCircle, XCircle, Eye, History, FileText, AlertTriangle
} from 'lucide-react';
import { useProductProgramDecision } from '@/hooks/useProductProgramDecisions';
import { usePPDReviewHistory, useApprovePPD, useRejectPPD } from '@/hooks/usePPDGovernance';
import { useDataSources } from '@/hooks/useDataSources';
import { formatDistanceToNow, format } from 'date-fns';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const decisionTypeLabels: Record<string, string> = {
  ftr: 'FTR / Gatekeeping',
  ipa: 'In-Principle Approval',
  approval: 'Approval / Rejection',
  other: 'Other',
};

export default function ReviewDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: ppd, isLoading } = useProductProgramDecision(id || null);
  const { data: reviewHistory } = usePPDReviewHistory(id || null);
  const { data: allDataSources } = useDataSources();
  const approvePPD = useApprovePPD();
  const rejectPPD = useRejectPPD();
  
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [comments, setComments] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const dataSources = useMemo(() => {
    if (!allDataSources || !ppd?.ppd_data_sources) return [];
    const dsIds = ppd.ppd_data_sources.map((ds: any) => ds.data_source_id);
    return allDataSources.filter(ds => dsIds.includes(ds.source_id));
  }, [allDataSources, ppd]);

  const handleApprove = async () => {
    if (!id) return;
    setIsProcessing(true);
    try {
      await approvePPD.mutateAsync({ ppdId: id, comments });
      toast({
        title: "PPD Approved",
        description: "The PPD has been approved and moved to the publish queue.",
      });
      navigate('/admin/review-queue');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to approve PPD. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setShowApproveDialog(false);
    }
  };

  const handleReject = async () => {
    if (!id || !comments.trim()) return;
    setIsProcessing(true);
    try {
      await rejectPPD.mutateAsync({ ppdId: id, comments });
      toast({
        title: "PPD Rejected",
        description: "The PPD has been rejected and returned to draft status.",
      });
      navigate('/admin/review-queue');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reject PPD. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setShowRejectDialog(false);
    }
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-3 text-muted-foreground">Loading review details...</span>
        </div>
      </AppLayout>
    );
  }

  if (!ppd) {
    return (
      <AppLayout>
        <div className="text-center py-24">
          <h2 className="text-xl font-semibold text-foreground mb-2">PPD Not Found</h2>
          <p className="text-muted-foreground mb-4">The requested PPD could not be found.</p>
          <Button onClick={() => navigate('/admin/review-queue')}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Review Queue
          </Button>
        </div>
      </AppLayout>
    );
  }

  const changeType = (ppd as any).change_type || 'create';
  const changeSummary = (ppd as any).change_summary;
  const previousSnapshot = (ppd as any).previous_snapshot;

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="mb-4"
              onClick={() => navigate('/admin/review-queue')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to Review Queue
            </Button>
            <div className="flex items-center gap-3 mb-2">
              <Badge 
                variant={changeType === 'create' ? 'default' : 'secondary'}
                className={cn(
                  "gap-1 text-sm",
                  changeType === 'create' 
                    ? "bg-success/10 text-success border-success/20" 
                    : "bg-warning/10 text-warning border-warning/20"
                )}
              >
                {changeType === 'create' ? (
                  <><Plus className="h-3.5 w-3.5" /> New PPD</>
                ) : (
                  <><Edit3 className="h-3.5 w-3.5" /> Edit Request</>
                )}
              </Badge>
              <Badge variant="outline">
                {decisionTypeLabels[ppd.decision_type] || ppd.decision_type}
              </Badge>
            </div>
            <h1 className="text-2xl font-display font-semibold text-foreground">{ppd.name}</h1>
            {ppd.description && (
              <p className="text-muted-foreground mt-1">{ppd.description}</p>
            )}
          </div>
          
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={() => navigate(`/apps/${id}`)}
              className="gap-2"
            >
              <Eye className="h-4 w-4" /> View Full Details
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setShowRejectDialog(true)}
              className="gap-2 text-destructive hover:text-destructive"
            >
              <XCircle className="h-4 w-4" /> Reject
            </Button>
            <Button 
              variant="hero" 
              onClick={() => setShowApproveDialog(true)}
              className="gap-2"
            >
              <CheckCircle className="h-4 w-4" /> Approve
            </Button>
          </div>
        </div>

        {/* Edit Summary for Edit Requests */}
        {changeType === 'edit' && (
          <Card className="p-5 border-warning/30 bg-warning/5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-warning mt-0.5" />
              <div>
                <h3 className="font-semibold text-foreground mb-2">Edit Summary</h3>
                <p className="text-sm text-muted-foreground">
                  {changeSummary || 'No change summary provided.'}
                </p>
                {previousSnapshot && (
                  <div className="mt-4">
                    <p className="text-xs font-medium text-muted-foreground mb-2">Previous Values:</p>
                    <pre className="text-xs bg-background p-3 rounded border overflow-auto max-h-40">
                      {JSON.stringify(previousSnapshot, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </Card>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* PPD Summary */}
            <Card className="p-5">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <FileText className="h-4 w-4 text-accent" /> PPD Summary
              </h3>
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">PPD Code:</span>
                  <span className="ml-2 font-mono font-medium">{ppd.ppd_code || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Decision Type:</span>
                  <span className="ml-2">{decisionTypeLabels[ppd.decision_type]}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Multiple Stakeholders:</span>
                  <span className="ml-2">{ppd.allow_multiple_stakeholders ? 'Yes' : 'No'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Collateral Required:</span>
                  <span className="ml-2">{ppd.collateral_required ? 'Yes' : 'No'}</span>
                </div>
              </div>
            </Card>

            {/* Policies */}
            <Card className="p-5">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Shield className="h-4 w-4 text-accent" /> 
                Policies ({ppd.ppd_policies?.length || 0})
              </h3>
              <div className="space-y-2">
                {ppd.ppd_policies?.map((policy: any) => (
                  <div key={policy.id} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                    <CheckCircle className="h-4 w-4 text-success" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{policy.policy_name}</p>
                      <p className="text-xs text-muted-foreground">{policy.policy_category}</p>
                    </div>
                  </div>
                )) || (
                  <p className="text-sm text-muted-foreground">No policies configured</p>
                )}
              </div>
            </Card>

            {/* Data Sources */}
            <Card className="p-5">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Database className="h-4 w-4 text-accent" /> 
                Data Sources ({dataSources.length})
              </h3>
              <div className="space-y-2">
                {dataSources.length > 0 ? dataSources.map((ds) => (
                  <div key={ds.source_id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{ds.source_id.replace(/_/g, ' ')}</p>
                        <p className="text-xs text-muted-foreground">{ds.data_source_group} • {ds.level}</p>
                      </div>
                    </div>
                    <Badge variant="muted" className="text-xs">
                      {ds.multiple_instance ? 'Multi' : 'Single'}
                    </Badge>
                  </div>
                )) : (
                  <p className="text-sm text-muted-foreground">No data sources configured</p>
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar - Review History */}
          <div className="space-y-6">
            <Card className="p-5">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <History className="h-4 w-4 text-accent" /> Review History
              </h3>
              <ScrollArea className="h-[400px]">
                {reviewHistory && reviewHistory.length > 0 ? (
                  <div className="space-y-4">
                    {reviewHistory.map((review) => (
                      <div key={review.id} className="relative pl-4 border-l-2 border-border pb-4 last:pb-0">
                        <div className="absolute -left-1.5 top-0 h-3 w-3 rounded-full bg-background border-2 border-primary" />
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="text-xs capitalize">
                            {review.action}
                          </Badge>
                        </div>
                        {review.comments && (
                          <p className="text-sm text-muted-foreground mb-1">{review.comments}</p>
                        )}
                        <div className="text-xs text-muted-foreground">
                          <span>{review.reviewed_by || 'System'}</span>
                          <span className="mx-1">•</span>
                          <span>{format(new Date(review.created_at), 'MMM d, yyyy h:mm a')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No review history yet</p>
                )}
              </ScrollArea>
            </Card>

            {/* Submission Info */}
            <Card className="p-5">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Clock className="h-4 w-4 text-accent" /> Submission Info
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-muted-foreground">Submitted:</span>
                  <p className="font-medium">
                    {(ppd as any).submitted_at 
                      ? format(new Date((ppd as any).submitted_at), 'MMM d, yyyy h:mm a')
                      : 'N/A'
                    }
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Submitted By:</span>
                  <p className="font-medium">{(ppd as any).submitted_by || 'Unknown'}</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Approve Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve PPD</DialogTitle>
            <DialogDescription>
              Approve this PPD to move it to the publish queue. You can add optional comments.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Comments (Optional)</Label>
              <Textarea
                placeholder="Add any comments about your approval..."
                value={comments}
                onChange={(e) => setComments(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApproveDialog(false)}>
              Cancel
            </Button>
            <Button variant="hero" onClick={handleApprove} disabled={isProcessing}>
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject PPD</DialogTitle>
            <DialogDescription>
              Reject this PPD and return it to draft status. Please provide a reason.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Reason for Rejection *</Label>
              <Textarea
                placeholder="Explain why this PPD is being rejected..."
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleReject} 
              disabled={isProcessing || !comments.trim()}
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
