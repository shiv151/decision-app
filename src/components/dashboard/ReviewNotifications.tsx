import { useNavigate } from 'react-router-dom';
import { Bell, ArrowRight, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';

interface PPDReviewItem {
  id: string;
  name: string;
  change_type: string | null;
  submitted_at: string | null;
  submitted_by: string | null;
  status: string;
}

interface ReviewNotificationsProps {
  pendingReviews: PPDReviewItem[];
  pendingPublish: PPDReviewItem[];
  isLoading: boolean;
  hasReviewAccess: boolean;
}

export function ReviewNotifications({
  pendingReviews,
  pendingPublish,
  isLoading,
  hasReviewAccess,
}: ReviewNotificationsProps) {
  const navigate = useNavigate();

  if (!hasReviewAccess) {
    return null;
  }

  const totalPending = pendingReviews.length + pendingPublish.length;

  return (
    <Card className={totalPending > 0 ? 'border-warning/50 bg-warning/5' : ''}>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Bell className={`h-5 w-5 ${totalPending > 0 ? 'text-warning' : 'text-muted-foreground'}`} />
          Review Queue
          {totalPending > 0 && (
            <Badge variant="warning" className="ml-2">
              {totalPending} pending
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-14 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : totalPending === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <CheckCircle className="h-8 w-8 mx-auto mb-2 text-success opacity-70" />
            <p>No items pending review</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Pending Reviews */}
            {pendingReviews.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    Awaiting Review ({pendingReviews.length})
                  </h4>
                  <Button variant="ghost" size="sm" onClick={() => navigate('/admin/review')}>
                    View All
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
                <div className="space-y-2">
                  {pendingReviews.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-lg border border-border bg-card hover:bg-muted/50 cursor-pointer transition-colors"
                      onClick={() => navigate(`/admin/review/${item.id}`)}
                    >
                      <div>
                        <span className="font-medium text-sm">{item.name}</span>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                          <Badge variant="outline" className="text-xs">
                            {item.change_type === 'edit' ? 'Edit' : 'New'}
                          </Badge>
                          {item.submitted_at && (
                            <>
                              <Clock className="h-3 w-3" />
                              <span>
                                {formatDistanceToNow(new Date(item.submitted_at), { addSuffix: true })}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        Review
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pending Publish */}
            {pendingPublish.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <CheckCircle className="h-4 w-4 text-success" />
                    Ready to Publish ({pendingPublish.length})
                  </h4>
                  <Button variant="ghost" size="sm" onClick={() => navigate('/admin/publish')}>
                    View All
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
                <div className="space-y-2">
                  {pendingPublish.slice(0, 2).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-lg border border-success/30 bg-success/5 hover:bg-success/10 cursor-pointer transition-colors"
                      onClick={() => navigate(`/admin/review/${item.id}`)}
                    >
                      <div>
                        <span className="font-medium text-sm">{item.name}</span>
                        <div className="text-xs text-muted-foreground mt-1">
                          Approved and ready for production
                        </div>
                      </div>
                      <Button size="sm" variant="default">
                        Publish
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
