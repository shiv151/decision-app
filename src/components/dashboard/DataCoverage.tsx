import { useNavigate } from 'react-router-dom';
import { Database, Activity, Shield, Briefcase, Layers, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

interface DataCoverageProps {
  dataSourcesCount: number;
  indicatorsCount: number;
  policiesCount: number;
  productsCount: number;
  programsCount: number;
  isLoading: boolean;
}

export function DataCoverage({
  dataSourcesCount,
  indicatorsCount,
  policiesCount,
  productsCount,
  programsCount,
  isLoading,
}: DataCoverageProps) {
  const navigate = useNavigate();
  const { canAccessModule } = useAuth();

  const coverageItems = [
    {
      label: 'Data Sources',
      count: dataSourcesCount,
      icon: Database,
      href: '/data-sources',
      colorClass: 'bg-blue-500/10 text-blue-600',
    },
    {
      label: 'Indicators',
      count: indicatorsCount,
      icon: Activity,
      href: '/admin/indicators',
      colorClass: 'bg-purple-500/10 text-purple-600',
    },
    {
      label: 'Policies',
      count: policiesCount,
      icon: Shield,
      href: '/policies',
      colorClass: 'bg-green-500/10 text-green-600',
    },
    {
      label: 'Products',
      count: productsCount,
      icon: Briefcase,
      href: '/admin/products',
      colorClass: 'bg-orange-500/10 text-orange-600',
    },
    {
      label: 'Programs',
      count: programsCount,
      icon: Layers,
      href: '/admin/programs',
      colorClass: 'bg-cyan-500/10 text-cyan-600',
    },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Database className="h-5 w-5 text-primary" />
          Data Coverage
        </CardTitle>
        {canAccessModule('admin-master-data') && (
          <Button variant="ghost" size="sm" onClick={() => navigate('/admin')}>
            Manage
            <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-10 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {coverageItems.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={() => navigate(item.href)}
              >
                <div className="flex items-center gap-3">
                  <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${item.colorClass}`}>
                    <item.icon className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-medium text-foreground">{item.label}</span>
                </div>
                <span className="font-display text-lg font-bold text-foreground">
                  {item.count.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
