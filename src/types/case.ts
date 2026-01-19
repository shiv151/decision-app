import { DataSource } from './vdi';

export type DataSourceStatus = 'pending' | 'input_complete' | 'processing' | 'processed' | 'failed';

export type StakeholderRole = 'applicant' | 'co_applicant' | 'operational_contact' | 'others';
export type CollateralType = 'immovable_property' | 'machinery' | 'equipment' | 'stock' | 'movable_property' | 'gold' | 'others';

export interface CaseReference {
  id: string;
  value: string;
}

export interface Stakeholder {
  id: string;
  referenceName: string;
  referenceId?: string;
  role: StakeholderRole;
}

export interface Collateral {
  id: string;
  referenceName: string;
  referenceId?: string;
  collateralType: CollateralType;
}

export interface CaseDataSourceInput {
  dataSourceId: string;
  instanceId: string; // unique instance ID for multi-instance sources
  entityId?: string; // stakeholder or collateral ID for entity-level sources
  entityType?: 'case' | 'stakeholder' | 'collateral';
  status: DataSourceStatus;
  selectedSourceType: string;
  indicatorValues: Record<string, string | number>;
  apiParams?: Record<string, string>;
  rawData?: object;
  isNotApplicable?: boolean;
  notApplicableRemarks?: string;
}

export interface Case {
  id: string;
  caseId: string;
  referenceName?: string;
  referenceIds: CaseReference[];
  decisionAppId: string;
  decisionAppName: string;
  status: 'draft' | 'in_progress' | 'completed' | 'cancelled';
  stakeholders: Stakeholder[];
  collaterals: Collateral[];
  dataSourceInputs: CaseDataSourceInput[];
  createdAt: Date;
  updatedAt: Date;
}
