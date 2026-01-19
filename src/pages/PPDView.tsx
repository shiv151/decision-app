import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Settings, FileStack, Database, Shield, Zap, Clock, Users, Building2, Plus } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const decisionTypeLabels: Record<string, string> = {
  ftr: 'FTR / Gatekeeping',
  ipa: 'In-Principle Approval',
  approval: 'Approval / Rejection',
};

export default function PPDView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: ppd, isLoading, error } = useQuery({
    queryKey: ['ppd', id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from('product_program_decisions')
        .select(`
          *,
          ppd_policies (*),
          ppd_data_sources (
            *,
            data_source_master (*)
          ),
          product_master (*),
          program_master (*)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: cases } = useQuery({
    queryKey: ['ppd-cases', id],
    queryFn: async () => {
      if (!id) return [];
      const { data, error } = await supabase
        .from('cases')
        .select('*')
        .eq('ppd_id', id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <AppLayout
        headerContent={
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/apps')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="font-display font-semibold">Loading...</h1>
          </div>
        }
      >
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (error || !ppd) {
    return (
      <AppLayout
        headerContent={
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/apps')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="font-display font-semibold">Error</h1>
          </div>
        }
      >
        <div className="text-center py-12">
          <p className="text-destructive">Failed to load Product Program Decision.</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate('/apps')}>
            Back to List
          </Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      headerContent={
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/apps')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="font-display font-semibold">{ppd.name}</h1>
            <p className="text-sm text-muted-foreground">{ppd.ppd_code || 'No code'}</p>
          </div>
        </div>
      }
      headerActions={
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => navigate(`/apps/${id}/edit`)}>
            <Settings className="h-4 w-4 mr-2" />
            Edit Configuration
          </Button>
          <Button variant="hero" onClick={() => navigate(`/cases/create?ppd=${id}`)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Case
          </Button>
        </div>
      }
    >
      {/* Status and Type Badges */}
      <div className="flex items-center gap-3 mb-6">
        <Badge variant={ppd.status === 'active' ? 'success' : 'muted'}>
          {ppd.status === 'active' ? 'Active' : ppd.status === 'draft' ? 'Draft' : 'Archived'}
        </Badge>
        <Badge variant="outline">
          {decisionTypeLabels[ppd.decision_type] || ppd.decision_type}
        </Badge>
        {ppd.collateral_required && (
          <Badge variant="secondary">Collateral Required</Badge>
        )}
      </div>

      {/* Description */}
      {ppd.description && (
        <p className="text-muted-foreground mb-6">{ppd.description}</p>
      )}

      {/* Stats Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Policies
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{ppd.ppd_policies?.length || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              Data Sources
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{ppd.ppd_data_sources?.length || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <FileStack className="h-4 w-4" />
              Cases
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{cases?.length || 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Max Stakeholders
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{ppd.max_stakeholders || 'Unlimited'}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for Details */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="policies">Policies ({ppd.ppd_policies?.length || 0})</TabsTrigger>
          <TabsTrigger value="data-sources">Data Sources ({ppd.ppd_data_sources?.length || 0})</TabsTrigger>
          <TabsTrigger value="cases">Recent Cases</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Product & Program Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  Product & Program
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Product</p>
                  <p className="font-medium">
                    {ppd.product_master?.product_name || ppd.custom_product_name || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Program</p>
                  <p className="font-medium">
                    {ppd.program_master?.program_name || ppd.custom_program_name || 'Not specified'}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Configuration */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Settings className="h-5 w-5 text-primary" />
                  Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Multiple Stakeholders</span>
                  <Badge variant={ppd.allow_multiple_stakeholders ? 'success' : 'muted'}>
                    {ppd.allow_multiple_stakeholders ? 'Yes' : 'No'}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Collateral Required</span>
                  <Badge variant={ppd.collateral_required ? 'success' : 'muted'}>
                    {ppd.collateral_required ? 'Yes' : 'No'}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Multiple Collaterals</span>
                  <Badge variant={ppd.allow_multiple_collaterals ? 'success' : 'muted'}>
                    {ppd.allow_multiple_collaterals ? 'Yes' : 'No'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="policies">
          <Card>
            <CardHeader>
              <CardTitle>Configured Policies</CardTitle>
              <CardDescription>
                Policies that will be evaluated for cases using this PPD
              </CardDescription>
            </CardHeader>
            <CardContent>
              {ppd.ppd_policies && ppd.ppd_policies.length > 0 ? (
                <div className="space-y-3">
                  {ppd.ppd_policies.map((policy: any) => (
                    <div 
                      key={policy.id} 
                      className="flex items-center justify-between p-4 rounded-lg border border-border bg-secondary/30"
                    >
                      <div>
                        <p className="font-medium">{policy.policy_name}</p>
                        {policy.policy_description && (
                          <p className="text-sm text-muted-foreground">{policy.policy_description}</p>
                        )}
                      </div>
                      <Badge variant="outline">{policy.policy_category}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">No policies configured</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data-sources">
          <Card>
            <CardHeader>
              <CardTitle>Required Data Sources</CardTitle>
              <CardDescription>
                Data sources needed for case processing
              </CardDescription>
            </CardHeader>
            <CardContent>
              {ppd.ppd_data_sources && ppd.ppd_data_sources.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {ppd.ppd_data_sources.map((ds: any) => (
                    <div 
                      key={ds.id} 
                      className="p-4 rounded-lg border border-border bg-secondary/30"
                    >
                      <p className="font-medium">{ds.data_source_id?.replace(/_/g, ' ')}</p>
                      {ds.data_source_master && (
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline" className="text-xs">
                            {ds.data_source_master.level}
                          </Badge>
                          <Badge variant="muted" className="text-xs">
                            {ds.data_source_master.data_source_group}
                          </Badge>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">No data sources configured</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cases">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Cases</CardTitle>
                <CardDescription>
                  Cases created using this Product Program Decision
                </CardDescription>
              </div>
              <Button variant="outline" onClick={() => navigate(`/cases?ppd=${id}`)}>
                View All Cases
              </Button>
            </CardHeader>
            <CardContent>
              {cases && cases.length > 0 ? (
                <div className="space-y-3">
                  {cases.map((c: any) => (
                    <div 
                      key={c.id} 
                      className="flex items-center justify-between p-4 rounded-lg border border-border bg-secondary/30 cursor-pointer hover:bg-secondary/50"
                      onClick={() => navigate(`/cases/${c.id}/details`)}
                    >
                      <div>
                        <p className="font-medium">{c.case_id}</p>
                        {c.reference_name && (
                          <p className="text-sm text-muted-foreground">{c.reference_name}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge 
                          variant={c.status === 'completed' ? 'success' : c.status === 'in_progress' ? 'default' : 'muted'}
                        >
                          {c.status}
                        </Badge>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          {new Date(c.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">No cases created yet</p>
                  <Button onClick={() => navigate(`/cases/create?ppd=${id}`)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Case
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AppLayout>
  );
}
