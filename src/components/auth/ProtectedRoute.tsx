import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ProtectedRouteProps {
  children: ReactNode;
  moduleName?: string;
  requireSuperAdmin?: boolean;
}

function AccessDenied({ message }: { message: string }) {
  const { signOut, user } = useAuth();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <h1 className="text-2xl font-bold text-foreground">Access Denied</h1>
        <p className="text-muted-foreground">{message}</p>
        {user && (
          <div className="pt-4 space-y-2">
            <p className="text-sm text-muted-foreground">
              Logged in as: {user.email}
            </p>
            <Button variant="outline" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export function ProtectedRoute({ children, moduleName, requireSuperAdmin = false }: ProtectedRouteProps) {
  const { user, loading, isSuperAdmin, canAccessModule } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (requireSuperAdmin && !isSuperAdmin) {
    return <AccessDenied message="You don't have permission to access this page." />;
  }

  if (moduleName && !canAccessModule(moduleName)) {
    return <AccessDenied message="You don't have permission to access this module." />;
  }

  return <>{children}</>;
}
