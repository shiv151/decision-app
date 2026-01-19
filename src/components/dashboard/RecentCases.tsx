import { useNavigate } from 'react-router-dom';
import { FileStack, ArrowRight, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';

interface Case {
  id: string;
  case_id: string;
  reference_name: string | null;
  status: string;
  created_at: string;
  final_decision: string | null;
}

interface RecentCasesProps {
  cases: Case[];
  isLoading: boolean;
}

const statusConfig: Record<string, { variant: 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'outline' | 'muted'; label: string }> = {
  draft: { variant: 'muted', label: 'Draft' },
  in_progress: { variant: 'warning', label: 'In Progress' },
  completed: { variant: 'success', label: 'Completed' },
  cancelled: { variant: 'destructive', label: 'Cancelled' },
};

export function RecentCases({ cases, isLoading }: RecentCasesProps) {
  const navigate = useNavigate();

  return (
    <Card data-tour="recent-cases">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <FileStack className="h-5 w-5 text-primary" />
          Recent Cases
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={() => navigate('/cases')}>
          View All
          <ArrowRight className="h-4 w-4 ml-1" />
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : cases.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FileStack className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No cases yet</p>
            <Button
              variant="link"
              className="mt-2"
              onClick={() => navigate('/cases/create')}
            >
              Create your first case
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {cases.slice(0, 5).map((caseItem) => (
              <div
                key={caseItem.id}
                className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={() => navigate(`/cases/${caseItem.id}/details`)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm truncate">
                      {caseItem.case_id}
                    </span>
                    <Badge variant={statusConfig[caseItem.status]?.variant || 'muted'}>
                      {statusConfig[caseItem.status]?.label || caseItem.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>
                      {formatDistanceToNow(new Date(caseItem.created_at), { addSuffix: true })}
                    </span>
                    {caseItem.reference_name && (
                      <>
                        <span>•</span>
                        <span className="truncate">{caseItem.reference_name}</span>
                      </>
                    )}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
