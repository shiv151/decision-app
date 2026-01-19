import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { StepIndicator } from '@/components/decision-app/StepIndicator';
import { BasicDetailsStep } from '@/components/decision-app/BasicDetailsStep';
import { PolicySelectionStep } from '@/components/decision-app/PolicySelectionStep';
import { DataSourcesStep } from '@/components/decision-app/DataSourcesStep';
import { ReviewStep } from '@/components/decision-app/ReviewStep';
import { DecisionType, Policy, StakeholderConfig, CollateralConfig } from '@/types/vdi';
import { useCreateProductProgramDecision, useProductProgramDecision, useUpdateProductProgramDecision } from '@/hooks/useProductProgramDecisions';
import { useSubmitForReview } from '@/hooks/usePPDGovernance';
import { toast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const steps = [
  { id: 1, title: 'Basic Details', description: 'Name & type' },
  { id: 2, title: 'Policies', description: 'Select rules' },
  { id: 3, title: 'Data Sources', description: 'Configure inputs' },
  { id: 4, title: 'Review', description: 'Save & launch' },
];

export interface AppData {
  name: string;
  description: string;
  decisionType: DecisionType;
  stakeholderConfig: StakeholderConfig;
  collateralConfig: CollateralConfig;
  productId: string | null;
  programId: string | null;
  customProductName: string | null;
  customProgramName: string | null;
  ppdCode: string;
}

export default function DecisionAppCreate() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;
  
  const [currentStep, setCurrentStep] = useState(1);
  const [appData, setAppData] = useState<AppData>({
    name: '',
    description: '',
    decisionType: 'ipa',
    stakeholderConfig: { allowMultiple: true },
    collateralConfig: { required: false, allowMultiple: false },
    productId: null,
    programId: null,
    customProductName: null,
    customProgramName: null,
    ppdCode: '',
  });
  const [selectedPolicies, setSelectedPolicies] = useState<Policy[]>([]);
  const [configuredDataSourceIds, setConfiguredDataSourceIds] = useState<string[]>([]);
  const [isInitialized, setIsInitialized] = useState(!isEditMode);

  // Fetch existing PPD data in edit mode
  const { data: existingPPD, isLoading: ppdLoading } = useProductProgramDecision(id || null);
  const createPPD = useCreateProductProgramDecision();
  const updatePPD = useUpdateProductProgramDecision();
  const submitForReview = useSubmitForReview();

  // Initialize form data from existing PPD
  useEffect(() => {
    if (isEditMode && existingPPD && !isInitialized) {
      setAppData({
        name: existingPPD.name,
        description: existingPPD.description || '',
        decisionType: existingPPD.decision_type as DecisionType,
        stakeholderConfig: { 
          allowMultiple: existingPPD.allow_multiple_stakeholders,
          maxCount: existingPPD.max_stakeholders || undefined,
        },
        collateralConfig: { 
          required: existingPPD.collateral_required,
          allowMultiple: existingPPD.allow_multiple_collaterals,
          maxCount: existingPPD.max_collaterals || undefined,
        },
        productId: existingPPD.product_id,
        programId: existingPPD.program_id,
        customProductName: existingPPD.custom_product_name,
        customProgramName: existingPPD.custom_program_name,
        ppdCode: existingPPD.ppd_code || '',
      });

      // Initialize selected policies
      if (existingPPD.ppd_policies) {
        const policies: Policy[] = existingPPD.ppd_policies.map((p: any) => ({
          id: p.id,
          name: p.policy_name,
          category: p.policy_category as Policy['category'],
          description: p.policy_description || '',
          dataSources: [],
          indicators: [],
        }));
        setSelectedPolicies(policies);
      }

      // Initialize data source IDs
      if (existingPPD.ppd_data_sources) {
        const dsIds = existingPPD.ppd_data_sources.map((ds: any) => ds.data_source_id);
        setConfiguredDataSourceIds(dsIds);
      }

      setIsInitialized(true);
    }
  }, [isEditMode, existingPPD, isInitialized]);

  const handleBasicDetailsNext = (data: AppData) => {
    setAppData(data);
    setCurrentStep(2);
  };

  const handlePolicyNext = (policies: Policy[]) => {
    setSelectedPolicies(policies);
    setCurrentStep(3);
  };

  const handleDataSourcesNext = (dataSourceIds: string[]) => {
    setConfiguredDataSourceIds(dataSourceIds);
    setCurrentStep(4);
  };

  const handleSave = async () => {
    try {
      const ppdData = {
        name: appData.name,
        description: appData.description,
        decisionType: appData.decisionType,
        allowMultipleStakeholders: appData.stakeholderConfig.allowMultiple,
        maxStakeholders: appData.stakeholderConfig.maxCount,
        collateralRequired: appData.collateralConfig.required,
        allowMultipleCollaterals: appData.collateralConfig.allowMultiple,
        maxCollaterals: appData.collateralConfig.maxCount,
        productId: appData.productId,
        programId: appData.programId,
        customProductName: appData.customProductName,
        customProgramName: appData.customProgramName,
        ppdCode: appData.ppdCode,
        policies: selectedPolicies.map(p => ({
          name: p.name,
          category: p.category,
          description: p.description,
        })),
        dataSourceIds: configuredDataSourceIds,
      };

      let ppdId: string;

      if (isEditMode && id) {
        // Update existing PPD
        await updatePPD.mutateAsync({ ...ppdData, id });
        ppdId = id;

        // Submit for review as an edit
        await submitForReview.mutateAsync({
          ppdId,
          changeType: 'edit',
          changeSummary: 'PPD configuration updated',
        });

        toast({
          title: "Changes Submitted for Review",
          description: `${appData.name} changes have been submitted for review.`,
        });
      } else {
        // Create new PPD
        const ppd = await createPPD.mutateAsync(ppdData);
        ppdId = ppd.id;

        // Submit for review as create
        await submitForReview.mutateAsync({
          ppdId,
          changeType: 'create',
        });

        toast({
          title: "Submitted for Review",
          description: `${appData.name} has been submitted for review.`,
        });
      }

      navigate('/admin/review-queue');
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: "Error",
        description: "Failed to save product program decision. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCreateTestCase = () => {
    toast({
      title: "Creating Test Case",
      description: "Redirecting to case creation...",
    });
    navigate('/cases/create');
  };

  const handleBackFromBasicDetails = () => {
    if (isEditMode && id) {
      navigate(`/apps/${id}`);
    } else {
      navigate('/');
    }
  };

  // Show loading state while fetching PPD data in edit mode
  if (isEditMode && ppdLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-3 text-muted-foreground">Loading Product Program Decision...</span>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        <StepIndicator steps={steps} currentStep={currentStep} />
        
        {currentStep === 1 && (
          <BasicDetailsStep 
            onNext={handleBasicDetailsNext} 
            onBack={handleBackFromBasicDetails}
            initialData={isInitialized ? appData : undefined}
            isEditMode={isEditMode}
          />
        )}
        
        {currentStep === 2 && (
          <PolicySelectionStep
            onNext={handlePolicyNext}
            onBack={() => setCurrentStep(1)}
            initialSelectedPolicies={selectedPolicies}
          />
        )}
        
        {currentStep === 3 && (
          <DataSourcesStep
            policies={selectedPolicies}
            onNext={handleDataSourcesNext}
            onBack={() => setCurrentStep(2)}
          />
        )}
        
        {currentStep === 4 && (
          <ReviewStep
            appData={appData}
            policies={selectedPolicies}
            dataSourceIds={configuredDataSourceIds}
            onBack={() => setCurrentStep(3)}
            onSave={handleSave}
            onCreateTestCase={handleCreateTestCase}
          />
        )}
      </div>
    </AppLayout>
  );
}
