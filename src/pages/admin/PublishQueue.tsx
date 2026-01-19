import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, Rocket, Clock, Edit3, Plus, CheckCircle, Send } from 'lucide-react';
import { usePPDsForPublish, usePublishPPD } from '@/hooks/usePPDGovernance';
import { formatDistanceToNow } from 'date-fns';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const decisionTypeLabels: Record<string, string> = {
  ftr: 'FTR',
  ipa: 'In-Principle Approval',
  approval: 'Approval',
  other: 'Other',
};

export default function PublishQueue() {
  const navigate = useNavigate();
  const { data: approvedPPDs, isLoading } = usePPDsForPublish();
  const publishPPD = usePublishPPD();
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [confirmPublish, setConfirmPublish] = useState<string | null>(null);

  const handlePublish = async (ppdId: string, ppdName: string) => {
    setPublishingId(ppdId);
    try {
      await publishPPD.mutateAsync({ ppdId });
      toast({
        title: "Published Successfully",
        description: `${ppdName} is now live in production.`,
      });
    } catch (error) {
      toast({
        title: "Publish Failed",
        description: "Failed to publish. Please try again.",
        variant: "destructive",
      });
    } finally {
      setPublishingId(null);
      setConfirmPublish(null);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <AdminHeader 
          title="Publish Queue" 
          description="Approved PPDs ready to be published to production"
        />

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground">Loading publish queue...</span>
          </div>
        ) : !approvedPPDs || approvedPPDs.length === 0 ? (
          <Card className="p-12 text-center">
            <Rocket className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Items Ready to Publish</h3>
            <p className="text-muted-foreground">
              There are no approved Product Program Decisions waiting to be published.
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {approvedPPDs.map((ppd) => (
              <Card key={ppd.id} className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Badge 
                        variant="default"
                        className="gap-1 bg-success/10 text-success border-success/20"
                      >
                        <CheckCircle className="h-3 w-3" /> Approved
                      </Badge>
                      <Badge 
                        variant={ppd.change_type === 'create' ? 'outline' : 'secondary'}
                        className="gap-1"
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
                    </div>
                    
                    <h3 className="text-lg font-semibold text-foreground mb-1">{ppd.name}</h3>
                    
                    {ppd.description && (
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                        {ppd.description}
                      </p>
                    )}

                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        <span>
                          Approved {formatDistanceToNow(new Date(ppd.updated_at), { addSuffix: true })}
                        </span>
                      </div>
                      <span>•</span>
                      <span>{ppd.ppd_policies?.length || 0} policies</span>
                      <span>•</span>
                      <span>{ppd.ppd_data_sources?.length || 0} data sources</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => navigate(`/apps/${ppd.id}`)}
                    >
                      View Details
                    </Button>
                    <Button 
                      variant="hero" 
                      size="sm" 
                      className="gap-1"
                      onClick={() => setConfirmPublish(ppd.id)}
                      disabled={publishingId === ppd.id}
                    >
                      {publishingId === ppd.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      Publish
                    </Button>
                  </div>
                </div>

                {/* Confirm Publish Dialog */}
                <AlertDialog open={confirmPublish === ppd.id} onOpenChange={() => setConfirmPublish(null)}>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Publish to Production?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will make <strong>{ppd.name}</strong> available for creating cases in production. 
                        This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handlePublish(ppd.id, ppd.name)}>
                        Publish Now
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
