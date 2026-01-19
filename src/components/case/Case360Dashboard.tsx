import { useState, useEffect } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, TrendingUp, FileText, ChevronRight, BarChart3, IndianRupee, Calendar, Percent, User, Building2, Briefcase, CreditCard, Scale, Shield } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CaseData, RuleOutcome, RuleResult } from '@/types/vdi';
import { cn } from '@/lib/utils';
import { AssessmentVersionSelector } from './AssessmentVersionSelector';
import { useCaseAssessmentVersions, AssessmentVersion } from '@/hooks/useCaseAssessmentVersions';
import { Progress } from '@/components/ui/progress';

interface Case360DashboardProps {
  caseData: CaseData;
  ruleOutcomes: RuleOutcome[];
  caseId?: string;
}

const statusConfig: Record<RuleResult, { icon: React.ReactNode; label: string; className: string }> = {
  pass: { icon: <CheckCircle2 className="h-5 w-5" />, label: 'PASS', className: 'status-pass' },
  fail: { icon: <XCircle className="h-5 w-5" />, label: 'FAIL', className: 'status-fail' },
  flag: { icon: <AlertTriangle className="h-5 w-5" />, label: 'FLAG', className: 'status-flag' },
  review: { icon: <AlertTriangle className="h-5 w-5" />, label: 'REVIEW', className: 'status-review' },
};

const decisionColors: Record<string, string> = {
  'Recommended': 'bg-success/10 text-success border-success/30',
  'pass': 'bg-success/10 text-success border-success/30',
  'Recommend for Review': 'bg-warning/10 text-warning border-warning/30',
  'review': 'bg-warning/10 text-warning border-warning/30',
  'Rejected': 'bg-destructive/10 text-destructive border-destructive/30',
  'fail': 'bg-destructive/10 text-destructive border-destructive/30',
};

export function Case360Dashboard({ caseData, ruleOutcomes, caseId }: Case360DashboardProps) {
  const { data: versions = [], isLoading: versionsLoading } = useCaseAssessmentVersions(caseId || null);
  const [selectedVersion, setSelectedVersion] = useState<AssessmentVersion | null>(null);

  // Auto-select the latest version when versions load
  useEffect(() => {
    if (versions.length > 0 && !selectedVersion) {
      setSelectedVersion(versions[0]); // versions are sorted desc by version_number
    }
  }, [versions, selectedVersion]);

  // Check if we have rich case360_data from assessment
  const case360Data = selectedVersion?.case360_data as any;
  const hasRichData = case360Data?.summary;

  // Use versioned data if available, otherwise use live data
  const displayData = case360Data || {
    finalDecision: caseData.finalDecision,
    rulesPassed: caseData.rulesPassed,
    totalRules: caseData.totalRules,
    flags: caseData.flags,
    channel: caseData.channel,
    indicators: caseData.indicators,
    ruleOutcomes,
  };

  const displayRuleOutcomes = displayData.ruleOutcomes || ruleOutcomes;
  const decision = hasRichData ? case360Data.summary.decision : (displayData.finalDecision || 'pass');
  const decisionColorClass = decisionColors[decision] || decisionColors['pass'];

  const formatCurrency = (amount: number) => {
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} L`;
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="font-display text-2xl font-bold text-foreground">
              Case 360
            </h1>
            <Badge variant="muted">{caseData.referenceId}</Badge>
          </div>
          <p className="text-muted-foreground">
            Complete case analysis and decision explainability
          </p>
        </div>
        <div className="flex gap-3 items-center">
          {/* Version Selector */}
          <AssessmentVersionSelector
            versions={versions}
            selectedVersion={selectedVersion}
            onSelectVersion={setSelectedVersion}
            isLoading={versionsLoading}
          />
          <Button variant="outline">
            <FileText className="h-4 w-4" />
            Credit Note
          </Button>
          <Button variant="accent">
            <TrendingUp className="h-4 w-4" />
            Export Report
          </Button>
        </div>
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

      {/* Rich Case360 Data Display */}
      {hasRichData ? (
        <>
          {/* Applicant Summary Card */}
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="p-6 bg-gradient-to-r from-primary/5 via-transparent to-accent/5">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-foreground">
                      {case360Data.summary.applicantName}
                    </h2>
                    <p className="text-muted-foreground">{case360Data.summary.loanType}</p>
                  </div>
                </div>
                <div className={cn("px-4 py-2 rounded-lg border font-semibold", decisionColorClass)}>
                  {case360Data.summary.decision}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="p-4 rounded-lg bg-card border border-border">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <IndianRupee className="h-4 w-4" />
                    <span className="text-sm">Requested</span>
                  </div>
                  <p className="font-display text-xl font-bold text-foreground">
                    {formatCurrency(case360Data.summary.requestedAmount)}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-card border border-border">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <IndianRupee className="h-4 w-4" />
                    <span className="text-sm">Recommended</span>
                  </div>
                  <p className="font-display text-xl font-bold text-success">
                    {formatCurrency(case360Data.summary.recommendedAmount)}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-card border border-border">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <Calendar className="h-4 w-4" />
                    <span className="text-sm">Tenure</span>
                  </div>
                  <p className="font-display text-xl font-bold text-foreground">
                    {case360Data.summary.tenure} months
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-card border border-border">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <Percent className="h-4 w-4" />
                    <span className="text-sm">Interest Rate</span>
                  </div>
                  <p className="font-display text-xl font-bold text-foreground">
                    {case360Data.summary.interestRate}%
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-card border border-border">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <Shield className="h-4 w-4" />
                    <span className="text-sm">Risk Grade</span>
                  </div>
                  <p className="font-display text-xl font-bold text-foreground">
                    {case360Data.summary.riskGrade}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Credit & Income Analysis */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Credit Profile */}
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center gap-2 mb-4">
                <CreditCard className="h-5 w-5 text-primary" />
                <h3 className="font-display font-semibold text-lg text-foreground">Credit Profile</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Bureau Score</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-foreground">{case360Data.creditProfile.bureauScore}</span>
                    <Badge variant="success">{case360Data.creditProfile.scoreCategory}</Badge>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Existing Loans</span>
                  <span className="font-medium text-foreground">{case360Data.creditProfile.existingLoans}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Total Outstanding</span>
                  <span className="font-medium text-foreground">{formatCurrency(case360Data.creditProfile.totalOutstanding)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Late Payments (24M)</span>
                  <span className={cn("font-medium", case360Data.creditProfile.latePayments24M > 0 ? "text-warning" : "text-foreground")}>
                    {case360Data.creditProfile.latePayments24M}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Max DPD</span>
                  <span className="font-medium text-foreground">{case360Data.creditProfile.maxDPD} days</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Credit Utilization</span>
                  <div className="flex items-center gap-2">
                    <Progress value={case360Data.creditProfile.creditUtilization} className="w-20 h-2" />
                    <span className="font-medium text-foreground">{case360Data.creditProfile.creditUtilization}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Income Analysis */}
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center gap-2 mb-4">
                <Briefcase className="h-5 w-5 text-primary" />
                <h3 className="font-display font-semibold text-lg text-foreground">Income Analysis</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Monthly Income</span>
                  <span className="font-bold text-foreground">{formatCurrency(case360Data.incomeAnalysis.monthlyIncome)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Annual Income</span>
                  <span className="font-medium text-foreground">{formatCurrency(case360Data.incomeAnalysis.annualIncome)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Income Source</span>
                  <Badge variant="secondary">{case360Data.incomeAnalysis.incomeSource}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Employer</span>
                  <span className="font-medium text-foreground">{case360Data.incomeAnalysis.employer}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Employment Tenure</span>
                  <span className="font-medium text-foreground">{case360Data.incomeAnalysis.employmentTenure}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Avg Monthly Balance</span>
                  <span className="font-medium text-foreground">{formatCurrency(case360Data.incomeAnalysis.averageMonthlyBalance)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Obligation & FOIR Analysis */}
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Scale className="h-5 w-5 text-primary" />
              <h3 className="font-display font-semibold text-lg text-foreground">Obligation Analysis</h3>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-4 rounded-lg bg-muted/30">
                <p className="text-sm text-muted-foreground mb-1">Existing EMI</p>
                <p className="font-display text-xl font-bold text-foreground">{formatCurrency(case360Data.obligationAnalysis.existingEMI)}</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/30">
                <p className="text-sm text-muted-foreground mb-1">Proposed EMI</p>
                <p className="font-display text-xl font-bold text-foreground">{formatCurrency(case360Data.obligationAnalysis.proposedEMI)}</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/30">
                <p className="text-sm text-muted-foreground mb-1">Total Obligation</p>
                <p className="font-display text-xl font-bold text-foreground">{formatCurrency(case360Data.obligationAnalysis.totalObligation)}</p>
              </div>
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <p className="text-sm text-muted-foreground mb-1">FOIR</p>
                <div className="flex items-center gap-2">
                  <p className="font-display text-xl font-bold text-primary">{case360Data.obligationAnalysis.foir}%</p>
                  <Badge variant={case360Data.obligationAnalysis.foir < case360Data.obligationAnalysis.foirThreshold ? 'success' : 'warning'}>
                    {case360Data.obligationAnalysis.foirStatus}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Threshold: {case360Data.obligationAnalysis.foirThreshold}%</p>
              </div>
            </div>
          </div>

          {/* Risk Indicators */}
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="p-4 border-b border-border bg-muted/30">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                <h3 className="font-display font-semibold text-foreground">Risk Indicators</h3>
              </div>
            </div>
            <div className="divide-y divide-border">
              {case360Data.riskIndicators?.map((indicator: any, idx: number) => {
                const status = statusConfig[indicator.status as RuleResult] || statusConfig.pass;
                return (
                  <div key={idx} className="p-4 flex items-center justify-between hover:bg-muted/20 transition-colors">
                    <span className="font-medium text-foreground">{indicator.indicator}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-muted-foreground">Threshold: {indicator.threshold}</span>
                      <span className="font-medium text-foreground">{indicator.value}</span>
                      <div className={cn("px-3 py-1 rounded-full flex items-center gap-1.5", status.className)}>
                        {status.icon}
                        <span className="text-sm font-medium">{status.label}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recommendations & Conditions */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Recommendations */}
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-display font-semibold text-lg text-foreground mb-4">Recommendations</h3>
              <ul className="space-y-2">
                {case360Data.recommendations?.map((rec: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-success mt-0.5 shrink-0" />
                    <span className="text-foreground">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Conditions */}
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-display font-semibold text-lg text-foreground mb-4">Sanction Conditions</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">Pre-Disbursement</h4>
                  <ul className="space-y-1">
                    {case360Data.conditions?.preDisbursement?.map((cond: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <span className="text-warning">•</span>
                        <span className="text-foreground">{cond}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">Post-Disbursement</h4>
                  <ul className="space-y-1">
                    {case360Data.conditions?.postDisbursement?.map((cond: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <span className="text-primary">•</span>
                        <span className="text-foreground">{cond}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Fallback: Original Executive Summary */}
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="p-6 bg-gradient-to-r from-primary/5 via-transparent to-accent/5">
              <h2 className="font-display font-semibold text-lg text-foreground mb-4">
                Executive Summary
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Final Decision */}
                <div className="p-4 rounded-lg bg-card border border-border">
                  <p className="text-sm text-muted-foreground mb-2">Final Decision</p>
                  <div className={cn(
                    "inline-flex items-center gap-2 px-3 py-1.5 rounded-full border",
                    statusConfig[displayData.finalDecision || 'pass'].className
                  )}>
                    {statusConfig[displayData.finalDecision || 'pass'].icon}
                    <span className="font-display font-bold text-lg">
                      {statusConfig[displayData.finalDecision || 'pass'].label}
                    </span>
                  </div>
                </div>

                {/* Rules Passed */}
                <div className="p-4 rounded-lg bg-card border border-border">
                  <p className="text-sm text-muted-foreground mb-2">Rules Passed</p>
                  <p className="font-display text-2xl font-bold text-foreground">
                    {displayData.rulesPassed || caseData.rulesPassed} / {displayData.totalRules || caseData.totalRules}
                  </p>
                  <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-success rounded-full transition-all"
                      style={{ width: `${(((displayData.rulesPassed || caseData.rulesPassed) || 0) / ((displayData.totalRules || caseData.totalRules) || 1)) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Flags */}
                <div className="p-4 rounded-lg bg-card border border-border">
                  <p className="text-sm text-muted-foreground mb-2">Soft Flags</p>
                  <p className="font-display text-2xl font-bold text-warning">
                    {displayData.flags ?? caseData.flags}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Requires attention
                  </p>
                </div>

                {/* Channel */}
                <div className="p-4 rounded-lg bg-card border border-border">
                  <p className="text-sm text-muted-foreground mb-2">Source Channel</p>
                  <p className="font-display text-2xl font-bold text-foreground capitalize">
                    {displayData.channel || caseData.channel}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Originated from
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Indicators by Data Source */}
          <div>
            <h2 className="font-display font-semibold text-lg text-foreground mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-accent" />
              Indicators by Data Source
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(displayData.indicators || caseData.indicators).map(([sourceName, indicators], index) => (
                <div
                  key={sourceName}
                  className="rounded-xl border border-border bg-card p-5 animate-slide-up"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <h3 className="font-display font-semibold text-foreground mb-4">
                    {sourceName}
                  </h3>
                  <div className="space-y-3">
                    {(indicators as any[]).map(indicator => {
                      const status = statusConfig[indicator.status || 'pass'];
                      return (
                        <div key={indicator.id} className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">{indicator.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-foreground">
                              {indicator.value}
                            </span>
                            <div className={cn("p-1 rounded", status.className)}>
                              {status.icon}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rule Explainability */}
          <div>
            <h2 className="font-display font-semibold text-lg text-foreground mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-accent" />
              Rule Outcomes & Explainability
            </h2>
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="divide-y divide-border">
                {displayRuleOutcomes.map((outcome: RuleOutcome, index: number) => {
                  const status = statusConfig[outcome.result];
                  return (
                    <div
                      key={outcome.id}
                      className="p-5 hover:bg-secondary/30 transition-colors animate-slide-up"
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                            <span>{outcome.policy}</span>
                            <ChevronRight className="h-3 w-3" />
                            <span>{outcome.ruleGroup}</span>
                          </div>
                          <p className="font-medium text-foreground mb-2">{outcome.rule}</p>
                          <div className="flex items-center gap-4 text-sm">
                            <span className="text-muted-foreground">
                              Threshold: <span className="text-foreground font-medium">{outcome.threshold}</span>
                            </span>
                            <span className="text-muted-foreground">
                              Actual: <span className="text-foreground font-medium">{outcome.actual}</span>
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-2 italic">
                            "{outcome.reason}"
                          </p>
                        </div>
                        <Badge variant={outcome.result === 'pass' ? 'success' : outcome.result === 'flag' ? 'warning' : 'destructive'}>
                          {status.label}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
