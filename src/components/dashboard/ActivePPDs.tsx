import { useNavigate } from 'react-router-dom';
import { Briefcase, ArrowRight, Zap, Database } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface PPD {
  id: string;
  name: string;
  decision_type: string;
  status: string;
  ppd_policies?: { id: string }[];
  ppd_data_sources?: { id: string }[];
}

interface ActivePPDsProps {
  ppds: PPD[];
  isLoading: boolean;
}

const decisionTypeLabels: Record<string, string> = {
  ftr: 'FTR',
  ipa: 'IPA',
  approval: 'Approval',
};

export function ActivePPDs({ ppds, isLoading }: ActivePPDsProps) {
  const navigate = useNavigate();
  const activePPDs = ppds.filter(p => p.status === 'active');

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-primary" />
          Active Decision Apps
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={() => navigate('/apps')}>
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
        ) : activePPDs.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Briefcase className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No active decision apps</p>
            <Button
              variant="link"
              className="mt-2"
              onClick={() => navigate('/create')}
            >
              Create your first PPD
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {activePPDs.slice(0, 4).map((ppd) => (
              <div
                key={ppd.id}
                className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={() => navigate(`/apps/${ppd.id}`)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm truncate">
                      {ppd.name}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {decisionTypeLabels[ppd.decision_type] || ppd.decision_type}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Zap className="h-3 w-3" />
                      {ppd.ppd_policies?.length || 0} policies
                    </span>
                    <span className="flex items-center gap-1">
                      <Database className="h-3 w-3" />
                      {ppd.ppd_data_sources?.length || 0} sources
                    </span>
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
