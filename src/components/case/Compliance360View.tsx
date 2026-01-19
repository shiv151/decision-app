import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Clock, AlertTriangle, Shield, UserCheck, FileCheck, Building } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { AssessmentVersionSelector } from './AssessmentVersionSelector';
import { useCaseAssessmentVersions, AssessmentVersion } from '@/hooks/useCaseAssessmentVersions';

interface ComplianceItem {
  id: string;
  name: string;
  category: string;
  status: 'passed' | 'pending' | 'failed' | 'review';
  details?: string;
  verifiedAt?: Date;
}

interface Compliance360ViewProps {
  caseId: string;
  caseName?: string;
}

const statusConfig = {
  passed: { icon: CheckCircle2, label: 'Verified', className: 'bg-green-500/10 text-green-600 border-green-500/20' },
  pending: { icon: Clock, label: 'Pending', className: 'bg-muted text-muted-foreground border-border' },
  failed: { icon: XCircle, label: 'Failed', className: 'bg-destructive/10 text-destructive border-destructive/20' },
  review: { icon: AlertTriangle, label: 'Under Review', className: 'bg-amber-500/10 text-amber-600 border-amber-500/20' },
};

// Mock compliance data
const mockComplianceItems: ComplianceItem[] = [
  // KYC Compliance
  { id: 'c1', name: 'PAN Verification', category: 'KYC', status: 'passed', details: 'PAN linked with Aadhaar', verifiedAt: new Date() },
  { id: 'c2', name: 'Aadhaar-PAN Name Match', category: 'KYC', status: 'passed', details: 'Name match score: 98%', verifiedAt: new Date() },
  { id: 'c3', name: 'Aadhaar Authentication', category: 'KYC', status: 'passed', details: 'OTP verified', verifiedAt: new Date() },
  { id: 'c4', name: 'CKYC Registration', category: 'KYC', status: 'pending', details: 'Awaiting CKYC registry confirmation' },
  { id: 'c5', name: 'Video KYC', category: 'KYC', status: 'review', details: 'Liveness check under review' },
  
  // AML Compliance
  { id: 'c6', name: 'PEP Check', category: 'AML', status: 'passed', details: 'Not a Politically Exposed Person', verifiedAt: new Date() },
  { id: 'c7', name: 'Sanctions Screening', category: 'AML', status: 'passed', details: 'No matches found', verifiedAt: new Date() },
  { id: 'c8', name: 'Adverse Media Check', category: 'AML', status: 'passed', details: 'No negative news', verifiedAt: new Date() },
  
  // Credit Compliance
  { id: 'c9', name: 'Bureau Data Consent', category: 'Credit', status: 'passed', details: 'Digital consent obtained', verifiedAt: new Date() },
  { id: 'c10', name: 'Wilful Defaulter Check', category: 'Credit', status: 'passed', details: 'Not in defaulter list', verifiedAt: new Date() },
  { id: 'c11', name: 'RBI Defaulter List', category: 'Credit', status: 'passed', details: 'Clean record', verifiedAt: new Date() },
  
  // Entity Compliance
  { id: 'c12', name: 'GST Registration Valid', category: 'Entity', status: 'passed', details: 'Active GST registration', verifiedAt: new Date() },
  { id: 'c13', name: 'MCA Status Active', category: 'Entity', status: 'passed', details: 'Company status: Active', verifiedAt: new Date() },
  { id: 'c14', name: 'Director DIN Check', category: 'Entity', status: 'pending', details: 'Awaiting DIN verification' },
  
  // Document Compliance
  { id: 'c15', name: 'Income Documents', category: 'Documents', status: 'passed', details: 'ITR submitted', verifiedAt: new Date() },
  { id: 'c16', name: 'Address Proof', category: 'Documents', status: 'passed', details: 'Utility bill verified', verifiedAt: new Date() },
  { id: 'c17', name: 'Business Proof', category: 'Documents', status: 'pending', details: 'Awaiting shop establishment' },
];

const categoryIcons: Record<string, React.ElementType> = {
  KYC: UserCheck,
  AML: Shield,
  Credit: FileCheck,
  Entity: Building,
  Documents: FileCheck,
};

export function Compliance360View({ caseId, caseName }: Compliance360ViewProps) {
  const { data: versions = [], isLoading: versionsLoading } = useCaseAssessmentVersions(caseId || null);
  const [selectedVersion, setSelectedVersion] = useState<AssessmentVersion | null>(null);

  // Auto-select the latest version when versions load
  useEffect(() => {
    if (versions.length > 0 && !selectedVersion) {
      setSelectedVersion(versions[0]);
    }
  }, [versions, selectedVersion]);

  // Use versioned data if available, otherwise use mock data
  const complianceItems: ComplianceItem[] = selectedVersion?.compliance360_data?.items || mockComplianceItems;

  const groupedItems = complianceItems.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, ComplianceItem[]>);

  const stats = {
    total: complianceItems.length,
    passed: complianceItems.filter(i => i.status === 'passed').length,
    pending: complianceItems.filter(i => i.status === 'pending').length,
    failed: complianceItems.filter(i => i.status === 'failed').length,
    review: complianceItems.filter(i => i.status === 'review').length,
  };

  const complianceScore = selectedVersion?.compliance_score ?? Math.round((stats.passed / stats.total) * 100);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="font-display text-2xl font-bold text-foreground">
              Compliance 360
            </h1>
            <Badge variant="muted">{caseId}</Badge>
          </div>
          <p className="text-muted-foreground">
            Regulatory compliance and verification status
          </p>
        </div>
        {/* Version Selector */}
        <AssessmentVersionSelector
          versions={versions}
          selectedVersion={selectedVersion}
          onSelectVersion={setSelectedVersion}
          isLoading={versionsLoading}
        />
      </div>

      {/* Version Indicator */}
      {selectedVersion && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 p-2 rounded-lg">
          <Badge variant={selectedVersion.assessment_type === 'initial' ? 'default' : 'secondary'}>
            Version {selectedVersion.version_number}
          </Badge>
          <span>
            Assessed on {new Date(selectedVersion.assessed_at).toLocaleString()}
            {selectedVersion.assessed_by && ` by ${selectedVersion.assessed_by}`}
          </span>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground mb-2">Compliance Score</p>
          <div className="flex items-center gap-3">
            <div className={cn(
              "text-3xl font-display font-bold",
              complianceScore >= 80 ? "text-green-600" : complianceScore >= 60 ? "text-amber-600" : "text-destructive"
            )}>
              {complianceScore}%
            </div>
            <Progress value={complianceScore} className="flex-1 h-2" />
          </div>
        </div>
        
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground mb-2">Verified</p>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <span className="text-2xl font-display font-bold text-foreground">{stats.passed}</span>
            <span className="text-sm text-muted-foreground">/ {stats.total}</span>
          </div>
        </div>
        
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground mb-2">Pending</p>
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-muted-foreground" />
            <span className="text-2xl font-display font-bold text-foreground">{stats.pending}</span>
          </div>
        </div>
        
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground mb-2">Under Review</p>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <span className="text-2xl font-display font-bold text-foreground">{stats.review}</span>
          </div>
        </div>
        
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground mb-2">Failed</p>
          <div className="flex items-center gap-2">
            <XCircle className="h-5 w-5 text-destructive" />
            <span className="text-2xl font-display font-bold text-foreground">{stats.failed}</span>
          </div>
        </div>
      </div>

      {/* Compliance Items by Category */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(groupedItems).map(([category, items]) => {
          const CategoryIcon = categoryIcons[category] || Shield;
          const categoryPassed = items.filter(i => i.status === 'passed').length;
          
          return (
            <div
              key={category}
              className="rounded-xl border border-border bg-card overflow-hidden"
            >
              <div className="p-4 border-b border-border bg-muted/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CategoryIcon className="h-5 w-5 text-primary" />
                    <h3 className="font-display font-semibold text-foreground">{category}</h3>
                  </div>
                  <Badge variant="secondary">
                    {categoryPassed}/{items.length}
                  </Badge>
                </div>
              </div>
              <div className="p-3 space-y-2">
                {items.map(item => {
                  const status = statusConfig[item.status];
                  const StatusIcon = status.icon;
                  
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "flex items-start gap-3 p-3 rounded-lg border",
                        status.className
                      )}
                    >
                      <StatusIcon className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{item.name}</p>
                        {item.details && (
                          <p className="text-xs opacity-80 mt-0.5">{item.details}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
