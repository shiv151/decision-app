import { useNavigate } from 'react-router-dom';
import { Plus, FileStack, Briefcase, Settings, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

export function QuickActions() {
  const navigate = useNavigate();
  const { canAccessModule } = useAuth();

  const actions = [
    {
      label: 'New Case',
      description: 'Create a new lending case',
      icon: FileStack,
      href: '/cases/create',
      moduleName: 'cases',
      variant: 'default' as const,
    },
    {
      label: 'New PPD',
      description: 'Create product program decision',
      icon: Briefcase,
      href: '/create',
      moduleName: 'ppd-create',
      variant: 'outline' as const,
    },
    {
      label: 'View Analytics',
      description: 'Check performance metrics',
      icon: BarChart3,
      href: '/analytics',
      moduleName: 'analytics',
      variant: 'outline' as const,
    },
    {
      label: 'Admin Panel',
      description: 'Manage master data',
      icon: Settings,
      href: '/admin',
      moduleName: 'admin-master-data',
      variant: 'outline' as const,
    },
  ];

  const filteredActions = actions.filter(action => canAccessModule(action.moduleName));

  return (
    <Card data-tour="quick-actions">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-3">
        {filteredActions.map((action) => (
          <Button
            key={action.label}
            variant={action.variant}
            className="h-auto flex-col items-start p-4 gap-2"
            onClick={() => navigate(action.href)}
          >
            <div className="flex items-center gap-2">
              <action.icon className="h-4 w-4" />
              <span className="font-medium">{action.label}</span>
            </div>
            <span className="text-xs text-muted-foreground font-normal">
              {action.description}
            </span>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
