import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

type AppRole = 'super_admin' | 'admin' | 'user';

interface ModulePermission {
  module_name: string;
  can_access: boolean;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  role: AppRole | null;
  modulePermissions: ModulePermission[];
  accessibleProducts: string[];
  isSuperAdmin: boolean;
  canAccessModule: (moduleName: string) => boolean;
  canAccessProduct: (productId: string | null) => boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshPermissions: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [permissionsLoading, setPermissionsLoading] = useState(true);
  const [role, setRole] = useState<AppRole | null>(null);
  const [modulePermissions, setModulePermissions] = useState<ModulePermission[]>([]);
  const [accessibleProducts, setAccessibleProducts] = useState<string[]>([]);

  // Combined loading state - true until both auth AND permissions are loaded
  const loading = authLoading || permissionsLoading;

  const isSuperAdmin = role === 'super_admin';

  const fetchUserRole = async (userId: string) => {
    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .single();

    if (!error && data) {
      setRole(data.role as AppRole);
    }
    return data?.role as AppRole | null;
  };

  const fetchModulePermissions = async (userId: string) => {
    const { data, error } = await supabase
      .from('module_permissions')
      .select('module_name, can_access')
      .eq('user_id', userId);

    if (!error && data) {
      setModulePermissions(data);
    }
  };

  const fetchProductAccess = async (userId: string) => {
    const { data, error } = await supabase
      .from('user_product_access')
      .select('product_id')
      .eq('user_id', userId)
      .eq('can_access', true);

    if (!error && data) {
      setAccessibleProducts(data.map(d => d.product_id));
    }
  };

  const fetchAllPermissions = async (userId: string) => {
    setPermissionsLoading(true);
    try {
      await Promise.all([
        fetchUserRole(userId),
        fetchModulePermissions(userId),
        fetchProductAccess(userId),
      ]);
    } finally {
      setPermissionsLoading(false);
    }
  };

  const refreshPermissions = async () => {
    if (user) {
      await fetchAllPermissions(user.id);
    }
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        setSession(currentSession);
        setUser(currentSession?.user ?? null);

        if (currentSession?.user) {
          // Use setTimeout to prevent potential deadlock, but track loading
          setTimeout(() => {
            fetchAllPermissions(currentSession.user.id);
          }, 0);
        } else {
          setRole(null);
          setModulePermissions([]);
          setAccessibleProducts([]);
          setPermissionsLoading(false);
        }

        setAuthLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session: existingSession } }) => {
      setSession(existingSession);
      setUser(existingSession?.user ?? null);

      if (existingSession?.user) {
        fetchAllPermissions(existingSession.user.id);
      } else {
        setPermissionsLoading(false);
      }

      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const canAccessModule = (moduleName: string): boolean => {
    if (isSuperAdmin) return true;
    const permission = modulePermissions.find(p => p.module_name === moduleName);
    return permission?.can_access ?? false;
  };

  const canAccessProduct = (productId: string | null): boolean => {
    if (isSuperAdmin) return true;
    if (!productId) return true; // Custom products without product_id are accessible
    return accessibleProducts.includes(productId);
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const redirectUrl = `${window.location.origin}/`;

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          full_name: fullName,
        },
      },
    });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        role,
        modulePermissions,
        accessibleProducts,
        isSuperAdmin,
        canAccessModule,
        canAccessProduct,
        signIn,
        signUp,
        signOut,
        refreshPermissions,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
