import { Case } from '@/types/case';

export const mockDecisionApps = [
  { 
    id: 'app-1', 
    name: 'MSME Working Capital Assessment',
    dataSources: ['Consumer Bureau', 'GST Return', 'Bank Statement SA', 'PAN', 'Aadhaar'],
    stakeholderConfig: { allowMultiple: true, maxCount: 5 },
    collateralConfig: { required: false, allowMultiple: false }
  },
  { 
    id: 'app-2', 
    name: 'Salaried Home Loan Eligibility',
    dataSources: ['Consumer Bureau', 'Salary Slip', 'Form 16', 'EPFO', 'Bank Statement SA', 'PAN', 'Aadhaar'],
    stakeholderConfig: { allowMultiple: true, maxCount: 3 },
    collateralConfig: { required: true, allowMultiple: true, maxCount: 5 }
  },
  { 
    id: 'app-3', 
    name: 'Business Loan - FTR Check',
    dataSources: ['Consumer Bureau', 'Commercial Bureau', 'GST Return', 'IT Return', 'Bank Statement CA', 'ROC-MCA'],
    stakeholderConfig: { allowMultiple: false },
    collateralConfig: { required: true, allowMultiple: true }
  },
];

export const mockCases: Case[] = [
  {
    id: 'case-uuid-1',
    caseId: 'CASE-LM2XK9-7Q3P',
    referenceName: 'Rajesh Kumar - Working Capital',
    referenceIds: [
      { id: 'ref-1', value: 'LOS-2024-001234' },
      { id: 'ref-2', value: 'CRM-RK-5678' },
    ],
    decisionAppId: 'app-1',
    decisionAppName: 'MSME Working Capital Assessment',
    status: 'in_progress',
    stakeholders: [
      { id: 'STK-ABC123', referenceName: 'Rajesh Kumar', role: 'applicant', referenceId: 'PAN-ABCDE1234F' },
      { id: 'STK-DEF456', referenceName: 'Sunita Kumar', role: 'co_applicant', referenceId: 'PAN-FGHIJ5678K' }
    ],
    collaterals: [],
    dataSourceInputs: [
      {
        dataSourceId: 'ds-consumer-bureau',
        instanceId: 'inst-001',
        status: 'processed',
        selectedSourceType: 'API',
        indicatorValues: { 'ind-1': '742', 'ind-2': '0', 'ind-3': '2', 'ind-4': '3' },
        rawData: { score: 742, dpd: 0, activeLoans: 2 },
      },
      {
        dataSourceId: 'ds-gst-return',
        instanceId: 'inst-002',
        status: 'input_complete',
        selectedSourceType: 'User Input',
        indicatorValues: { 'ind-15': '2250000', 'ind-16': '92', 'ind-17': '48', 'ind-18': '36' },
      },
      {
        dataSourceId: 'ds-bank-sa',
        instanceId: 'inst-003',
        status: 'pending',
        selectedSourceType: 'API',
        indicatorValues: {},
      },
    ],
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-16'),
  },
  {
    id: 'case-uuid-2',
    caseId: 'CASE-AB3YZ1-9K2M',
    referenceName: 'Priya Sharma - Home Loan',
    referenceIds: [
      { id: 'ref-1', value: 'HL-2024-005678' },
    ],
    decisionAppId: 'app-2',
    decisionAppName: 'Salaried Home Loan Eligibility',
    status: 'completed',
    stakeholders: [
      { id: 'STK-DEF456', referenceName: 'Priya Sharma', role: 'applicant', referenceId: 'PAN-XYZAB5678G' },
      { id: 'STK-GHI789', referenceName: 'Amit Sharma', role: 'co_applicant' }
    ],
    collaterals: [
      { id: 'COL-001', referenceName: 'Apartment - Whitefield', collateralType: 'immovable_property', referenceId: 'PROP-2024-001' }
    ],
    dataSourceInputs: [],
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-14'),
  },
  {
    id: 'case-uuid-3',
    caseId: 'CASE-CD5WQ8-4R1N',
    referenceName: 'Tech Solutions Pvt Ltd - Business Loan',
    referenceIds: [
      { id: 'ref-1', value: 'BL-2024-009876' },
      { id: 'ref-2', value: 'GSTIN-29ABCDE1234F1Z5' },
      { id: 'ref-3', value: 'CIN-U72200KA2020PTC123456' },
    ],
    decisionAppId: 'app-3',
    decisionAppName: 'Business Loan - FTR Check',
    status: 'draft',
    stakeholders: [
      { id: 'STK-JKL012', referenceName: 'Tech Solutions Pvt Ltd', role: 'applicant' }
    ],
    collaterals: [
      { id: 'COL-002', referenceName: 'Factory Building', collateralType: 'immovable_property' },
      { id: 'COL-003', referenceName: 'CNC Machinery', collateralType: 'machinery' }
    ],
    dataSourceInputs: [],
    createdAt: new Date('2024-01-18'),
    updatedAt: new Date('2024-01-18'),
  },
];
