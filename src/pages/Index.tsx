import { useMemo, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useProductProgramDecisions } from '@/hooks/useProductProgramDecisions';
import { useCases } from '@/hooks/useCases';
import { usePPDsForReview, usePPDsForPublish } from '@/hooks/usePPDGovernance';
import { useDataSources, useIndicators } from '@/hooks/useDataSources';
import { usePolicies } from '@/hooks/usePolicies';
import { useProducts, useAllPrograms } from '@/hooks/useProductMaster';
import { DashboardStats } from '@/components/dashboard/DashboardStats';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { RecentCases } from '@/components/dashboard/RecentCases';
import { ReviewNotifications } from '@/components/dashboard/ReviewNotifications';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { ActivePPDs } from '@/components/dashboard/ActivePPDs';
import { DataCoverage } from '@/components/dashboard/DataCoverage';
import { BackgroundImportNotifications } from '@/components/admin/BackgroundImportNotifications';
import { useBackgroundImport } from '@/contexts/BackgroundImportContext';
import { environment } from '../../environment';

// Type declaration for APIGateway from apiGateway.js
declare const APIGateway: any;

export default function Index() {
  const { user, canAccessModule } = useAuth();
  const { data: ppds, isLoading: ppdsLoading } = useProductProgramDecisions();
  const { data: cases, isLoading: casesLoading } = useCases();
  const { data: pendingReviews, isLoading: reviewsLoading } = usePPDsForReview();
  const { data: pendingPublish, isLoading: publishLoading } = usePPDsForPublish();

  // Data coverage hooks
  const { data: dataSources, isLoading: dataSourcesLoading } = useDataSources();
  const { data: indicators, isLoading: indicatorsLoading } = useIndicators();
  const { data: policies, isLoading: policiesLoading } = usePolicies();
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: programs, isLoading: programsLoading } = useAllPrograms();

  const hasReviewAccess = canAccessModule('ppd-review');
  const { imports } = useBackgroundImport();

  // API Gateway test state
  const [apiTestResult, setApiTestResult] = useState<any>(null);
  const [apiTestError, setApiTestError] = useState<string | null>(null);

  // Initialize and test API Gateway on component mount
  useEffect(() => {
    const initAndTestApiGateway = async () => {
      try {
        // Check if APIGateway is available
        if (typeof APIGateway === 'undefined') {
          console.warn('[Index] APIGateway not available - make sure apiGateway.js is loaded');
          setApiTestError('APIGateway not loaded');
          return;
        }

        // Initialize API Gateway instance
        const apiGateway = new APIGateway();

        // Configure the API Gateway
        apiGateway.config({
          logging: true, // Enable logging for debugging
          networkDriver: 'FETCH',
          storage: 'sessionStorage',
          enableStorageEncryption: false
        });

        console.log('[Index] API Gateway initialized successfully');
        console.log('[Index] Testing search API call...');

        // Prepare search parameters
        const searchParams = {
          page: 1,
          limit: 10,
          sortBy: 'created_at',
          sortOrder: 'desc'
        };

        // Prepare headers with user details
        const userDetails = JSON.parse(
          sessionStorage?.getItem('userDetails') || '{}'
        );

        const customHeaders = {
          custom_headers: JSON.stringify({
            'Content-type': 'application/json',
            actor_ref: userDetails?.userId || '',
          }),
          loginid: userDetails?.id || '',
        };

        // Build query string
        const queryString = new URLSearchParams(searchParams as any).toString();
        const endpoint = `/VAHANA-DAMS/dams/v1/assets/search?${queryString}`;

        // Request body
        const requestBody = {
          basicSearchKey: 'test search'
        };

        // Call the search API using doPostByUrl
        const result = await apiGateway.doPostByUrl(
          environment,
          requestBody,
          customHeaders,
          endpoint,
          false, // callbackOrTimeOut
          '', // callbackUid
          true // hasDynamicRouter
        );

        console.log('[Index] API Gateway test successful:', result);
        setApiTestResult(result);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error('[Index] API Gateway test failed:', error);
        setApiTestError(errorMessage);
      }
    };

    // Run the test only in browser environment
    if (typeof window !== 'undefined') {
      initAndTestApiGateway();
    }
  }, []); // Run once on mount

  // Calculate stats
  const stats = useMemo(() => {
    const activeCases = (cases || []).filter(c => c.status === 'in_progress').length;
    const completedCases = (cases || []).filter(c => c.status === 'completed').length;
    const activePPDs = (ppds || []).filter(p => p.status === 'active').length;
    const totalPolicies = (ppds || []).reduce((acc, p) => acc + (p.ppd_policies?.length || 0), 0);

    return {
      totalCases: cases?.length || 0,
      activeCases,
      completedCases,
      pendingReview: (pendingReviews?.length || 0) + (pendingPublish?.length || 0),
      activePPDs,
      totalPolicies,
    };
  }, [cases, ppds, pendingReviews, pendingPublish]);

  // Generate recent activity from cases and PPDs
  const recentActivity = useMemo(() => {
    const activities: Array<{
      id: string;
      type: 'case_created' | 'case_completed' | 'ppd_created' | 'ppd_published' | 'ppd_submitted';
      title: string;
      description: string;
      timestamp: string;
    }> = [];

    // Add case activities
    (cases || []).forEach(caseItem => {
      if (caseItem.status === 'completed' && caseItem.assessed_at) {
        activities.push({
          id: `case-completed-${caseItem.id}`,
          type: 'case_completed',
          title: `Case ${caseItem.case_id} completed`,
          description: caseItem.final_decision || 'Assessment complete',
          timestamp: caseItem.assessed_at,
        });
      } else {
        activities.push({
          id: `case-created-${caseItem.id}`,
          type: 'case_created',
          title: `Case ${caseItem.case_id} created`,
          description: caseItem.reference_name || 'New case',
          timestamp: caseItem.created_at,
        });
      }
    });

    // Add PPD activities
    (ppds || []).forEach(ppd => {
      if (ppd.status === 'active') {
        activities.push({
          id: `ppd-published-${ppd.id}`,
          type: 'ppd_published',
          title: `${ppd.name} published`,
          description: 'Decision app is now active',
          timestamp: ppd.updated_at,
        });
      } else if (ppd.status === 'pending_review') {
        activities.push({
          id: `ppd-submitted-${ppd.id}`,
          type: 'ppd_submitted',
          title: `${ppd.name} submitted for review`,
          description: 'Awaiting approval',
          timestamp: ppd.submitted_at || ppd.updated_at,
        });
      }
    });

    // Sort by timestamp and take most recent
    return activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 8);
  }, [cases, ppds]);

  const isLoading = ppdsLoading || casesLoading;
  const dataCoverageLoading = dataSourcesLoading || indicatorsLoading || policiesLoading || productsLoading || programsLoading;

  return (
    <AppLayout>
      {/* Welcome Message */}
      <div className="mb-8">
        <h2 className="font-display text-2xl font-semibold text-foreground mb-1">
          Welcome back{user?.email ? `, ${user.email.split('@')[0]}` : ''}
        </h2>
        <p className="text-muted-foreground">
          Here's an overview of your lending decisions platform.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Stats Overview */}
          <DashboardStats {...stats} />

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left Column - Quick Actions & Active PPDs */}
            <div className="space-y-6">
              <QuickActions />
              <ActivePPDs ppds={ppds || []} isLoading={ppdsLoading} />
            </div>

            {/* Center Column - Recent Cases & Activity */}
            <div className="space-y-6">
              <RecentCases
                cases={cases || []}
                isLoading={casesLoading}
              />
              <RecentActivity
                activities={recentActivity}
                isLoading={isLoading}
              />
            </div>

            {/* Right Column - Background Imports, Review Notifications & Data Coverage */}
            <div className="space-y-6">
              {imports.length > 0 && <BackgroundImportNotifications />}
              <ReviewNotifications
                pendingReviews={pendingReviews || []}
                pendingPublish={pendingPublish || []}
                isLoading={reviewsLoading || publishLoading}
                hasReviewAccess={hasReviewAccess}
              />
              <DataCoverage
                dataSourcesCount={dataSources?.length || 0}
                indicatorsCount={indicators?.length || 0}
                policiesCount={policies?.length || 0}
                productsCount={products?.length || 0}
                programsCount={programs?.length || 0}
                isLoading={dataCoverageLoading}
              />
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
