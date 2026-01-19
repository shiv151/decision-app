import { useNavigate } from 'react-router-dom';
import { 
  Database, 
  BarChart3, 
  Shield, 
  Link2, 
  Package, 
  Layers,
  ArrowRight,
  Settings2,
  ClipboardCheck,
  Rocket,
  FileText,
  Globe,
  Link as LinkIcon,
  Settings,
  Users
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useDataSources, useIndicators } from '@/hooks/useDataSources';
import { usePolicies } from '@/hooks/usePolicies';
import { useProducts, useAllPrograms } from '@/hooks/useProductMaster';
import { usePPDsForReview, usePPDsForPublish } from '@/hooks/usePPDGovernance';
import { cn } from '@/lib/utils';

interface MasterCard {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  href: string;
  category: 'data' | 'policy' | 'product' | 'governance';
  countKey: string;
  showCount?: boolean; // Whether to show count in summary stats
  superAdminOnly?: boolean; // Only visible to super admins
}

const masterCards: MasterCard[] = [
  {
    id: 'data-sources',
    title: 'Data Source Master',
    description: 'Manage data source definitions, levels, and instance configurations',
    icon: Database,
    href: '/admin/data-sources',
    category: 'data',
    countKey: 'dataSources',
    showCount: true,
  },
  {
    id: 'indicators',
    title: 'Indicator Master',
    description: 'View and manage indicators linked to each data source',
    icon: BarChart3,
    href: '/admin/indicators',
    category: 'data',
    countKey: 'indicators',
    showCount: true,
  },
  {
    id: 'doc-mappings',
    title: 'Document Mapping',
    description: 'Configure document requirements for each data source',
    icon: FileText,
    href: '/admin/doc-mappings',
    category: 'data',
    countKey: 'docMappings',
    showCount: false,
  },
  {
    id: 'api-master',
    title: 'API Master',
    description: 'Define API configurations with request/response structures',
    icon: Globe,
    href: '/admin/api-master',
    category: 'data',
    countKey: 'apis',
    showCount: false,
  },
  {
    id: 'api-mappings',
    title: 'API Mapping',
    description: 'Link APIs to data sources',
    icon: LinkIcon,
    href: '/admin/api-mappings',
    category: 'data',
    countKey: 'apiMappings',
    showCount: false,
  },
  {
    id: 'api-params',
    title: 'API Parameters',
    description: 'Configure request parameters for each API',
    icon: Settings,
    href: '/admin/api-params',
    category: 'data',
    countKey: 'apiParams',
    showCount: false,
  },
  {
    id: 'policies',
    title: 'Policy Master',
    description: 'Manage policy definitions, dimensions, and types',
    icon: Shield,
    href: '/admin/policies',
    category: 'policy',
    countKey: 'policies',
    showCount: true,
  },
  {
    id: 'policy-indicators',
    title: 'Policy Indicators',
    description: 'Configure indicator mappings and rules for each policy',
    icon: Link2,
    href: '/admin/policy-indicators',
    category: 'policy',
    countKey: 'policyIndicators',
    showCount: false,
  },
  {
    id: 'products',
    title: 'Product Master',
    description: 'Manage product definitions, types, and configurations',
    icon: Package,
    href: '/admin/products',
    category: 'product',
    countKey: 'products',
    showCount: true,
  },
  {
    id: 'programs',
    title: 'Program Master',
    description: 'Manage programs linked to products with assessment rules',
    icon: Layers,
    href: '/admin/programs',
    category: 'product',
    countKey: 'programs',
    showCount: true,
  },
];

const governanceCards: MasterCard[] = [
  {
    id: 'users',
    title: 'User Management',
    description: 'Manage users, roles, and module access permissions',
    icon: Users,
    href: '/admin/users',
    category: 'governance',
    countKey: 'users',
    superAdminOnly: true,
  },
  {
    id: 'org-setup',
    title: 'Org Setup',
    description: 'Configure organization branding, logo, and colors for documents',
    icon: Settings2,
    href: '/admin/org-setup',
    category: 'governance',
    countKey: 'orgSetup',
    superAdminOnly: true,
  },
  {
    id: 'review-queue',
    title: 'Review Queue',
    description: 'Review and approve pending PPD submissions',
    icon: ClipboardCheck,
    href: '/admin/review-queue',
    category: 'governance',
    countKey: 'pendingReview',
  },
  {
    id: 'publish-queue',
    title: 'Publish Queue',
    description: 'Publish approved PPDs to production',
    icon: Rocket,
    href: '/admin/publish-queue',
    category: 'governance',
    countKey: 'readyToPublish',
  },
];

const categoryStyles = {
  data: 'border-l-accent hover:bg-accent/5',
  policy: 'border-l-primary hover:bg-primary/5',
  product: 'border-l-success hover:bg-success/5',
  governance: 'border-l-warning hover:bg-warning/5',
};

const categoryLabels = {
  data: { label: 'Data Foundation', color: 'bg-accent/10 text-accent' },
  policy: { label: 'Policy Configuration', color: 'bg-primary/10 text-primary' },
  product: { label: 'Product Configuration', color: 'bg-success/10 text-success' },
  governance: { label: 'Governance & Workflow', color: 'bg-warning/10 text-warning' },
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { isSuperAdmin } = useAuth();
  
  const { data: dataSources } = useDataSources();
  const { data: indicators } = useIndicators();
  const { data: policies } = usePolicies();
  const { data: products } = useProducts();
  const { data: programs } = useAllPrograms();
  const { data: pendingReview } = usePPDsForReview();
  const { data: readyToPublish } = usePPDsForPublish();

  const counts: Record<string, number> = {
    dataSources: dataSources?.length || 0,
    indicators: indicators?.length || 0,
    docMappings: 0,
    apis: 0,
    apiMappings: 0,
    apiParams: 0,
    policies: policies?.length || 0,
    policyIndicators: 0,
    products: products?.length || 0,
    programs: programs?.length || 0,
    pendingReview: pendingReview?.length || 0,
    readyToPublish: readyToPublish?.length || 0,
  };

  const groupedCards = {
    data: masterCards.filter(c => c.category === 'data'),
    policy: masterCards.filter(c => c.category === 'policy'),
    product: masterCards.filter(c => c.category === 'product'),
  };

  return (
    <AppLayout
      headerContent={
        <div className="flex items-center gap-3">
          <Settings2 className="h-6 w-6 text-primary" />
          <h1 className="font-display font-semibold">Admin - Master Data Management</h1>
        </div>
      }
    >
      <div className="space-y-8">
        {/* Governance Section - Highlight at top */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Badge className={categoryLabels.governance.color}>
              {categoryLabels.governance.label}
            </Badge>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {governanceCards
              .filter(card => !card.superAdminOnly || isSuperAdmin)
              .map(card => (
              <Card
                key={card.id}
                onClick={() => navigate(card.href)}
                className={cn(
                  "cursor-pointer transition-all duration-200 border-l-4",
                  categoryStyles[card.category]
                )}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-warning/10">
                        <card.icon className="h-5 w-5 text-warning" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{card.title}</CardTitle>
                        <Badge variant={counts[card.countKey] > 0 ? "destructive" : "muted"} className="mt-1">
                          {counts[card.countKey]} pending
                        </Badge>
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription>{card.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Summary Stats - Only show cards with showCount: true */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {masterCards.filter(card => card.showCount).map(card => (
            <div 
              key={card.id}
              className="p-4 rounded-lg border border-border bg-card text-center cursor-pointer hover:bg-accent/5"
              onClick={() => navigate(card.href)}
            >
              <p className="text-2xl font-bold text-foreground">
                {counts[card.countKey]}
              </p>
              <p className="text-xs text-muted-foreground mt-1 truncate">
                {card.title.replace(' Master', '').replace(' Mapping', '')}
              </p>
            </div>
          ))}
        </div>

        {/* Data Foundation */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Badge className={categoryLabels.data.color}>
              {categoryLabels.data.label}
            </Badge>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groupedCards.data.map(card => (
              <Card
                key={card.id}
                onClick={() => navigate(card.href)}
                className={cn(
                  "cursor-pointer transition-all duration-200 border-l-4",
                  categoryStyles[card.category]
                )}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-accent/10">
                        <card.icon className="h-5 w-5 text-accent" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{card.title}</CardTitle>
                        {card.showCount && (
                          <Badge variant="muted" className="mt-1">
                            {counts[card.countKey]} records
                          </Badge>
                        )}
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription>{card.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Policy Configuration */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Badge className={categoryLabels.policy.color}>
              {categoryLabels.policy.label}
            </Badge>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {groupedCards.policy.map(card => (
              <Card
                key={card.id}
                onClick={() => navigate(card.href)}
                className={cn(
                  "cursor-pointer transition-all duration-200 border-l-4",
                  categoryStyles[card.category]
                )}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <card.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{card.title}</CardTitle>
                        {card.showCount && (
                          <Badge variant="muted" className="mt-1">
                            {counts[card.countKey]} records
                          </Badge>
                        )}
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription>{card.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Product Configuration */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Badge className={categoryLabels.product.color}>
              {categoryLabels.product.label}
            </Badge>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {groupedCards.product.map(card => (
              <Card
                key={card.id}
                onClick={() => navigate(card.href)}
                className={cn(
                  "cursor-pointer transition-all duration-200 border-l-4",
                  categoryStyles[card.category]
                )}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-success/10">
                        <card.icon className="h-5 w-5 text-success" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{card.title}</CardTitle>
                        {card.showCount && (
                          <Badge variant="muted" className="mt-1">
                            {counts[card.countKey]} records
                          </Badge>
                        )}
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription>{card.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
