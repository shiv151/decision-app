import { ReactNode, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileStack, 
  Settings, 
  ChevronLeft,
  ChevronRight,
  Briefcase,
  Database,
  Shield,
  BarChart3,
  LogOut,
  Key,
  Bell
} from 'lucide-react';
import { useBackgroundImport } from '@/contexts/BackgroundImportContext';
import decimalIcon from '@/assets/decimal-icon.jpg';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/AuthContext';
import { useBankConfiguration } from '@/hooks/useBankConfiguration';
import { GuideButton } from '@/components/guide/GuideButton';

interface AppLayoutProps {
  children: ReactNode;
  headerContent?: ReactNode;
  headerActions?: ReactNode;
}

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/', moduleName: 'dashboard' },
  { icon: Briefcase, label: 'Product Program Decisions', href: '/apps', moduleName: 'ppd-create' },
  { icon: FileStack, label: 'Cases', href: '/cases', moduleName: 'cases' },
  { icon: Database, label: 'Data Sources', href: '/data-sources', moduleName: 'data-sources' },
  { icon: Shield, label: 'Policies', href: '/policies', moduleName: 'policies' },
  { icon: BarChart3, label: 'Analytics', href: '/analytics', moduleName: 'analytics' },
  // Admin is shown if user has any admin-related permission
  { icon: Settings, label: 'Admin', href: '/admin', moduleName: 'admin', checkAnyOf: ['admin-master-data', 'admin-user-management', 'ppd-review'] },
];

export function AppLayout({ children, headerContent, headerActions }: AppLayoutProps) {
  const [collapsed, setCollapsed] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, canAccessModule, signOut } = useAuth();
  const { data: bankConfig } = useBankConfiguration();
  const { imports, hasActiveImports, completedImports } = useBackgroundImport();

  // Count notifications: active imports + recently completed (not cleared)
  const notificationCount = imports.length;

  const isActive = (href: string) => {
    if (href === '/') return location.pathname === '/';
    return location.pathname.startsWith(href);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  const getUserInitials = () => {
    if (!user?.email) return 'U';
    return user.email.charAt(0).toUpperCase();
  };

  const filteredNavItems = navItems.filter(item => {
    // If item has checkAnyOf, show if user has ANY of those permissions
    if (item.checkAnyOf) {
      return item.checkAnyOf.some(mod => canAccessModule(mod));
    }
    // Otherwise check the single moduleName
    return canAccessModule(item.moduleName);
  });

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed left-0 top-0 z-40 h-screen bg-sidebar transition-all duration-300 flex flex-col",
          collapsed ? "w-16" : "w-64"
        )}
      >
        {/* Collapse Toggle & VDI Logo */}
        <div className="flex h-16 items-center justify-between px-3 border-b border-sidebar-border">
          {!collapsed && (
            <div className="flex items-center gap-2 overflow-hidden">
              <img src={decimalIcon} alt="VDI" className="h-10 w-10 shrink-0 object-contain" />
              <span className="font-display font-semibold text-sidebar-foreground text-lg">VDI</span>
            </div>
          )}
          {collapsed && (
            <img src={decimalIcon} alt="VDI" className="h-10 w-10 object-contain" />
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(!collapsed)}
            className="h-8 w-8 text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <TooltipProvider delayDuration={0}>
            {filteredNavItems.map((item) => (
              <Tooltip key={item.label}>
                <TooltipTrigger asChild>
                  <Link
                    to={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors",
                      isActive(item.href) 
                        ? "bg-sidebar-accent text-sidebar-primary" 
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                    )}
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    {!collapsed && <span className="font-medium">{item.label}</span>}
                  </Link>
                </TooltipTrigger>
                {collapsed && (
                  <TooltipContent side="right" sideOffset={10}>
                    {item.label}
                  </TooltipContent>
                )}
              </Tooltip>
            ))}
          </TooltipProvider>
        </nav>

        {/* Notifications at bottom */}
        <div className="px-3 py-4 border-t border-sidebar-border">
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="/"
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors relative",
                    "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                  )}
                >
                  <div className="relative">
                    <Bell className="h-5 w-5 shrink-0" />
                    {notificationCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 h-4 min-w-4 px-1 flex items-center justify-center rounded-full bg-destructive text-destructive-foreground text-xs font-medium">
                        {notificationCount > 9 ? '9+' : notificationCount}
                      </span>
                    )}
                  </div>
                  {!collapsed && <span className="font-medium">Notifications</span>}
                  {!collapsed && notificationCount > 0 && hasActiveImports && (
                    <span className="ml-auto text-xs text-muted-foreground">
                      {imports.filter(i => i.status === 'running').length} active
                    </span>
                  )}
                </Link>
              </TooltipTrigger>
              {collapsed && (
                <TooltipContent side="right" sideOffset={10}>
                  Notifications {notificationCount > 0 && `(${notificationCount})`}
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        </div>
      </aside>

      {/* Main Content */}
      <main 
        className={cn(
          "flex-1 transition-all duration-300",
          collapsed ? "ml-16" : "ml-64"
        )}
      >
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-background/80 backdrop-blur-sm border-b border-border flex items-center justify-between px-6">
          <div className="flex-1">
            {headerContent || (
              <h1 className="font-display font-semibold text-foreground">Vahana Decision Intelligence</h1>
            )}
          </div>
          <div className="flex items-center gap-3">
            {headerActions}
            <GuideButton />
            {/* Organization Logo */}
            {bankConfig?.logo_url && (
              <img 
                src={bankConfig.logo_url} 
                alt={bankConfig.bank_name || 'Organization Logo'} 
                className="h-8 max-w-[140px] object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-9 w-9 rounded-full p-0">
                  <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center">
                    <span className="text-sm font-medium text-primary-foreground">{getUserInitials()}</span>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{user?.email}</p>
                    <p className="text-xs text-muted-foreground">Logged in</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/change-password')}>
                  <Key className="h-4 w-4 mr-2" />
                  Change Password
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
