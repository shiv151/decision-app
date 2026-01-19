export type DecisionType = 'ftr' | 'ipa' | 'approval' | 'other';
export type BorrowerType = 'individual' | 'proprietor' | 'partnership' | 'company';
export type RuleResult = 'pass' | 'fail' | 'flag' | 'review';
export type EntityType = 'Individual' | 'Entity' | 'Both';
export type DataSourceLevel = 'Case' | 'Stakeholder' | 'Collateral';

export interface SourceTypeOption {
  id: string;
  name: string;
  enabled: boolean;
}

export interface Policy {
  id: string;
  name: string;
  category: 'KYC' | 'Credit' | 'Income' | 'Risk' | 'Compliance' | 'Identity';
  description: string;
  dataSources: string[];
  indicators: string[];
}

export interface DataSource {
  id: string;
  name: string;
  group: string;
  level: DataSourceLevel;
  entityType: EntityType;
  isMultiInstance: boolean;
  sourceTypes: SourceTypeOption[];
  indicators: Indicator[];
  variables: ComputationVariable[];
  minInstances?: number;
  maxInstances?: number;
  isPeriodic?: boolean;
  period?: string;
}

export interface Indicator {
  id: string;
  name: string;
  value?: string | number;
  status?: RuleResult;
  unit?: string;
  description?: string;
  dataType?: string;
  enumData?: string[] | null;
}

export interface ComputationVariable {
  id: string;
  name: string;
  scope: 'Industry' | 'Org' | 'Product';
  value: string | number;
  unit?: string;
}

export interface StakeholderConfig {
  allowMultiple: boolean;
  maxCount?: number;
}

export interface CollateralConfig {
  required: boolean;
  allowMultiple: boolean;
  maxCount?: number;
}

export interface DecisionApp {
  id: string;
  name: string;
  description: string;
  decisionType: DecisionType;
  borrowerTypes: BorrowerType[];
  policies: Policy[];
  dataSources: DataSource[];
  status: 'draft' | 'active' | 'archived';
  stakeholderConfig?: StakeholderConfig;
  collateralConfig?: CollateralConfig;
}

export interface CaseData {
  id: string;
  referenceId: string;
  decisionAppId: string;
  channel: 'branch' | 'dsa' | 'digital' | 'api';
  status: 'pending' | 'in_progress' | 'completed';
  finalDecision?: RuleResult;
  rulesPassed?: number;
  totalRules?: number;
  flags?: number;
  indicators: Record<string, Indicator[]>;
  createdAt: Date;
}

export interface RuleOutcome {
  id: string;
  policy: string;
  ruleGroup: string;
  rule: string;
  threshold: string;
  actual: string;
  result: RuleResult;
  reason: string;
}
