import { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Play, Loader2, CheckCircle2, Clock, XCircle, FileJson, Upload, History, Edit2, RotateCcw, ClipboardCheck, RefreshCw, Users, Building2, FolderOpen, Ban, ChevronDown, ChevronRight, Plus, Copy, Trash2, Eye, Shield, BarChart3, FileText, Filter, Save, Download, Gavel, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { Case360Dashboard } from '@/components/case/Case360Dashboard';
import { Compliance360View } from '@/components/case/Compliance360View';
import { AnalyticsView } from '@/components/case/AnalyticsView';
import { CreditAppraisalNote } from '@/components/case/CreditAppraisalNote';
import { IPADecisionView } from '@/components/case/IPADecisionView';
import { DocumentUploadPanel } from '@/components/case/DocumentUploadPanel';
import { ApiInvocationPanel } from '@/components/case/ApiInvocationPanel';
import { IndicatorInputField } from '@/components/case/IndicatorInputField';
import { EditStakeholdersCollateralsDialog } from '@/components/case/EditStakeholdersCollateralsDialog';
import { mockCase, mockRuleOutcomes } from '@/data/mockData';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useCase } from '@/hooks/useCases';
import { useDataSources as useDataSourcesMaster, DataSourceWithRelations } from '@/hooks/useDataSources';
import { usePolicyIndicatorIds } from '@/hooks/usePolicyIndicators';
import { DataSourceStatus, CaseDataSourceInput } from '@/types/case';
import { DataSource } from '@/types/vdi';
import { Switch } from '@/components/ui/switch';
import { useSaveIndicatorValues, useCaseIndicatorValues, useIndicatorChangeLog } from '@/hooks/useCaseIndicators';
import { useCaseDataSourceInstances, useCreateCaseDataSourceInstances, useUpdateInstanceStatus, useAddInstance } from '@/hooks/useCaseDataSourceInstances';
import { useBankConfiguration } from '@/hooks/useBankConfiguration';
import { useCreateAssessmentVersion, useCaseAssessmentVersions } from '@/hooks/useCaseAssessmentVersions';
import { generateCAMPdf, generateAppraisalNotePdf, generateApplicationFormPdf } from '@/lib/pdfGenerator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const statusConfig: Record<DataSourceStatus | 'not_applicable', { icon: React.ElementType; label: string; className: string }> = {
  pending: { icon: Clock, label: 'Pending', className: 'bg-muted text-muted-foreground' },
  input_complete: { icon: CheckCircle2, label: 'Input Complete', className: 'bg-blue-500/10 text-blue-500' },
  processing: { icon: Loader2, label: 'Processing', className: 'bg-yellow-500/10 text-yellow-500' },
  processed: { icon: CheckCircle2, label: 'Processed', className: 'bg-green-500/10 text-green-500' },
  failed: { icon: XCircle, label: 'Failed', className: 'bg-destructive/10 text-destructive' },
  not_applicable: { icon: Ban, label: 'N/A', className: 'bg-muted text-muted-foreground' },
};

const roleLabels: Record<string, string> = {
  applicant: 'Applicant',
  co_applicant: 'Co-Applicant',
  operational_contact: 'Operational Contact',
  others: 'Others',
};

const collateralTypeLabels: Record<string, string> = {
  immovable_property: 'Immovable Property',
  machinery: 'Machinery',
  equipment: 'Equipment',
  stock: 'Stock',
  movable_property: 'Movable Property',
  gold: 'Gold',
  others: 'Others',
};

interface IndicatorHistory {
  value: string;
  changedAt: Date;
  changedBy: string;
}

interface TimelineEvent {
  id: string;
  status: string;
  label: string;
  timestamp: Date;
  description: string;
}

interface SelectedItem {
  dataSource: DataSource;
  entityId?: string;
  entityType: 'case' | 'stakeholder' | 'collateral';
  entityName?: string;
  instanceId: string;
}


export default function CaseDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // Fetch real case data from database
  const { data: caseData, isLoading: caseLoading } = useCase(id || null);
  const { data: allDataSources, isLoading: dsLoading } = useDataSourcesMaster();
  const { indicatorsByDataSource, isLoading: policyIndicatorsLoading } = usePolicyIndicatorIds();
  const { data: savedIndicatorValues } = useCaseIndicatorValues(id || null);
  const { data: dbInstances, isLoading: instancesLoading } = useCaseDataSourceInstances(id || null);
  const { data: dbChangeLog } = useIndicatorChangeLog(id || null);
  const { data: bankConfig } = useBankConfiguration();
  const saveIndicatorsMutation = useSaveIndicatorValues();
  const createInstancesMutation = useCreateCaseDataSourceInstances();
  const updateInstanceStatusMutation = useUpdateInstanceStatus();
  const addInstanceMutation = useAddInstance();
  const createAssessmentVersion = useCreateAssessmentVersion();
  const { data: assessmentVersions } = useCaseAssessmentVersions(id || null);
  
  // Toggle state for filtering indicators by policy usage
  const [showOnlyPolicyIndicators, setShowOnlyPolicyIndicators] = useState(false);
  
  // Track saved indicator values per instance to detect dirty state
  const [lastSavedValues, setLastSavedValues] = useState<Record<string, Record<string, string>>>({});

  // Map database data to UI format
  const currentCase = useMemo(() => {
    if (!caseData) return null;
    return {
      id: caseData.id,
      caseId: caseData.case_id,
      referenceName: caseData.reference_name,
      referenceIds: caseData.case_reference_ids?.map((r: any) => ({ id: r.id, value: r.reference_value })) || [],
      decisionAppId: caseData.ppd_id,
      decisionAppName: caseData.product_program_decisions?.name || 'Unknown',
      status: caseData.status,
      stakeholders: caseData.case_stakeholders?.map((s: any) => ({
        id: s.id,
        referenceName: s.reference_name,
        role: s.role,
        referenceId: s.reference_id,
      })) || [],
      collaterals: caseData.case_collaterals?.map((c: any) => ({
        id: c.id,
        referenceName: c.reference_name,
        collateralType: c.collateral_type,
        referenceId: c.reference_id,
      })) || [],
      dataSourceInputs: [],
      createdAt: new Date(caseData.created_at),
      updatedAt: new Date(caseData.updated_at),
    };
  }, [caseData]);

  // Get PPD data sources from database relationship
  const ppdDataSourceIds = useMemo(() => {
    if (!caseData?.product_program_decisions?.ppd_data_sources) return [];
    return caseData.product_program_decisions.ppd_data_sources.map((pds: any) => pds.data_source_id);
  }, [caseData]);

  // Convert database data sources to UI-compatible format
  const relevantDataSources: DataSource[] = useMemo(() => {
    if (!allDataSources) return [];
    
    return allDataSources
      .filter(ds => ppdDataSourceIds.includes(ds.source_id))
      .map(ds => ({
        id: ds.source_id,
        name: ds.data_source_group,
        group: ds.data_source_group,
        level: (ds.level === 'Case' ? 'Case' : ds.level === 'Co-Applicant' ? 'Stakeholder' : 'Collateral') as 'Case' | 'Stakeholder' | 'Collateral',
        entityType: (ds.entity_type || 'Both') as 'Individual' | 'Entity' | 'Both',
        isMultiInstance: ds.multiple_instance || false,
        minInstances: ds.min_instances || undefined,
        maxInstances: ds.max_instances || undefined,
        isPeriodic: ds.is_periodic || false,
        period: ds.period || undefined,
        sourceTypes: ds.ds_capture_mode_mapping?.map((cm: any) => ({
          id: cm.ds_capture_mode_map_id,
          name: cm.capture_mode_master?.capture_mode_name || 'Unknown',
          enabled: cm.is_active || true,
        })) || [],
        indicators: ds.indicator_master?.map((ind: any) => ({
          id: ind.indicator_id,
          name: ind.indicator_name,
          description: ind.derivation_logic || '',
          unit: ind.unit || '',
          dataType: ind.data_type || 'Text',
          enumData: ind.enum_data || null,
        })) || [],
        variables: [], // No variables in current schema
      }));
  }, [allDataSources, ppdDataSourceIds]);

  // Group data sources by level
  const caseDataSources = useMemo(() => 
    relevantDataSources.filter(ds => ds.level === 'Case'), [relevantDataSources]);
  const stakeholderDataSources = useMemo(() => 
    relevantDataSources.filter(ds => ds.level === 'Stakeholder'), [relevantDataSources]);
  const collateralDataSources = useMemo(() => 
    relevantDataSources.filter(ds => ds.level === 'Collateral'), [relevantDataSources]);

  // Get stakeholders for processing (only Applicant and Co-Applicant)
  const processableStakeholders = useMemo(() => 
    currentCase?.stakeholders.filter(
      s => s.role === 'applicant' || s.role === 'co_applicant'
    ) || [], [currentCase]);
  
  // Track data source inputs with instances - initialize when data is loaded
  const [dataSourceInputs, setDataSourceInputs] = useState<CaseDataSourceInput[]>([]);
  const [inputsInitialized, setInputsInitialized] = useState(false);
  const [creatingInstances, setCreatingInstances] = useState(false);

  // Build a map from saved indicator values for quick lookup
  const savedIndicatorMap = useMemo(() => {
    const map: Record<string, Record<string, string>> = {};
    if (savedIndicatorValues) {
      savedIndicatorValues.forEach(val => {
        if (!map[val.instance_id]) map[val.instance_id] = {};
        map[val.instance_id][val.indicator_id] = val.indicator_value || '';
      });
    }
    return map;
  }, [savedIndicatorValues]);

  // Initialize data source inputs from DB instances or create new ones
  useEffect(() => {
    if (inputsInitialized || !currentCase || relevantDataSources.length === 0 || instancesLoading) return;
    if (creatingInstances) return;

    const initializeInputs = async () => {
      // Check if we have existing DB instances
      if (dbInstances && dbInstances.length > 0) {
        // Load from existing DB instances
        const inputs: CaseDataSourceInput[] = dbInstances.map(inst => {
          const ds = relevantDataSources.find(d => d.id === inst.data_source_id);
          const entityType = inst.level === 'Case' ? 'case' : inst.level === 'Co-Applicant' ? 'stakeholder' : 'collateral';
          
          // Get saved indicator values for this instance
          const savedValues = savedIndicatorMap[inst.id] || {};
          
          return {
            dataSourceId: inst.data_source_id,
            instanceId: inst.id, // Use DB instance ID
            entityId: inst.entity_id || undefined,
            entityType: entityType as 'case' | 'stakeholder' | 'collateral',
            status: inst.status === 'not_applicable' ? 'pending' : inst.status,
            isNotApplicable: inst.status === 'not_applicable',
            selectedSourceType: ds?.sourceTypes[0]?.name || '',
            indicatorValues: savedValues,
            apiParams: {},
          };
        });
        
        // Initialize lastSavedValues with loaded values
        const initialSavedValues: Record<string, Record<string, string>> = {};
        inputs.forEach(input => {
          if (Object.keys(input.indicatorValues).length > 0) {
            const stringValues: Record<string, string> = {};
            Object.entries(input.indicatorValues).forEach(([k, v]) => {
              stringValues[k] = String(v);
            });
            initialSavedValues[input.instanceId] = stringValues;
          }
        });
        setLastSavedValues(initialSavedValues);
        
        setDataSourceInputs(inputs);
        setInputsInitialized(true);
      } else {
        // No existing instances - create them in the database
        setCreatingInstances(true);
        
        const instancesToCreate: Array<{ data_source_id: string; level: string; entity_id?: string | null; instance_number: number }> = [];
        
        // Case level sources
        caseDataSources.forEach((ds) => {
          instancesToCreate.push({
            data_source_id: ds.id,
            level: 'Case',
            entity_id: null,
            instance_number: 1,
          });
        });
        
        // Stakeholder level sources
        processableStakeholders.forEach((stakeholder) => {
          stakeholderDataSources.forEach((ds) => {
            instancesToCreate.push({
              data_source_id: ds.id,
              level: 'Co-Applicant',
              entity_id: stakeholder.id,
              instance_number: 1,
            });
          });
        });
        
        // Collateral level sources
        currentCase.collaterals.forEach((collateral) => {
          collateralDataSources.forEach((ds) => {
            instancesToCreate.push({
              data_source_id: ds.id,
              level: 'Collateral',
              entity_id: collateral.id,
              instance_number: 1,
            });
          });
        });
        
        if (instancesToCreate.length > 0 && id) {
          try {
            const createdInstances = await createInstancesMutation.mutateAsync({
              caseId: id,
              instances: instancesToCreate,
            });
            
            // Build inputs from created instances
            const inputs: CaseDataSourceInput[] = createdInstances.map(inst => {
              const ds = relevantDataSources.find(d => d.id === inst.data_source_id);
              const entityType = inst.level === 'Case' ? 'case' : inst.level === 'Co-Applicant' ? 'stakeholder' : 'collateral';
              
              return {
                dataSourceId: inst.data_source_id,
                instanceId: inst.id,
                entityId: inst.entity_id || undefined,
                entityType: entityType as 'case' | 'stakeholder' | 'collateral',
                status: 'pending',
                selectedSourceType: ds?.sourceTypes[0]?.name || '',
                indicatorValues: {},
                apiParams: {},
              };
            });
            
            setDataSourceInputs(inputs);
            setInputsInitialized(true);
          } catch (error) {
            console.error('Failed to create instances:', error);
            toast.error('Failed to initialize data source instances');
          }
        }
        
        setCreatingInstances(false);
      }
    };
    
    initializeInputs();
  }, [currentCase, relevantDataSources, caseDataSources, stakeholderDataSources, collateralDataSources, processableStakeholders, inputsInitialized, dbInstances, instancesLoading, savedIndicatorMap, id, creatingInstances, createInstancesMutation]);

  // Sync local indicator values with database when savedIndicatorValues changes (after initial load)
  useEffect(() => {
    if (!inputsInitialized || !savedIndicatorValues || savedIndicatorValues.length === 0) return;
    
    // Create a fresh map from the latest saved values
    const latestSavedMap: Record<string, Record<string, string>> = {};
    savedIndicatorValues.forEach(val => {
      if (!latestSavedMap[val.instance_id]) latestSavedMap[val.instance_id] = {};
      latestSavedMap[val.instance_id][val.indicator_id] = val.indicator_value || '';
    });
    
    // Update local state with the latest values from database
    setDataSourceInputs(prev => prev.map(input => {
      const dbValues = latestSavedMap[input.instanceId];
      if (dbValues && Object.keys(dbValues).length > 0) {
        // Merge DB values with any local changes (DB values take precedence for syncing)
        return {
          ...input,
          indicatorValues: { ...input.indicatorValues, ...dbValues },
        };
      }
      return input;
    }));
    
    // Also update lastSavedValues to match
    setLastSavedValues(prev => {
      const updated = { ...prev };
      Object.entries(latestSavedMap).forEach(([instanceId, values]) => {
        updated[instanceId] = { ...(updated[instanceId] || {}), ...values };
      });
      return updated;
    });
  }, [savedIndicatorValues, inputsInitialized]);

  // Sync local status with database when dbInstances changes (after initial load)
  useEffect(() => {
    if (!inputsInitialized || !dbInstances || dbInstances.length === 0) return;
    
    // Create a map of instance statuses from DB
    const instanceStatusMap: Record<string, { status: string; isNA: boolean }> = {};
    dbInstances.forEach(inst => {
      instanceStatusMap[inst.id] = {
        status: inst.status === 'not_applicable' ? 'pending' : inst.status,
        isNA: inst.status === 'not_applicable',
      };
    });
    
    // Update local state with the latest statuses from database
    setDataSourceInputs(prev => prev.map(input => {
      const dbStatus = instanceStatusMap[input.instanceId];
      if (dbStatus) {
        return {
          ...input,
          status: dbStatus.status as any,
          isNotApplicable: dbStatus.isNA,
        };
      }
      return input;
    }));
  }, [dbInstances, inputsInitialized]);

  // Get first available item for selection
  const getFirstItem = (): SelectedItem | null => {
    if (dataSourceInputs.length > 0) {
      const first = dataSourceInputs[0];
      const ds = relevantDataSources.find(d => d.id === first.dataSourceId);
      if (ds) {
        let entityName: string | undefined;
        if (first.entityType === 'stakeholder' && first.entityId && currentCase) {
          entityName = currentCase.stakeholders.find(s => s.id === first.entityId)?.referenceName;
        } else if (first.entityType === 'collateral' && first.entityId && currentCase) {
          entityName = currentCase.collaterals.find(c => c.id === first.entityId)?.referenceName;
        }
        return { dataSource: ds, entityId: first.entityId, entityType: first.entityType || 'case', entityName, instanceId: first.instanceId };
      }
    }
    return null;
  };

  const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(null);
  
  // Auto-select first item when dataSourceInputs is populated
  useEffect(() => {
    if (dataSourceInputs.length > 0 && !selectedItem) {
      const firstItem = getFirstItem();
      if (firstItem) {
        setSelectedItem(firstItem);
      }
    }
  }, [dataSourceInputs, selectedItem]);
  
  // Main view tab state (Data Input, Case360, Compliance360, Analytics, Appraisal Note, IPA Decision)
  const [mainView, setMainView] = useState<'data-input' | 'case360' | 'compliance360' | 'analytics' | 'appraisal-note' | 'ipa-decision'>('data-input');
  
  const [activeTab, setActiveTab] = useState('data-input');
  const [activeSourceTypeTab, setActiveSourceTypeTab] = useState('user-input');
  
  // Collapse state for groups
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    case: true,
    stakeholder: true,
    collateral: true,
  });

  // Track indicator edit history
  const [indicatorHistory, setIndicatorHistory] = useState<Record<string, Record<string, IndicatorHistory[]>>>({});
  const [originalIndicatorValues, setOriginalIndicatorValues] = useState<Record<string, Record<string, string>>>({});
  
  // Assessment state
  const [isAssessed, setIsAssessed] = useState(false);
  const [assessedAt, setAssessedAt] = useState<Date | null>(null);
  const [valuesChangedAfterAssessment, setValuesChangedAfterAssessment] = useState(false);
  
  // N/A dialog state
  const [showNADialog, setShowNADialog] = useState(false);
  const [naRemarks, setNaRemarks] = useState('');
  
  // Mark Complete warning dialog state
  const [showMarkCompleteWarning, setShowMarkCompleteWarning] = useState(false);
  const [missingPolicyIndicators, setMissingPolicyIndicators] = useState<string[]>([]);
  
  // Edit stakeholders/collaterals dialog state
  const [showEditStakeholdersDialog, setShowEditStakeholdersDialog] = useState(false);
  
  // Get PPD config for stakeholder/collateral constraints
  const stakeholderConfig = useMemo(() => ({
    allowMultiple: caseData?.product_program_decisions?.allow_multiple_stakeholders ?? true,
    maxCount: caseData?.product_program_decisions?.max_stakeholders ?? undefined,
  }), [caseData?.product_program_decisions]);
  
  const collateralConfig = useMemo(() => ({
    required: caseData?.product_program_decisions?.collateral_required ?? false,
    allowMultiple: caseData?.product_program_decisions?.allow_multiple_collaterals ?? false,
    maxCount: caseData?.product_program_decisions?.max_collaterals ?? undefined,
  }), [caseData?.product_program_decisions]);
  
  // Get current input
  const currentInput = selectedItem 
    ? dataSourceInputs.find(i => i.instanceId === selectedItem.instanceId)
    : null;
  
  // Get instances for a specific data source and entity
  const getInstances = (dataSourceId: string, entityType: 'case' | 'stakeholder' | 'collateral', entityId?: string) => {
    return dataSourceInputs.filter(i => 
      i.dataSourceId === dataSourceId && 
      i.entityType === entityType && 
      (entityType === 'case' || i.entityId === entityId)
    );
  };
  
  // Check if data source allows multiple instances
  const canAddInstance = (dataSourceId: string) => {
    const ds = relevantDataSources.find(d => d.id === dataSourceId);
    return ds?.isMultiInstance === true;
  };
  
  // Add new instance
  const handleAddInstance = async (dataSourceId: string, entityType: 'case' | 'stakeholder' | 'collateral', entityId?: string, entityName?: string) => {
    const ds = relevantDataSources.find(d => d.id === dataSourceId);
    if (!ds || !id) return;
    
    const level = entityType === 'case' ? 'Case' : entityType === 'stakeholder' ? 'Co-Applicant' : 'Collateral';
    
    try {
      const newDbInstance = await addInstanceMutation.mutateAsync({
        caseId: id,
        dataSourceId,
        level,
        entityId: entityId || null,
      });
      
      const newInstance: CaseDataSourceInput = {
        dataSourceId,
        instanceId: newDbInstance.id,
        entityId,
        entityType,
        status: 'pending',
        selectedSourceType: ds.sourceTypes[0]?.name || '',
        indicatorValues: {},
        apiParams: {},
      };
      
      setDataSourceInputs(prev => [...prev, newInstance]);
      
      // Select the new instance
      setSelectedItem({
        dataSource: ds,
        entityId,
        entityType,
        entityName,
        instanceId: newInstance.instanceId,
      });
    } catch (error) {
      console.error('Failed to add instance:', error);
      toast.error('Failed to add new instance');
    }
  };
  
  // Delete instance
  const handleDeleteInstance = (instanceId: string) => {
    const input = dataSourceInputs.find(i => i.instanceId === instanceId);
    if (!input) return;
    
    // Don't delete if it's the only instance
    const instances = getInstances(input.dataSourceId, input.entityType || 'case', input.entityId);
    if (instances.length <= 1) return;
    
    setDataSourceInputs(prev => prev.filter(i => i.instanceId !== instanceId));
    
    // If deleted the selected one, select another
    if (selectedItem?.instanceId === instanceId) {
      const remaining = instances.filter(i => i.instanceId !== instanceId);
      if (remaining.length > 0) {
        const ds = relevantDataSources.find(d => d.id === remaining[0].dataSourceId);
        if (ds) {
          setSelectedItem({
            dataSource: ds,
            entityId: remaining[0].entityId,
            entityType: remaining[0].entityType || 'case',
            instanceId: remaining[0].instanceId,
          });
        }
      } else {
        setSelectedItem(null);
      }
    }
  };
  
  // Compute summary stats by level
  const levelStats = useMemo(() => {
    const computeStats = (inputs: CaseDataSourceInput[]) => {
      const total = inputs.length;
      let pending = 0, input_complete = 0, processing = 0, processed = 0, failed = 0, not_applicable = 0;
      
      inputs.forEach((input) => {
        if (input.isNotApplicable) not_applicable++;
        else if (input.status === 'pending') pending++;
        else if (input.status === 'input_complete') input_complete++;
        else if (input.status === 'processing') processing++;
        else if (input.status === 'processed') processed++;
        else if (input.status === 'failed') failed++;
      });
      
      // Completed includes input_complete, processed, and not_applicable
      const completed = input_complete + processed + not_applicable;
      return { total, pending, input_complete, processing, processed, failed, not_applicable, completed };
    };
    
    const caseInputs = dataSourceInputs.filter(i => i.entityType === 'case');
    const stakeholderInputs = dataSourceInputs.filter(i => i.entityType === 'stakeholder');
    const collateralInputs = dataSourceInputs.filter(i => i.entityType === 'collateral');
    
    return {
      case: computeStats(caseInputs),
      stakeholder: computeStats(stakeholderInputs),
      collateral: computeStats(collateralInputs),
    };
  }, [dataSourceInputs]);
  
  // Compute aggregate summary stats
  const summaryStats = useMemo(() => {
    const total = dataSourceInputs.length;
    let pending = 0, input_complete = 0, processing = 0, processed = 0, failed = 0, not_applicable = 0;
    
    dataSourceInputs.forEach((input) => {
      if (input.isNotApplicable) not_applicable++;
      else if (input.status === 'pending') pending++;
      else if (input.status === 'input_complete') input_complete++;
      else if (input.status === 'processing') processing++;
      else if (input.status === 'processed') processed++;
      else if (input.status === 'failed') failed++;
    });
    
    // Completed includes input_complete, processed, and not_applicable
    const completed = input_complete + processed + not_applicable;
    const beyondInputComplete = input_complete + processing + processed + failed + not_applicable;
    const allBeyondInputComplete = beyondInputComplete === total;
    const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return {
      total,
      pending,
      input_complete,
      processing,
      processed,
      failed,
      not_applicable,
      completed,
      beyondInputComplete,
      allBeyondInputComplete,
      progressPercent,
    };
  }, [dataSourceInputs]);

  // Timeline events for the case
  const timelineEvents = useMemo<TimelineEvent[]>(() => {
    if (!currentCase) return [];
    return [
      {
        id: '1',
        status: 'created',
        label: 'Case Created',
        timestamp: currentCase.createdAt,
        description: `Case ${currentCase.caseId} was created`,
      },
      {
        id: '2',
        status: 'data_input',
        label: 'Data Input Started',
        timestamp: new Date(currentCase.createdAt.getTime() + 3600000),
        description: 'User began entering data source information',
      },
      {
        id: '3',
        status: 'processing',
        label: 'Processing Initiated',
        timestamp: new Date(currentCase.createdAt.getTime() + 7200000),
        description: 'Data sources are being processed',
      },
      ...(currentCase.status === 'completed' ? [{
        id: '4',
        status: 'processed',
        label: 'Processing Complete',
        timestamp: currentCase.updatedAt,
        description: 'All data sources have been successfully processed',
      }] : []),
    ];
  }, [currentCase]);

  const handleIndicatorChange = (indicatorId: string, value: string) => {
    if (!selectedItem || !currentInput) return;
    
    const currentValue = currentInput.indicatorValues[indicatorId];
    
    // Save original value if first edit
    if (!originalIndicatorValues[selectedItem.instanceId]?.[indicatorId]) {
      setOriginalIndicatorValues((prev) => ({
        ...prev,
        [selectedItem.instanceId]: {
          ...(prev[selectedItem.instanceId] || {}),
          [indicatorId]: String(currentValue || ''),
        },
      }));
    }
    
    // Add to history
    if (currentValue !== undefined && currentValue !== value) {
      setIndicatorHistory((prev) => ({
        ...prev,
        [selectedItem.instanceId]: {
          ...(prev[selectedItem.instanceId] || {}),
          [indicatorId]: [
            ...(prev[selectedItem.instanceId]?.[indicatorId] || []),
            { value: String(currentValue), changedAt: new Date(), changedBy: 'Current User' },
          ],
        },
      }));
      
      if (isAssessed) {
        setValuesChangedAfterAssessment(true);
      }
    }
    
    setDataSourceInputs((prev) => 
      prev.map(input => 
        input.instanceId === selectedItem.instanceId
          ? { ...input, indicatorValues: { ...input.indicatorValues, [indicatorId]: value } }
          : input
      )
    );
  };
  
  const handleOpenNADialog = () => {
    setNaRemarks('');
    setShowNADialog(true);
  };
  
  const handleConfirmNotApplicable = async () => {
    if (!selectedItem || !id) return;
    
    // Update status in database
    try {
      await updateInstanceStatusMutation.mutateAsync({
        instanceId: selectedItem.instanceId,
        status: 'not_applicable',
        caseId: id,
      });
    } catch (error) {
      console.error('Failed to update instance status:', error);
    }
    
    setDataSourceInputs((prev) => 
      prev.map(input => 
        input.instanceId === selectedItem.instanceId
          ? { ...input, isNotApplicable: true, notApplicableRemarks: naRemarks.trim() || undefined, status: 'pending' }
          : input
      )
    );
    setShowNADialog(false);
    setNaRemarks('');
  };
  
  const handleUnmarkNotApplicable = async () => {
    if (!selectedItem || !id) return;
    
    // Update status in database
    try {
      await updateInstanceStatusMutation.mutateAsync({
        instanceId: selectedItem.instanceId,
        status: 'pending',
        caseId: id,
      });
    } catch (error) {
      console.error('Failed to update instance status:', error);
    }
    
    setDataSourceInputs((prev) => 
      prev.map(input => 
        input.instanceId === selectedItem.instanceId
          ? { ...input, isNotApplicable: false, notApplicableRemarks: undefined }
          : input
      )
    );
  };
  
  const handleAssessCase = async () => {
    if (!id || !currentCase) return;
    
    // Build indicator values snapshot
    const indicatorSnapshot: Record<string, any> = {};
    dataSourceInputs.forEach(input => {
      indicatorSnapshot[input.instanceId] = input.indicatorValues;
    });
    
    try {
      await createAssessmentVersion.mutateAsync({
        caseId: id,
        assessmentType: 'initial',
        case360Data: {
          finalDecision: 'pass', // Mock - would come from rule engine
          rulesPassed: 8,
          totalRules: 10,
          flags: 1,
          channel: 'digital',
        },
        compliance360Data: {
          score: 82,
          items: [], // Would be populated with actual compliance data
        },
        finalDecision: 'pass',
        rulesPassed: 8,
        totalRules: 10,
        flagsCount: 1,
        complianceScore: 82,
        indicatorValuesSnapshot: indicatorSnapshot,
      });
      
      setIsAssessed(true);
      setAssessedAt(new Date());
      setValuesChangedAfterAssessment(false);
      toast.success('Case assessed successfully. Version saved.');
    } catch (error) {
      console.error('Failed to create assessment version:', error);
      toast.error('Failed to save assessment version');
    }
  };
  
  const handleReAssessCase = async () => {
    if (!id || !currentCase) return;
    
    const indicatorSnapshot: Record<string, any> = {};
    dataSourceInputs.forEach(input => {
      indicatorSnapshot[input.instanceId] = input.indicatorValues;
    });
    
    try {
      await createAssessmentVersion.mutateAsync({
        caseId: id,
        assessmentType: 'reassessment',
        case360Data: {
          finalDecision: 'pass',
          rulesPassed: 8,
          totalRules: 10,
          flags: 1,
          channel: 'digital',
        },
        compliance360Data: {
          score: 85,
          items: [],
        },
        finalDecision: 'pass',
        rulesPassed: 8,
        totalRules: 10,
        flagsCount: 1,
        complianceScore: 85,
        indicatorValuesSnapshot: indicatorSnapshot,
      });
      
      setAssessedAt(new Date());
      setValuesChangedAfterAssessment(false);
      toast.success('Case re-assessed successfully. New version saved.');
    } catch (error) {
      console.error('Failed to create reassessment version:', error);
      toast.error('Failed to save reassessment version');
    }
  };

  const handleApiParamChange = (param: string, value: string) => {
    if (!selectedItem) return;
    setDataSourceInputs((prev) => 
      prev.map(input => 
        input.instanceId === selectedItem.instanceId
          ? { ...input, apiParams: { ...input.apiParams, [param]: value } }
          : input
      )
    );
  };

  const handleExecuteApi = () => {
    if (!selectedItem) return;
    
    setDataSourceInputs((prev) => 
      prev.map(input => 
        input.instanceId === selectedItem.instanceId
          ? { ...input, status: 'processing' }
          : input
      )
    );

    setTimeout(() => {
      const indicatorValues = selectedItem.dataSource.indicators.reduce((acc, ind) => {
        acc[ind.id] = String(Math.floor(Math.random() * 100));
        return acc;
      }, {} as Record<string, string>);
      
      setOriginalIndicatorValues((prev) => ({
        ...prev,
        [selectedItem.instanceId]: indicatorValues,
      }));
      
      setDataSourceInputs((prev) => 
        prev.map(input => 
          input.instanceId === selectedItem.instanceId
            ? {
                ...input,
                status: 'processed',
                rawData: {
                  apiResponse: {
                    timestamp: new Date().toISOString(),
                    source: selectedItem.dataSource.name,
                    instanceId: selectedItem.instanceId,
                    data: selectedItem.dataSource.indicators.reduce((acc, ind) => {
                      acc[ind.id] = { name: ind.name, value: Math.floor(Math.random() * 100), unit: ind.unit };
                      return acc;
                    }, {} as Record<string, object>),
                  },
                },
                indicatorValues,
              }
            : input
        )
      );
    }, 2000);
  };

  const handleMarkComplete = () => {
    if (!selectedItem || !currentInput) return;
    
    // Get policy-linked indicators for this data source
    const policyIndicatorSet = indicatorsByDataSource.get(selectedItem.dataSource.id);
    const policyIndicators = selectedItem.dataSource.indicators.filter(
      ind => policyIndicatorSet?.has(ind.id)
    );
    
    // Check if all policy indicators are filled
    const missingIndicators = policyIndicators.filter(
      ind => !currentInput.indicatorValues[ind.id] || currentInput.indicatorValues[ind.id] === ''
    );
    
    if (missingIndicators.length > 0) {
      // Show warning dialog
      setMissingPolicyIndicators(missingIndicators.map(ind => ind.name));
      setShowMarkCompleteWarning(true);
    } else {
      // All policy indicators are filled, mark complete
      confirmMarkComplete();
    }
  };

  const confirmMarkComplete = async () => {
    if (!selectedItem || !id) return;
    
    // Update status in database
    try {
      await updateInstanceStatusMutation.mutateAsync({
        instanceId: selectedItem.instanceId,
        status: 'input_complete',
        caseId: id,
      });
    } catch (error) {
      console.error('Failed to update instance status:', error);
      // Continue with local update even if DB fails
    }
    
    setDataSourceInputs((prev) => 
      prev.map(input => 
        input.instanceId === selectedItem.instanceId
          ? { ...input, status: 'input_complete' }
          : input
      )
    );
    setShowMarkCompleteWarning(false);
    setMissingPolicyIndicators([]);
  };

  const isIndicatorEdited = (indicatorId: string): boolean => {
    if (!selectedItem) return false;
    const original = originalIndicatorValues[selectedItem.instanceId]?.[indicatorId];
    const current = currentInput?.indicatorValues[indicatorId];
    return original !== undefined && original !== current;
  };

  const getIndicatorHistory = (indicatorId: string): IndicatorHistory[] => {
    if (!selectedItem || !dbChangeLog) return [];
    
    // Get saved change log entries from DB for this instance and indicator
    return dbChangeLog
      .filter(log => log.instance_id === selectedItem.instanceId && log.indicator_id === indicatorId)
      .map(log => ({
        value: `${log.old_value || '(empty)'} → ${log.new_value || '(empty)'}`,
        changedAt: new Date(log.changed_at),
        changedBy: log.changed_by || 'Unknown',
      }));
  };

  // Check if current instance has unsaved changes (compared to last saved values)
  const hasUnsavedChanges = useCallback((): boolean => {
    if (!selectedItem || !currentInput) return false;
    
    const saved = lastSavedValues[selectedItem.instanceId] || {};
    const current = currentInput.indicatorValues;
    
    // Get policy indicators for this data source
    const policyIndicatorSet = indicatorsByDataSource.get(selectedItem.dataSource.id);
    const policyIndicators = selectedItem.dataSource.indicators.filter(
      ind => policyIndicatorSet?.has(ind.id)
    );
    
    // Check if any policy indicator value differs from saved
    return policyIndicators.some(ind => {
      const savedValue = saved[ind.id] || '';
      const currentValue = String(current[ind.id] || '');
      return savedValue !== currentValue;
    });
  }, [selectedItem, currentInput, lastSavedValues, indicatorsByDataSource]);

  // Handle save indicator values
  const handleSaveIndicators = async () => {
    if (!selectedItem || !currentInput || !id) return;
    
    const policyIndicatorSet = indicatorsByDataSource.get(selectedItem.dataSource.id);
    const policyIndicators = selectedItem.dataSource.indicators.filter(
      ind => policyIndicatorSet?.has(ind.id)
    );
    
    // Only save policy indicators
    const valuesToSave: Record<string, string> = {};
    policyIndicators.forEach(ind => {
      const val = currentInput.indicatorValues[ind.id];
      valuesToSave[ind.id] = val !== undefined ? String(val) : '';
    });
    
    const previousValues = lastSavedValues[selectedItem.instanceId] || {};
    
    try {
      await saveIndicatorsMutation.mutateAsync({
        caseId: id,
        instanceId: selectedItem.instanceId,
        indicatorValues: valuesToSave,
        previousValues,
      });
      
      // Update last saved values
      setLastSavedValues(prev => ({
        ...prev,
        [selectedItem.instanceId]: { ...valuesToSave },
      }));
      
      toast.success('Indicator values saved successfully');
    } catch (error) {
      console.error('Failed to save indicator values:', error);
      toast.error('Failed to save indicator values');
    }
  };

  // Check if current selection can be marked as N/A (any stakeholder or collateral - not case level)
  const canMarkNotApplicable = (
    selectedItem?.entityType === 'stakeholder' || 
    selectedItem?.entityType === 'collateral'
  );

  // Get overall status for a data source (across all instances)
  const getOverallStatus = (dataSourceId: string, entityType: 'case' | 'stakeholder' | 'collateral', entityId?: string) => {
    const instances = getInstances(dataSourceId, entityType, entityId);
    if (instances.length === 0) return 'pending';
    
    // If any is processing, show processing
    if (instances.some(i => i.status === 'processing')) return 'processing';
    // If any is failed, show failed
    if (instances.some(i => i.status === 'failed')) return 'failed';
    // If all are processed or N/A, show processed
    if (instances.every(i => i.status === 'processed' || i.isNotApplicable)) return 'processed';
    // If all are at least input_complete, show input_complete
    if (instances.every(i => i.status === 'input_complete' || i.status === 'processed' || i.isNotApplicable)) return 'input_complete';
    
    return 'pending';
  };

  const renderDataSourceWithInstances = (
    source: DataSource,
    entityType: 'case' | 'stakeholder' | 'collateral',
    entityId?: string,
    entityName?: string
  ) => {
    const instances = getInstances(source.id, entityType, entityId);
    const showMultiple = source.isMultiInstance;
    const overallStatus = getOverallStatus(source.id, entityType, entityId);
    const OverallStatusIcon = statusConfig[overallStatus].icon;
    
    if (!showMultiple || instances.length <= 1) {
      // Single instance display
      const instance = instances[0];
      if (!instance) return null;
      
      const status = instance.isNotApplicable ? 'not_applicable' : instance.status;
      const StatusIcon = statusConfig[status].icon;
      const isSelected = selectedItem?.instanceId === instance.instanceId;
      
      return (
        <div key={`${source.id}-${entityType}-${entityId || 'case'}`} className="flex items-center gap-1">
          <button
            onClick={() => setSelectedItem({ dataSource: source, entityId, entityType, entityName, instanceId: instance.instanceId })}
            className={cn(
              "flex-1 flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors",
              isSelected 
                ? "bg-primary/10 text-primary" 
                : instance.isNotApplicable 
                  ? "bg-muted/50 text-muted-foreground hover:bg-muted" 
                  : "hover:bg-muted text-foreground"
            )}
          >
            <div className="flex-1 min-w-0">
              <div className={cn(
                "font-medium text-sm truncate",
                instance.isNotApplicable && !isSelected && "line-through opacity-60"
              )}>{source.name}</div>
              {entityName && <div className="text-xs text-muted-foreground truncate">{entityName}</div>}
            </div>
            <div className={cn("flex items-center gap-1 text-xs px-2 py-0.5 rounded-full", statusConfig[status].className)}>
              <StatusIcon className={cn("h-3 w-3", status === 'processing' && "animate-spin")} />
            </div>
          </button>
          {source.isMultiInstance && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0"
              onClick={() => handleAddInstance(source.id, entityType, entityId, entityName)}
            >
              <Plus className="h-3 w-3" />
            </Button>
          )}
        </div>
      );
    }
    
    // Multiple instances - show collapsible
    return (
      <Collapsible key={`${source.id}-${entityType}-${entityId || 'case'}`} defaultOpen>
        <div className="flex items-center gap-1">
          <CollapsibleTrigger className="flex-1 flex items-center gap-2 px-3 py-2 hover:bg-muted rounded-lg text-left">
            <ChevronDown className="h-3 w-3" />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate">{source.name}</div>
              <div className="text-xs text-muted-foreground">{instances.length} instances</div>
            </div>
            <div className={cn("flex items-center gap-1 text-xs px-2 py-0.5 rounded-full", statusConfig[overallStatus].className)}>
              <OverallStatusIcon className={cn("h-3 w-3", overallStatus === 'processing' && "animate-spin")} />
            </div>
          </CollapsibleTrigger>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 shrink-0"
            onClick={() => handleAddInstance(source.id, entityType, entityId, entityName)}
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
        <CollapsibleContent className="pl-4 mt-1 space-y-1">
          {instances.map((instance, idx) => {
            const status = instance.isNotApplicable ? 'not_applicable' : instance.status;
            const StatusIcon = statusConfig[status].icon;
            const isSelected = selectedItem?.instanceId === instance.instanceId;
            
            return (
              <div key={instance.instanceId} className="flex items-center gap-1">
                <button
                  onClick={() => setSelectedItem({ dataSource: source, entityId, entityType, entityName, instanceId: instance.instanceId })}
                  className={cn(
                    "flex-1 flex items-center gap-3 px-3 py-1.5 rounded-lg text-left transition-colors",
                    isSelected 
                      ? "bg-primary/10 text-primary" 
                      : instance.isNotApplicable 
                        ? "bg-muted/50 text-muted-foreground hover:bg-muted" 
                        : "hover:bg-muted text-foreground"
                  )}
                >
                  <div className="flex-1 min-w-0">
                    <div className={cn(
                      "text-sm truncate",
                      instance.isNotApplicable && !isSelected && "line-through opacity-60"
                    )}>Instance {idx + 1}</div>
                    <div className="text-xs text-muted-foreground font-mono truncate">{instance.instanceId}</div>
                  </div>
                  <div className={cn("flex items-center gap-1 text-xs px-2 py-0.5 rounded-full", statusConfig[status].className)}>
                    <StatusIcon className={cn("h-3 w-3", status === 'processing' && "animate-spin")} />
                  </div>
                </button>
                {instances.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDeleteInstance(instance.instanceId)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </div>
            );
          })}
        </CollapsibleContent>
      </Collapsible>
    );
  };

  // Count instances for summary display
  const instanceCounts = useMemo(() => {
    const caseCount = dataSourceInputs.filter(i => i.entityType === 'case').length;
    const stakeholderCount = dataSourceInputs.filter(i => i.entityType === 'stakeholder').length;
    const collateralCount = dataSourceInputs.filter(i => i.entityType === 'collateral').length;
    return { caseCount, stakeholderCount, collateralCount };
  }, [dataSourceInputs]);

  // Loading state
  if (caseLoading || dsLoading) {
    return (
      <AppLayout headerContent={<div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/cases')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <Skeleton className="h-8 w-48" />
      </div>}>
        <div className="flex flex-col h-[calc(100vh-4rem)] space-y-4">
          <Skeleton className="h-24 w-full" />
          <div className="flex gap-4 flex-1">
            <Skeleton className="w-80 h-full" />
            <Skeleton className="flex-1 h-full" />
          </div>
        </div>
      </AppLayout>
    );
  }

  // No case found
  if (!currentCase) {
    return (
      <AppLayout headerContent={<div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/cases')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <span className="text-lg font-semibold">Case Not Found</span>
      </div>}>
        <div className="flex items-center justify-center h-[calc(100vh-8rem)]">
          <div className="text-center">
            <XCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Case Not Found</h2>
            <p className="text-muted-foreground mb-4">The case you're looking for doesn't exist or has been deleted.</p>
            <Button onClick={() => navigate('/cases')}>Back to Cases</Button>
          </div>
        </div>
      </AppLayout>
    );
  }

  const headerContent = (
    <div className="flex items-center gap-4">
      <Button
        variant="ghost"
        size="icon"
        className="text-muted-foreground hover:text-foreground"
        onClick={() => navigate('/cases')}
      >
        <ArrowLeft className="h-4 w-4" />
      </Button>
      <div>
        <div className="flex items-center gap-2">
          <h1 className="font-display text-lg font-bold text-foreground">
            {currentCase.caseId}
          </h1>
          {currentCase.referenceName && (
            <span className="text-muted-foreground">• {currentCase.referenceName}</span>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          {currentCase.decisionAppName}
        </p>
      </div>
    </div>
  );

  const handleDownloadCAM = async () => {
    if (!currentCase) return;
    try {
      await generateCAMPdf({
        caseId: currentCase.caseId,
        referenceName: currentCase.referenceName,
        referenceIds: currentCase.referenceIds,
        decisionAppName: currentCase.decisionAppName,
        status: currentCase.status,
        stakeholders: currentCase.stakeholders,
        collaterals: currentCase.collaterals,
        createdAt: currentCase.createdAt,
        updatedAt: currentCase.updatedAt,
      }, bankConfig || null);
      toast.success('CAM PDF downloaded successfully');
    } catch (error) {
      toast.error('Failed to generate CAM PDF');
    }
  };

  const handleDownloadAppraisalNote = async () => {
    if (!currentCase) return;
    try {
      await generateAppraisalNotePdf({
        caseId: currentCase.caseId,
        referenceName: currentCase.referenceName,
        referenceIds: currentCase.referenceIds,
        decisionAppName: currentCase.decisionAppName,
        status: currentCase.status,
        stakeholders: currentCase.stakeholders,
        collaterals: currentCase.collaterals,
        createdAt: currentCase.createdAt,
        updatedAt: currentCase.updatedAt,
      }, bankConfig || null);
      toast.success('Appraisal Note PDF downloaded successfully');
    } catch (error) {
      toast.error('Failed to generate Appraisal Note PDF');
    }
  };

  const handleDownloadApplicationForm = async () => {
    if (!currentCase) return;
    try {
      await generateApplicationFormPdf({
        caseId: currentCase.caseId,
        referenceName: currentCase.referenceName,
        referenceIds: currentCase.referenceIds,
        decisionAppName: currentCase.decisionAppName,
        status: currentCase.status,
        stakeholders: currentCase.stakeholders,
        collaterals: currentCase.collaterals,
        createdAt: currentCase.createdAt,
        updatedAt: currentCase.updatedAt,
      }, bankConfig || null);
      toast.success('Application Form PDF downloaded successfully');
    } catch (error) {
      toast.error('Failed to generate Application Form PDF');
    }
  };

  const headerActions = (
    <>
      {isAssessed && assessedAt && (
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Last assessed: {assessedAt.toLocaleString()}</p>
        </div>
      )}
      {!isAssessed && summaryStats.allBeyondInputComplete && (
        <Button onClick={handleAssessCase} size="sm" className="gap-2">
          <ClipboardCheck className="h-4 w-4" />
          Assess Case
        </Button>
      )}
      {isAssessed && valuesChangedAfterAssessment && (
        <Button onClick={handleReAssessCase} variant="outline" size="sm" className="gap-2 border-amber-500 text-amber-600 hover:bg-amber-500/10">
          <RefreshCw className="h-4 w-4" />
          ReAssess
        </Button>
      )}
      {isAssessed && !valuesChangedAfterAssessment && (
        <Badge className="bg-green-500/10 text-green-600">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Assessed
        </Badge>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="h-4 w-4" />
            Download
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={handleDownloadCAM}>
            <FileText className="h-4 w-4 mr-2" />
            Credit Appraisal Memorandum (CAM)
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleDownloadAppraisalNote}>
            <FileText className="h-4 w-4 mr-2" />
            Appraisal Note
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleDownloadApplicationForm}>
            <FileText className="h-4 w-4 mr-2" />
            Application Form
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button variant="outline" size="sm">Save Progress</Button>
    </>
  );

  return (
    <AppLayout headerContent={headerContent} headerActions={headerActions}>
      <div className="flex flex-col h-[calc(100vh-4rem)]">
        {/* Main View Tabs */}
        <div className="flex items-center gap-1 mb-3 bg-muted/50 p-1 rounded-lg w-fit overflow-x-auto flex-shrink-0">
          <Button
            variant={mainView === 'data-input' ? 'default' : 'ghost'}
            size="sm"
            className="gap-2"
            onClick={() => setMainView('data-input')}
          >
            <FolderOpen className="h-4 w-4" />
            Data Input
          </Button>
          <Button
            variant={mainView === 'case360' ? 'default' : 'ghost'}
            size="sm"
            className="gap-2"
            onClick={() => setMainView('case360')}
          >
            <Eye className="h-4 w-4" />
            Case 360
          </Button>
          <Button
            variant={mainView === 'compliance360' ? 'default' : 'ghost'}
            size="sm"
            className="gap-2"
            onClick={() => setMainView('compliance360')}
          >
            <Shield className="h-4 w-4" />
            Compliance 360
          </Button>
          <Button
            variant={mainView === 'analytics' ? 'default' : 'ghost'}
            size="sm"
            className="gap-2"
            onClick={() => setMainView('analytics')}
          >
            <BarChart3 className="h-4 w-4" />
            Analytics
          </Button>
          <Button
            variant={mainView === 'appraisal-note' ? 'default' : 'ghost'}
            size="sm"
            className="gap-2"
            onClick={() => setMainView('appraisal-note')}
          >
            <FileText className="h-4 w-4" />
            Appraisal Note
          </Button>
          <Button
            variant={mainView === 'ipa-decision' ? 'default' : 'ghost'}
            size="sm"
            className="gap-2"
            onClick={() => setMainView('ipa-decision')}
          >
            <Gavel className="h-4 w-4" />
            IPA Decision
          </Button>
        </div>

        {/* Conditional View Rendering */}
        {mainView === 'case360' && (
          <div className="flex-1 overflow-auto">
            <Case360Dashboard caseData={mockCase} ruleOutcomes={mockRuleOutcomes} caseId={id} />
          </div>
        )}
        
        {mainView === 'compliance360' && (
          <div className="flex-1 overflow-auto">
            <Compliance360View caseId={currentCase.caseId} caseName={currentCase.referenceName} />
          </div>
        )}
        
        {mainView === 'analytics' && (
          <div className="flex-1 overflow-auto">
            <AnalyticsView caseId={currentCase.caseId} caseName={currentCase.referenceName} />
          </div>
        )}
        
        {mainView === 'appraisal-note' && (
          <div className="flex-1 overflow-auto">
            <CreditAppraisalNote caseId={currentCase.caseId} caseName={currentCase.referenceName} />
          </div>
        )}
        
        {mainView === 'ipa-decision' && (
          <div className="flex-1 overflow-auto">
            <IPADecisionView caseId={currentCase.caseId} caseName={currentCase.referenceName} />
          </div>
        )}

        {mainView === 'data-input' && (
          <>
        {/* Level-wise Summary Panel */}
        <Card className="mb-3">
          <CardContent className="p-3">
            <div className="flex items-center gap-4">
              <div className="flex-1 grid grid-cols-4 gap-4">
                {/* Case Level */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FolderOpen className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">Case Level</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={levelStats.case.total > 0 ? (levelStats.case.completed / levelStats.case.total) * 100 : 0} className="flex-1 h-1.5" />
                    <span className="text-xs text-muted-foreground">{levelStats.case.completed}/{levelStats.case.total}</span>
                  </div>
                </div>
                
                {/* Stakeholder Level */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-500" />
                    <span className="text-sm font-medium">Stakeholders ({currentCase.stakeholders.length})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={levelStats.stakeholder.total > 0 ? (levelStats.stakeholder.completed / levelStats.stakeholder.total) * 100 : 0} className="flex-1 h-1.5" />
                    <span className="text-xs text-muted-foreground">{levelStats.stakeholder.completed}/{levelStats.stakeholder.total}</span>
                  </div>
                </div>
                
                {/* Collateral Level */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-amber-500" />
                    <span className="text-sm font-medium">Collaterals ({currentCase.collaterals.length})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={levelStats.collateral.total > 0 ? (levelStats.collateral.completed / levelStats.collateral.total) * 100 : 0} className="flex-1 h-1.5" />
                    <span className="text-xs text-muted-foreground">{levelStats.collateral.completed}/{levelStats.collateral.total}</span>
                  </div>
                </div>
                
                {/* Aggregate Summary */}
                <div className="space-y-1 border-l border-border pl-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Total Progress</span>
                    <span className="text-sm font-bold text-primary">{summaryStats.progressPercent}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={summaryStats.progressPercent} className="flex-1 h-1.5" />
                    <span className="text-xs text-muted-foreground">{summaryStats.completed}/{summaryStats.total}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                    <span className="text-green-600">{summaryStats.processed} done</span>
                    <span>•</span>
                    <span>{summaryStats.not_applicable} N/A</span>
                    <span>•</span>
                    <span className="text-yellow-600">{summaryStats.processing} processing</span>
                    <span>•</span>
                    <span>{summaryStats.pending} pending</span>
                  </div>
                </div>
              </div>
              
              {/* Edit Stakeholders/Collaterals Button */}
              <Button
                variant="outline"
                size="sm"
                className="gap-2 shrink-0"
                onClick={() => setShowEditStakeholdersDialog(true)}
              >
                <Pencil className="h-4 w-4" />
                Edit Case
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Main Content - Split Panel */}
        <div className="flex-1 flex gap-4 min-h-0">
          {/* Left Panel - Data Source List */}
          <div className="w-80 bg-card rounded-xl border border-border flex flex-col">
            <div className="p-4 border-b border-border">
              <h3 className="font-medium text-foreground">Data Sources</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {summaryStats.total} instances total
              </p>
            </div>
            <ScrollArea className="flex-1">
              <div className="p-2 space-y-2">
                {/* Case Level Sources */}
                {caseDataSources.length > 0 && (
                  <Collapsible open={openGroups.case} onOpenChange={(open) => setOpenGroups(p => ({...p, case: open}))}>
                    <CollapsibleTrigger className="flex items-center gap-2 w-full px-3 py-2 hover:bg-muted rounded-lg">
                      {openGroups.case ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      <FolderOpen className="h-4 w-4 text-primary" />
                      <span className="font-medium text-sm">Case Level</span>
                      <Badge variant="secondary" className="ml-auto">{instanceCounts.caseCount}</Badge>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pl-6 space-y-1 mt-1">
                      {caseDataSources.map((source) => renderDataSourceWithInstances(source, 'case'))}
                    </CollapsibleContent>
                  </Collapsible>
                )}
                
                {/* Stakeholder Level Sources */}
                {stakeholderDataSources.length > 0 && processableStakeholders.length > 0 && (
                  <Collapsible open={openGroups.stakeholder} onOpenChange={(open) => setOpenGroups(p => ({...p, stakeholder: open}))}>
                    <CollapsibleTrigger className="flex items-center gap-2 w-full px-3 py-2 hover:bg-muted rounded-lg">
                      {openGroups.stakeholder ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      <Users className="h-4 w-4 text-blue-500" />
                      <span className="font-medium text-sm">Stakeholders</span>
                      <Badge variant="secondary" className="ml-auto">{instanceCounts.stakeholderCount}</Badge>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pl-4 space-y-3 mt-1">
                      {processableStakeholders.map((stakeholder) => (
                        <div key={stakeholder.id} className="space-y-1">
                          <div className="flex items-center gap-2 px-2 py-1">
                            <span className="text-xs font-medium text-foreground">{stakeholder.referenceName}</span>
                            <Badge variant="outline" className="text-xs">{roleLabels[stakeholder.role]}</Badge>
                          </div>
                          <div className="pl-2 space-y-1">
                            {stakeholderDataSources.map((source) => 
                              renderDataSourceWithInstances(source, 'stakeholder', stakeholder.id, stakeholder.referenceName)
                            )}
                          </div>
                        </div>
                      ))}
                    </CollapsibleContent>
                  </Collapsible>
                )}
                
                {/* Collateral Level Sources */}
                {collateralDataSources.length > 0 && currentCase.collaterals.length > 0 && (
                  <Collapsible open={openGroups.collateral} onOpenChange={(open) => setOpenGroups(p => ({...p, collateral: open}))}>
                    <CollapsibleTrigger className="flex items-center gap-2 w-full px-3 py-2 hover:bg-muted rounded-lg">
                      {openGroups.collateral ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      <Building2 className="h-4 w-4 text-amber-500" />
                      <span className="font-medium text-sm">Collaterals</span>
                      <Badge variant="secondary" className="ml-auto">{instanceCounts.collateralCount}</Badge>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pl-4 space-y-3 mt-1">
                      {currentCase.collaterals.map((collateral) => (
                        <div key={collateral.id} className="space-y-1">
                          <div className="flex items-center gap-2 px-2 py-1">
                            <span className="text-xs font-medium text-foreground">{collateral.referenceName}</span>
                            <Badge variant="outline" className="text-xs">{collateralTypeLabels[collateral.collateralType]}</Badge>
                          </div>
                          <div className="pl-2 space-y-1">
                            {collateralDataSources.map((source) => 
                              renderDataSourceWithInstances(source, 'collateral', collateral.id, collateral.referenceName)
                            )}
                          </div>
                        </div>
                      ))}
                    </CollapsibleContent>
                  </Collapsible>
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Right Panel - Data Source Details */}
          <div className="flex-1 bg-card rounded-xl border border-border flex flex-col min-h-0">
            {selectedItem && currentInput ? (
              <>
                <div className="p-4 border-b border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display font-semibold text-lg text-foreground">
                        {selectedItem.dataSource.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {selectedItem.entityName && <span className="text-primary">{selectedItem.entityName}</span>}
                        {selectedItem.entityName && ' • '}
                        {selectedItem.dataSource.group} • {selectedItem.dataSource.level} Level
                      </p>
                      <p className="text-xs text-muted-foreground font-mono mt-1">
                        Instance: {selectedItem.instanceId}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {/* N/A Toggle - compact version */}
                      {canMarkNotApplicable && (
                        currentInput.isNotApplicable ? (
                          <Button variant="ghost" size="sm" onClick={handleUnmarkNotApplicable} className="gap-1 text-muted-foreground hover:text-foreground">
                            <Ban className="h-3 w-3" />
                            Undo N/A
                          </Button>
                        ) : (
                          <Button variant="ghost" size="sm" onClick={handleOpenNADialog} className="gap-1 text-muted-foreground hover:text-foreground">
                            <Ban className="h-3 w-3" />
                            N/A
                          </Button>
                        )
                      )}
                      <Badge className={statusConfig[currentInput.isNotApplicable ? 'not_applicable' : currentInput.status].className}>
                        {statusConfig[currentInput.isNotApplicable ? 'not_applicable' : currentInput.status].label}
                      </Badge>
                    </div>
                  </div>
                </div>

                {currentInput.isNotApplicable ? (
                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <Ban className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p className="font-medium">Marked as Not Applicable</p>
                      <p className="text-sm">This data source is not required for this {selectedItem.entityType === 'stakeholder' ? 'stakeholder' : 'collateral'}.</p>
                      {currentInput.notApplicableRemarks && (
                        <div className="mt-4 p-3 bg-muted rounded-lg text-left max-w-md mx-auto">
                          <p className="text-xs font-medium text-foreground mb-1">Remarks:</p>
                          <p className="text-sm text-muted-foreground">{currentInput.notApplicableRemarks}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
                    <TabsList className="mx-4 mt-4 justify-start">
                      <TabsTrigger value="data-input">Data Input</TabsTrigger>
                      <TabsTrigger value="final-indicators">Final Indicators</TabsTrigger>
                      <TabsTrigger value="raw-data">Raw Data</TabsTrigger>
                      <TabsTrigger value="timeline">Timeline</TabsTrigger>
                    </TabsList>

                    <ScrollArea className="flex-1">
                      <div className="p-4">
                        {/* Data Input Tab */}
                        <TabsContent value="data-input" className="mt-0 space-y-4">
                          <Tabs value={activeSourceTypeTab} onValueChange={setActiveSourceTypeTab}>
                            <TabsList className="mb-4">
                              <TabsTrigger value="user-input">User Input</TabsTrigger>
                              <TabsTrigger value="upload">Upload</TabsTrigger>
                              <TabsTrigger value="api">API</TabsTrigger>
                            </TabsList>

                            {/* User Input Sub-Tab */}
                            <TabsContent value="user-input" className="space-y-4">
                              <div className="flex items-center justify-between">
                                <p className="text-sm text-muted-foreground">
                                  Enter indicator values manually for this data source instance.
                                </p>
                                <div className="flex items-center gap-2">
                                  <Label htmlFor="policy-filter-user" className="text-sm text-muted-foreground flex items-center gap-1">
                                    <Filter className="h-3 w-3" />
                                    Policy Indicators Only
                                  </Label>
                                  <Switch
                                    id="policy-filter-user"
                                    checked={showOnlyPolicyIndicators}
                                    onCheckedChange={setShowOnlyPolicyIndicators}
                                  />
                                </div>
                              </div>
                              {(() => {
                                const policyIndicatorSet = indicatorsByDataSource.get(selectedItem.dataSource.id);
                                const filteredIndicators = showOnlyPolicyIndicators
                                  ? selectedItem.dataSource.indicators.filter(ind => policyIndicatorSet?.has(ind.id))
                                  : selectedItem.dataSource.indicators;
                                
                                if (filteredIndicators.length === 0) {
                                  return (
                                    <div className="text-center py-8 text-muted-foreground">
                                      <Filter className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                      <p>No indicators {showOnlyPolicyIndicators ? 'mapped to policies' : 'available'} for this data source.</p>
                                    </div>
                                  );
                                }
                                
                                return (
                                  <div className="grid grid-cols-2 gap-4">
                                    {filteredIndicators.map((indicator) => (
                                      <IndicatorInputField
                                        key={indicator.id}
                                        indicator={{
                                          id: indicator.id,
                                          name: indicator.name,
                                          description: indicator.description,
                                          unit: indicator.unit,
                                          dataType: indicator.dataType,
                                          enumData: indicator.enumData,
                                        }}
                                        value={String(currentInput.indicatorValues[indicator.id] || '')}
                                        onChange={(value) => handleIndicatorChange(indicator.id, value)}
                                        showDataType={true}
                                      />
                                    ))}
                                  </div>
                                );
                              })()}
                              <Button onClick={handleMarkComplete} variant="outline">
                                Mark as Complete
                              </Button>
                            </TabsContent>

                            {/* Upload Sub-Tab */}
                            <TabsContent value="upload" className="space-y-4">
                              <DocumentUploadPanel 
                                caseId={id!}
                                instanceId={selectedItem.instanceId}
                                dataSourceId={selectedItem.dataSource.id}
                              />
                            </TabsContent>

                            {/* API Sub-Tab */}
                            <TabsContent value="api" className="space-y-4">
                              <ApiInvocationPanel 
                                caseId={id!}
                                instanceId={selectedItem.instanceId}
                                dataSourceId={selectedItem.dataSource.id}
                              />
                            </TabsContent>
                          </Tabs>
                        </TabsContent>

                        {/* Final Indicators Tab - Shows only policy-linked indicators */}
                        <TabsContent value="final-indicators" className="mt-0 space-y-4">
                          <div className="flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                              Final indicator values used in policy evaluation. Edited values are highlighted.
                            </p>
                            <Button 
                              onClick={handleSaveIndicators}
                              disabled={!hasUnsavedChanges() || saveIndicatorsMutation.isPending}
                              size="sm"
                              className="gap-2"
                            >
                              {saveIndicatorsMutation.isPending ? (
                                <>
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                  Saving...
                                </>
                              ) : (
                                <>
                                  <Save className="h-4 w-4" />
                                  Save Changes
                                </>
                              )}
                            </Button>
                          </div>
                          {(() => {
                            const policyIndicatorSet = indicatorsByDataSource.get(selectedItem.dataSource.id);
                            // Final Indicators always shows only policy-linked indicators
                            const filteredIndicators = selectedItem.dataSource.indicators.filter(
                              ind => policyIndicatorSet?.has(ind.id)
                            );
                            
                            if (filteredIndicators.length === 0) {
                              return (
                                <div className="text-center py-8 text-muted-foreground">
                                  <Filter className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                  <p>No indicators mapped to policies for this data source.</p>
                                </div>
                              );
                            }
                            
                            return (
                              <div className="grid grid-cols-2 gap-4">
                                {filteredIndicators.map((indicator) => {
                                  const edited = isIndicatorEdited(indicator.id);
                                  const history = getIndicatorHistory(indicator.id);
                                    return (
                                    <div key={indicator.id} className="space-y-2">
                                      <div className="flex items-center justify-end">
                                        {edited && (
                                          <span className="text-amber-600 dark:text-amber-400 text-xs flex items-center gap-1 mr-2">
                                            <Edit2 className="h-3 w-3" /> Modified
                                          </span>
                                        )}
                                        {history.length > 0 && (
                                          <Popover>
                                            <PopoverTrigger asChild>
                                              <Button variant="ghost" size="icon" className="h-6 w-6">
                                                <History className="h-3 w-3" />
                                              </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-64 bg-popover border z-50">
                                              <div className="space-y-2">
                                                <h4 className="font-medium text-sm">Change History</h4>
                                                <div className="space-y-2 max-h-40 overflow-auto">
                                                  {history.map((h, idx) => (
                                                    <div key={idx} className="text-xs border-l-2 border-muted pl-2">
                                                      <div className="text-foreground">{h.value}</div>
                                                      <div className="text-muted-foreground">
                                                        {h.changedAt.toLocaleString()} by {h.changedBy}
                                                      </div>
                                                    </div>
                                                  ))}
                                                </div>
                                              </div>
                                            </PopoverContent>
                                          </Popover>
                                        )}
                                      </div>
                                      <div className="relative">
                                        <IndicatorInputField
                                          indicator={{
                                            id: indicator.id,
                                            name: indicator.name,
                                            description: indicator.description,
                                            unit: indicator.unit,
                                            dataType: indicator.dataType,
                                            enumData: indicator.enumData,
                                          }}
                                          value={String(currentInput.indicatorValues[indicator.id] || '')}
                                          onChange={(value) => handleIndicatorChange(indicator.id, value)}
                                          showDataType={true}
                                        />
                                        {edited && (
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            className="absolute right-1 top-8 h-6 w-6"
                                            onClick={() => {
                                              const original = originalIndicatorValues[selectedItem.instanceId]?.[indicator.id];
                                              if (original !== undefined) {
                                                handleIndicatorChange(indicator.id, original);
                                              }
                                            }}
                                          >
                                            <RotateCcw className="h-3 w-3" />
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })()}
                        </TabsContent>

                        {/* Raw Data Tab */}
                        <TabsContent value="raw-data" className="mt-0">
                          <div className="space-y-4">
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <FileJson className="h-4 w-4" />
                              <span className="text-sm">
                                {currentInput.rawData 
                                  ? 'JSON response from API'
                                  : 'Raw data will appear here after API execution'}
                              </span>
                            </div>
                            <pre className="bg-muted rounded-lg p-4 text-sm overflow-auto max-h-80 font-mono">
                              {currentInput.rawData 
                                ? JSON.stringify(currentInput.rawData, null, 2)
                                : '// No data available'}
                            </pre>
                          </div>
                        </TabsContent>

                        {/* Timeline Tab */}
                        <TabsContent value="timeline" className="mt-0">
                          <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                              Case lifecycle from creation to completion.
                            </p>
                            <div className="relative">
                              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
                              <div className="space-y-6">
                                {timelineEvents.map((event, index) => {
                                  const isLast = index === timelineEvents.length - 1;
                                  return (
                                    <div key={event.id} className="relative flex gap-4">
                                      <div className={cn(
                                        "relative z-10 w-8 h-8 rounded-full flex items-center justify-center",
                                        event.status === 'processed' 
                                          ? "bg-green-500/20 text-green-500"
                                          : event.status === 'processing'
                                          ? "bg-yellow-500/20 text-yellow-500"
                                          : "bg-primary/20 text-primary"
                                      )}>
                                        {event.status === 'processed' ? (
                                          <CheckCircle2 className="h-4 w-4" />
                                        ) : event.status === 'processing' ? (
                                          <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                          <Clock className="h-4 w-4" />
                                        )}
                                      </div>
                                      <div className={cn("flex-1 pb-6", isLast && "pb-0")}>
                                        <div className="font-medium text-foreground">{event.label}</div>
                                        <div className="text-sm text-muted-foreground">
                                          {event.timestamp.toLocaleString()}
                                        </div>
                                        <div className="text-sm text-muted-foreground mt-1">
                                          {event.description}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </TabsContent>
                      </div>
                    </ScrollArea>
                  </Tabs>
                )}
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                Select a data source to view details
              </div>
            )}
          </div>
        </div>
        </>
        )}
      </div>
      
      {/* Not Applicable Dialog */}
      <Dialog open={showNADialog} onOpenChange={setShowNADialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark as Not Applicable</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              This data source will be marked as not applicable for{' '}
              <span className="font-medium text-foreground">{selectedItem?.entityName}</span>.
              Data input will be skipped.
            </p>
            <div className="space-y-2">
              <Label htmlFor="na-remarks">Remarks (Optional)</Label>
              <Textarea
                id="na-remarks"
                value={naRemarks}
                onChange={(e) => setNaRemarks(e.target.value)}
                placeholder="Enter reason for marking as not applicable..."
                className="min-h-[80px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNADialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmNotApplicable}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Mark Complete Warning Dialog */}
      <Dialog open={showMarkCompleteWarning} onOpenChange={setShowMarkCompleteWarning}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600">
              <XCircle className="h-5 w-5" />
              Missing Policy Indicators
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              The following indicators linked to policies are not filled. These are required for policy evaluation:
            </p>
            <div className="max-h-40 overflow-auto">
              <ul className="list-disc list-inside space-y-1 text-sm">
                {missingPolicyIndicators.map((name, idx) => (
                  <li key={idx} className="text-foreground">{name}</li>
                ))}
              </ul>
            </div>
            <p className="text-sm text-amber-600 bg-amber-500/10 p-3 rounded-lg">
              You can still mark this as complete, but the case assessment may be incomplete without these values.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowMarkCompleteWarning(false)}>
              Go Back & Fill
            </Button>
            <Button variant="destructive" onClick={confirmMarkComplete}>
              Mark Complete Anyway
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Stakeholders/Collaterals Dialog */}
      <EditStakeholdersCollateralsDialog
        open={showEditStakeholdersDialog}
        onOpenChange={setShowEditStakeholdersDialog}
        caseId={currentCase.id}
        existingStakeholders={currentCase.stakeholders.map(s => ({
          id: s.id,
          referenceName: s.referenceName,
          role: s.role as 'applicant' | 'co_applicant' | 'operational_contact' | 'others',
          referenceId: s.referenceId,
          stakeholderId: undefined, // Will be fetched/generated if needed
        }))}
        existingCollaterals={currentCase.collaterals.map(c => ({
          id: c.id,
          referenceName: c.referenceName,
          collateralType: c.collateralType as 'immovable_property' | 'machinery' | 'equipment' | 'stock' | 'movable_property' | 'gold' | 'others',
          referenceId: c.referenceId,
          collateralId: undefined, // Will be fetched/generated if needed
        }))}
        stakeholderConfig={stakeholderConfig}
        collateralConfig={collateralConfig}
      />
    </AppLayout>
  );
}
