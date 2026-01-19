import { Activity, FileStack, Briefcase, CheckCircle, Clock, Edit, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';

interface ActivityItem {
  id: string;
  type: 'case_created' | 'case_completed' | 'ppd_created' | 'ppd_published' | 'ppd_submitted';
  title: string;
  description: string;
  timestamp: string;
}

interface RecentActivityProps {
  activities: ActivityItem[];
  isLoading: boolean;
}

const activityConfig: Record<string, { icon: typeof Activity; colorClass: string }> = {
  case_created: { icon: Plus, colorClass: 'bg-primary/10 text-primary' },
  case_completed: { icon: CheckCircle, colorClass: 'bg-success/10 text-success' },
  ppd_created: { icon: Briefcase, colorClass: 'bg-accent/10 text-accent-foreground' },
  ppd_published: { icon: CheckCircle, colorClass: 'bg-success/10 text-success' },
  ppd_submitted: { icon: Clock, colorClass: 'bg-warning/10 text-warning' },
};

export function RecentActivity({ activities, isLoading }: RecentActivityProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No recent activity</p>
          </div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-[15px] top-2 bottom-2 w-px bg-border" />
            
            <div className="space-y-4">
              {activities.map((activity) => {
                const config = activityConfig[activity.type] || { icon: Activity, colorClass: 'bg-muted text-muted-foreground' };
                const Icon = config.icon;
                
                return (
                  <div key={activity.id} className="flex gap-3 relative">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 z-10 ${config.colorClass}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0 pt-1">
                      <p className="text-sm font-medium text-foreground truncate">
                        {activity.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {activity.description} • {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
