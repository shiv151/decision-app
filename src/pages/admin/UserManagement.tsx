import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ChevronLeft, Plus, Shield, Users, Loader2, Settings2, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useProducts } from '@/hooks/useProductMaster';
import { useUserProductAccess, useBulkSetProductAccess } from '@/hooks/useProductAccess';

const MODULES = [
  { name: 'dashboard', label: 'Dashboard', group: 'General' },
  { name: 'ppd-create', label: 'PPD Create & Edit', group: 'Product Program Decisions' },
  { name: 'ppd-review', label: 'PPD Review & Publish', group: 'Product Program Decisions' },
  { name: 'cases', label: 'Cases', group: 'General' },
  { name: 'data-sources', label: 'Data Sources', group: 'General' },
  { name: 'policies', label: 'Policies', group: 'General' },
  { name: 'analytics', label: 'Analytics', group: 'General' },
  { name: 'admin-master-data', label: 'Master Data Management', group: 'Admin' },
  { name: 'admin-user-management', label: 'User Management', group: 'Admin' },
];

type AppRole = 'super_admin' | 'admin' | 'user';

interface UserWithRole {
  id: string;
  email: string;
  full_name: string | null;
  role: AppRole;
  created_at: string;
}

interface ModulePermission {
  module_name: string;
  can_access: boolean;
}

interface ProductAccessState {
  productId: string;
  productName: string;
  canAccess: boolean;
}

const inviteSchema = z.object({
  email: z.string().trim().email({ message: 'Please enter a valid email' }),
  fullName: z.string().trim().min(2, { message: 'Name must be at least 2 characters' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters' }),
  role: z.enum(['super_admin', 'admin', 'user']),
});

type InviteFormData = z.infer<typeof inviteSchema>;

export default function UserManagement() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserWithRole | null>(null);
  const [userPermissions, setUserPermissions] = useState<ModulePermission[]>([]);
  const [productAccessList, setProductAccessList] = useState<ProductAccessState[]>([]);
  const [loadingPermissions, setLoadingPermissions] = useState(false);
  const [savingPermissions, setSavingPermissions] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('modules');

  const { data: products } = useProducts();
  const { data: userProductAccess } = useUserProductAccess(selectedUser?.id || null);
  const bulkSetProductAccess = useBulkSetProductAccess();

  const form = useForm<InviteFormData>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      email: '',
      fullName: '',
      password: '',
      role: 'user',
    },
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  // Initialize product access list when products or user product access changes
  useEffect(() => {
    if (products && selectedUser) {
      const accessList: ProductAccessState[] = products.map(product => {
        const existingAccess = userProductAccess?.find(upa => upa.product_id === product.product_id);
        return {
          productId: product.product_id,
          productName: product.product_name,
          canAccess: existingAccess?.can_access ?? false,
        };
      });
      setProductAccessList(accessList);
    }
  }, [products, userProductAccess, selectedUser]);

  const fetchUsers = async () => {
    setLoading(true);
    
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, email, full_name, created_at');

    if (profilesError) {
      toast.error('Failed to fetch users');
      setLoading(false);
      return;
    }

    const { data: roles, error: rolesError } = await supabase
      .from('user_roles')
      .select('user_id, role');

    if (rolesError) {
      toast.error('Failed to fetch user roles');
      setLoading(false);
      return;
    }

    const usersWithRoles: UserWithRole[] = (profiles || []).map((profile) => {
      const userRole = roles?.find(r => r.user_id === profile.id);
      return {
        id: profile.id,
        email: profile.email,
        full_name: profile.full_name,
        role: (userRole?.role as AppRole) || 'user',
        created_at: profile.created_at,
      };
    });

    setUsers(usersWithRoles);
    setLoading(false);
  };

  const fetchUserPermissions = async (userId: string) => {
    setLoadingPermissions(true);
    
    const { data, error } = await supabase
      .from('module_permissions')
      .select('module_name, can_access')
      .eq('user_id', userId);

    if (error) {
      toast.error('Failed to fetch permissions');
      setLoadingPermissions(false);
      return;
    }

    // Create full permissions list with defaults
    const permissions: ModulePermission[] = MODULES.map(module => {
      const existing = data?.find(p => p.module_name === module.name);
      return {
        module_name: module.name,
        can_access: existing?.can_access ?? false,
      };
    });

    setUserPermissions(permissions);
    setLoadingPermissions(false);
  };

  const handleRoleChange = async (userId: string, newRole: AppRole) => {
    const { error } = await supabase
      .from('user_roles')
      .upsert({ user_id: userId, role: newRole }, { onConflict: 'user_id,role' });

    if (error) {
      // Try update instead
      const { error: updateError } = await supabase
        .from('user_roles')
        .update({ role: newRole })
        .eq('user_id', userId);

      if (updateError) {
        toast.error('Failed to update role');
        return;
      }
    }

    toast.success('Role updated successfully');
    fetchUsers();
  };

  const handlePermissionToggle = (moduleName: string, checked: boolean) => {
    setUserPermissions(prev => 
      prev.map(p => 
        p.module_name === moduleName ? { ...p, can_access: checked } : p
      )
    );
  };

  const handleProductAccessToggle = (productId: string, checked: boolean) => {
    setProductAccessList(prev =>
      prev.map(p =>
        p.productId === productId ? { ...p, canAccess: checked } : p
      )
    );
  };

  const savePermissions = async () => {
    if (!selectedUser) return;
    
    setSavingPermissions(true);

    try {
      // Save module permissions
      for (const permission of userPermissions) {
        const { error } = await supabase
          .from('module_permissions')
          .upsert({
            user_id: selectedUser.id,
            module_name: permission.module_name,
            can_access: permission.can_access,
          }, { onConflict: 'user_id,module_name' });

        if (error) {
          toast.error(`Failed to save permission for ${permission.module_name}`);
          setSavingPermissions(false);
          return;
        }
      }

      // Save product access
      await bulkSetProductAccess.mutateAsync({
        userId: selectedUser.id,
        productAccess: productAccessList.map(pa => ({
          productId: pa.productId,
          canAccess: pa.canAccess,
        })),
      });

      toast.success('Permissions saved successfully');
      setSavingPermissions(false);
      setPermissionsDialogOpen(false);
    } catch (error) {
      toast.error('Failed to save permissions');
      setSavingPermissions(false);
    }
  };

  const openPermissionsDialog = (user: UserWithRole) => {
    setSelectedUser(user);
    setActiveTab('modules');
    fetchUserPermissions(user.id);
    setPermissionsDialogOpen(true);
  };

  const handleInviteUser = async (data: InviteFormData) => {
    setIsSubmitting(true);

    try {
      const { data: session } = await supabase.auth.getSession();
      
      const response = await supabase.functions.invoke('admin-create-user', {
        body: {
          email: data.email,
          password: data.password,
          fullName: data.fullName,
          role: data.role,
        },
      });

      if (response.error) {
        toast.error(response.error.message || 'Failed to create user');
        setIsSubmitting(false);
        return;
      }

      if (response.data?.error) {
        toast.error(response.data.error);
        setIsSubmitting(false);
        return;
      }

      toast.success('User created successfully');
      form.reset();
      setInviteDialogOpen(false);
      fetchUsers();
    } catch (error: any) {
      toast.error(error.message || 'Failed to create user');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRoleBadge = (role: AppRole) => {
    switch (role) {
      case 'super_admin':
        return <Badge className="bg-primary text-primary-foreground">Super Admin</Badge>;
      case 'admin':
        return <Badge variant="secondary">Admin</Badge>;
      default:
        return <Badge variant="outline">User</Badge>;
    }
  };

  return (
    <AppLayout
      headerContent={
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/admin')}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="font-display font-semibold text-foreground">User Management</h1>
            <p className="text-sm text-muted-foreground">Manage users and their access permissions</p>
          </div>
        </div>
      }
      headerActions={
        <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add User
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New User</DialogTitle>
              <DialogDescription>Create a new user account with specified role</DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleInviteUser)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter full name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter email address" type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter password" type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Role</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="user">User</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="super_admin">Super Admin</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Create User
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <span className="text-2xl font-bold">{users.length}</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Super Admins</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                <span className="text-2xl font-bold">{users.filter(u => u.role === 'super_admin').length}</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Regular Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-muted-foreground" />
                <span className="text-2xl font-bold">{users.filter(u => u.role === 'user').length}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Users</CardTitle>
            <CardDescription>View and manage all users in the system</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.full_name || '-'}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Select
                          value={user.role}
                          onValueChange={(value) => handleRoleChange(user.id, value as AppRole)}
                        >
                          <SelectTrigger className="w-[140px]">
                            <SelectValue>{getRoleBadge(user.role)}</SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="user">User</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="super_admin">Super Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>{new Date(user.created_at).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openPermissionsDialog(user)}
                          disabled={user.role === 'super_admin'}
                        >
                          <Settings2 className="h-4 w-4 mr-2" />
                          Permissions
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Permissions Dialog */}
      <Dialog open={permissionsDialogOpen} onOpenChange={setPermissionsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>User Permissions</DialogTitle>
            <DialogDescription>
              Configure access for {selectedUser?.full_name || selectedUser?.email}
            </DialogDescription>
          </DialogHeader>
          {loadingPermissions ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="modules" className="gap-2">
                  <Settings2 className="h-4 w-4" />
                  Modules
                </TabsTrigger>
                <TabsTrigger value="products" className="gap-2">
                  <Package className="h-4 w-4" />
                  Products
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="modules" className="mt-4">
                <div className="space-y-6 max-h-[350px] overflow-y-auto">
                  {['General', 'Product Program Decisions', 'Admin'].map((group) => {
                    const groupModules = MODULES.filter(m => m.group === group);
                    if (groupModules.length === 0) return null;
                    
                    return (
                      <div key={group} className="space-y-3">
                        <h4 className="text-sm font-semibold text-muted-foreground border-b pb-1">{group}</h4>
                        <div className="space-y-3 pl-2">
                          {groupModules.map((module) => {
                            const permission = userPermissions.find(p => p.module_name === module.name);
                            return (
                              <div key={module.name} className="flex items-center justify-between">
                                <span className="text-sm">{module.label}</span>
                                <Switch
                                  checked={permission?.can_access ?? false}
                                  onCheckedChange={(checked) => handlePermissionToggle(module.name, checked)}
                                />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </TabsContent>
              
              <TabsContent value="products" className="mt-4">
                <div className="space-y-4 max-h-[350px] overflow-y-auto">
                  <p className="text-sm text-muted-foreground">
                    Select which products this user can access. They will only see cases and PPDs for these products.
                  </p>
                  {productAccessList.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No products available. Add products in Master Data first.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {productAccessList.map((product) => (
                        <div key={product.productId} className="flex items-center space-x-3 p-3 rounded-lg border bg-card">
                          <Checkbox
                            id={`product-${product.productId}`}
                            checked={product.canAccess}
                            onCheckedChange={(checked) => handleProductAccessToggle(product.productId, checked === true)}
                          />
                          <label
                            htmlFor={`product-${product.productId}`}
                            className="text-sm font-medium leading-none cursor-pointer flex-1"
                          >
                            {product.productName}
                          </label>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPermissionsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={savePermissions} disabled={savingPermissions}>
              {savingPermissions ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Save Permissions
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
