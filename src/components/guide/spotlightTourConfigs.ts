import { SpotlightTourConfig } from './SpotlightTour';

export const spotlightTourConfigs: Record<string, SpotlightTourConfig> = {
  '/': {
    pageTitle: 'Dashboard Tour',
    steps: [
      {
        target: '[data-tour="dashboard-stats"]',
        title: 'Dashboard Overview',
        description: 'This section shows key metrics at a glance - total cases, approval rates, and pending items. Numbers update in real-time as you process cases.',
        placement: 'bottom',
      },
      {
        target: '[data-tour="quick-actions"]',
        title: 'Quick Actions',
        description: 'Start common tasks instantly. Create new cases, upload data, or jump to frequently used features without navigating through menus.',
        tip: 'Use keyboard shortcuts for even faster access.',
        placement: 'bottom',
      },
      {
        target: '[data-tour="recent-cases"]',
        title: 'Recent Cases',
        description: 'Your most recently accessed cases appear here. Click any row to jump directly to that case for quick follow-up.',
        placement: 'left',
      },
      {
        target: '[data-tour="notifications"]',
        title: 'Notifications',
        description: 'Background imports and system alerts appear here. You can continue working while imports process - check back for completion status.',
        placement: 'left',
      },
      {
        target: 'nav a[href="/"]',
        title: 'Navigation Sidebar',
        description: 'Access all main sections from here. The sidebar can be collapsed to save space. Hover over icons to see labels when collapsed.',
        tip: 'Use the arrow button to toggle sidebar visibility.',
        placement: 'right',
      },
    ],
  },

  '/apps': {
    pageTitle: 'PPD Management Tour',
    steps: [
      {
        target: '[data-tour="ppd-create"]',
        title: 'Create New PPD',
        description: 'Click here to start the PPD creation wizard. You\'ll configure products, programs, data sources, and policies step by step.',
        placement: 'bottom',
      },
      {
        target: '[data-tour="ppd-filters"]',
        title: 'Filter & Search',
        description: 'Quickly find PPDs by status (Draft, Active, Pending Review) or search by name. Use these filters to focus on specific items.',
        placement: 'bottom',
      },
      {
        target: '[data-tour="ppd-list"]',
        title: 'PPD Cards',
        description: 'Each card represents a Product Program Decision. View status, linked product/program, and click to see full details or make edits.',
        tip: 'Only "Active" PPDs can be used to create new cases.',
        placement: 'top',
      },
    ],
  },

  '/cases': {
    pageTitle: 'Case Management Tour',
    steps: [
      {
        target: '[data-tour="case-create"]',
        title: 'Create New Case',
        description: 'Start a new application here. You\'ll first select which PPD applies, then the system auto-generates a Case ID for you.',
        placement: 'bottom',
      },
      {
        target: '[data-tour="case-filters"]',
        title: 'Filter Cases',
        description: 'Filter by status, date range, or search by Case ID. Use these to quickly find cases that need your attention.',
        tip: 'Filter by "In Progress" to see cases awaiting your action.',
        placement: 'bottom',
      },
      {
        target: '[data-tour="case-table"]',
        title: 'Case List',
        description: 'View all cases with key information. Click any row to open the full case details and 360° view.',
        placement: 'top',
      },
    ],
  },

  '/admin': {
    pageTitle: 'Admin Dashboard Tour',
    steps: [
      {
        target: '[data-tour="admin-nav"]',
        title: 'Admin Navigation',
        description: 'Access all configuration areas from here - Master Data (Indicators, Policies, Products), User Management, and more.',
        placement: 'right',
      },
      {
        target: '[data-tour="master-data"]',
        title: 'Master Data Section',
        description: 'Configure the core building blocks: Indicators define what data to collect, Policies define the rules, Products & Programs define your offerings.',
        placement: 'bottom',
      },
    ],
  },

  '/admin/indicator-master': {
    pageTitle: 'Indicator Master Tour',
    steps: [
      {
        target: '[data-tour="add-record"]',
        title: 'Add New Indicator',
        description: 'Create a new data indicator. Each indicator defines a data point to collect - like Credit Score, Income, or Age.',
        placement: 'bottom',
      },
      {
        target: '[data-tour="excel-manager"]',
        title: 'Excel Import/Export',
        description: 'Bulk import indicators from Excel or export current data. Download the template first to see the required format.',
        tip: 'Imports can run in the background while you continue working.',
        placement: 'bottom',
      },
      {
        target: '[data-tour="data-table"]',
        title: 'Indicator List',
        description: 'View and manage all indicators. Click row actions to edit or delete. Use column headers to sort.',
        placement: 'top',
      },
    ],
  },

  '/admin/policy-master': {
    pageTitle: 'Policy Master Tour',
    steps: [
      {
        target: '[data-tour="add-record"]',
        title: 'Add New Policy',
        description: 'Create a business rule policy. Policies evaluate case data and produce outcomes (pass, fail, refer).',
        placement: 'bottom',
      },
      {
        target: '[data-tour="data-table"]',
        title: 'Policy List',
        description: 'All policies with their dimension, type, and status. Click to edit details or navigate to Policy Indicators to configure rules.',
        tip: 'Use Policy Indicators page to link indicators and define evaluation logic.',
        placement: 'top',
      },
    ],
  },

  '/admin/policy-indicators': {
    pageTitle: 'Policy Indicators Tour',
    steps: [
      {
        target: '[data-tour="add-record"]',
        title: 'Add Mapping',
        description: 'Link an indicator to a policy with a rule. Define the operator (=, >, <), value, and what happens if the rule fails.',
        placement: 'bottom',
      },
      {
        target: '[data-tour="policy-filter"]',
        title: 'Filter by Policy',
        description: 'Focus on mappings for a specific policy. This helps when configuring complex policies with many indicators.',
        placement: 'bottom',
      },
      {
        target: '[data-tour="data-table"]',
        title: 'Mappings Table',
        description: 'View all policy-indicator mappings. Each row shows the rule definition - which indicator, what operator, and the threshold value.',
        placement: 'top',
      },
    ],
  },

  '/admin/products': {
    pageTitle: 'Product Master Tour',
    steps: [
      {
        target: '[data-tour="add-record"]',
        title: 'Add Product',
        description: 'Create a new lending product. Define amount limits, tenure ranges, interest rates, and whether collateral is required.',
        placement: 'bottom',
      },
      {
        target: '[data-tour="data-table"]',
        title: 'Product List',
        description: 'All configured products. The product code should match your core banking system for integration.',
        tip: 'Products marked as "Secured" will require collateral during case creation.',
        placement: 'top',
      },
    ],
  },

  '/admin/programs': {
    pageTitle: 'Program Master Tour',
    steps: [
      {
        target: '[data-tour="add-record"]',
        title: 'Add Program',
        description: 'Create an assessment program for a product. Programs define how applications are evaluated - risk parameters, data requirements, and decision logic.',
        placement: 'bottom',
      },
      {
        target: '[data-tour="data-table"]',
        title: 'Program List',
        description: 'Programs linked to their parent products. One product can have multiple programs (e.g., Standard vs Express assessment).',
        tip: 'Set one program as default for streamlined case creation.',
        placement: 'top',
      },
    ],
  },

  '/admin/user-management': {
    pageTitle: 'User Management Tour',
    steps: [
      {
        target: '[data-tour="add-user"]',
        title: 'Create User',
        description: 'Add new users to the system. Assign roles (Super Admin, Admin, User) and configure product access.',
        placement: 'bottom',
      },
      {
        target: '[data-tour="user-table"]',
        title: 'User List',
        description: 'Manage existing users. Click to edit roles, permissions, or product access. Follow least-privilege principle.',
        placement: 'top',
      },
    ],
  },
};

export function getSpotlightTourConfig(pathname: string): SpotlightTourConfig | null {
  // Exact match first
  if (spotlightTourConfigs[pathname]) {
    return spotlightTourConfigs[pathname];
  }
  
  // Check for dynamic routes
  const pathParts = pathname.split('/').filter(Boolean);
  
  // Handle case details pages
  if (pathParts[0] === 'cases' && pathParts.length >= 2 && pathParts[1] !== 'create') {
    return {
      pageTitle: 'Case Details Tour',
      steps: [
        {
          target: '[data-tour="case-header"]',
          title: 'Case Information',
          description: 'View the Case ID, reference name, and current status. Primary actions like Assess/Re-Assess are available here.',
          placement: 'bottom',
        },
        {
          target: '[data-tour="data-sources-panel"]',
          title: 'Data Sources',
          description: 'All data sources required for this case. Green checkmarks indicate completed sources. Click to view or input data.',
          tip: 'Complete all required sources before running assessment.',
          placement: 'right',
        },
        {
          target: '[data-tour="case-tabs"]',
          title: 'Case Views',
          description: 'Switch between views: Case 360 (overview), Compliance 360 (KYC/AML), Analytics (metrics), and Credit Appraisal Note.',
          placement: 'bottom',
        },
        {
          target: '[data-tour="assess-button"]',
          title: 'Run Assessment',
          description: 'Click to evaluate all policies against collected data. The decision engine produces a final recommendation.',
          placement: 'bottom',
        },
      ],
    };
  }

  // Handle case create
  if (pathname === '/cases/create') {
    return {
      pageTitle: 'Create Case Tour',
      steps: [
        {
          target: '[data-tour="ppd-select"]',
          title: 'Select PPD',
          description: 'Choose which Product Program Decision applies. Only active, published PPDs are shown. This determines data requirements.',
          placement: 'bottom',
        },
        {
          target: '[data-tour="case-id"]',
          title: 'Auto-Generated Case ID',
          description: 'The system automatically generates a unique Case ID when you select a PPD. No manual entry needed.',
          placement: 'bottom',
        },
        {
          target: '[data-tour="case-form"]',
          title: 'Case Details',
          description: 'Fill in the reference name and other required fields. The form adapts based on PPD configuration.',
          placement: 'top',
        },
      ],
    };
  }

  return null;
}
