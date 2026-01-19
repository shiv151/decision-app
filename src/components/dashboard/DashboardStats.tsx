import { Briefcase, FileStack, CheckCircle2, Clock, AlertTriangle, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface DashboardStatsProps {
  totalCases: number;
  activeCases: number;
  completedCases: number;
  pendingReview: number;
  activePPDs: number;
  totalPolicies: number;
}

export function DashboardStats({
  totalCases,
  activeCases,
  completedCases,
  pendingReview,
  activePPDs,
  totalPolicies,
}: DashboardStatsProps) {
  const stats = [
    {
      label: 'Total Cases',
      value: totalCases,
      icon: FileStack,
      colorClass: 'bg-primary/10 text-primary',
    },
    {
      label: 'Active Cases',
      value: activeCases,
      icon: Clock,
      colorClass: 'bg-warning/10 text-warning',
    },
    {
      label: 'Completed',
      value: completedCases,
      icon: CheckCircle2,
      colorClass: 'bg-success/10 text-success',
    },
    {
      label: 'Pending Review',
      value: pendingReview,
      icon: AlertTriangle,
      colorClass: 'bg-destructive/10 text-destructive',
    },
    {
      label: 'Active PPDs',
      value: activePPDs,
      icon: Briefcase,
      colorClass: 'bg-accent/10 text-accent-foreground',
    },
    {
      label: 'Total Policies',
      value: totalPolicies,
      icon: TrendingUp,
      colorClass: 'bg-muted text-muted-foreground',
    },
  ];

  return (
    <div data-tour="dashboard-stats" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${stat.colorClass}`}>
              <stat.icon className="h-4 w-4" />
            </div>
          </div>
          <p className="font-display text-2xl font-bold text-foreground">{stat.value}</p>
          <p className="text-xs text-muted-foreground">{stat.label}</p>
        </Card>
      ))}
    </div>
  );
}
