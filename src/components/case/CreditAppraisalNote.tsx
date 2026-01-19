import { useState, useEffect, useMemo } from 'react';
import { FileText, Save, History, Clock, User, Edit2, Eye, IndianRupee, Building2, Briefcase, CreditCard, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { useCaseAssessmentVersions, AssessmentVersion } from '@/hooks/useCaseAssessmentVersions';

interface NoteVersion {
  id: string;
  content: string;
  savedAt: Date;
  savedBy: string;
  versionNumber: number;
}

interface CreditAppraisalNoteProps {
  caseId: string;
  caseName?: string;
}

const formatCurrency = (amount: number) => {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} L`;
  return `₹${amount.toLocaleString('en-IN')}`;
};

export function CreditAppraisalNote({ caseId, caseName }: CreditAppraisalNoteProps) {
  const { data: assessmentVersions = [] } = useCaseAssessmentVersions(caseId || null);
  const latestAssessment = assessmentVersions[0];
  const case360Data = latestAssessment?.case360_data as any;
  const hasRichData = case360Data?.summary;

  const [isEditing, setIsEditing] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<NoteVersion | null>(null);

  // Generate content from case data
  const generatedContent = useMemo(() => {
    if (!hasRichData) {
      return `The applicant demonstrates stable business operations with consistent GST filings and average monthly turnover of ₹22.5 lakh. Bureau score of 742 indicates strong credit history with no delinquencies. One minor volatility flag was observed during festive season months (Oct-Nov); however, overall eligibility criteria are met. Cash surplus of ₹1.8 lakh provides adequate repayment buffer.

**Key Strengths:**
• Strong credit score (742) with clean repayment history
• Consistent GST filings (92% compliance rate)
• Healthy average monthly balance of ₹3.2L
• No cheque bounces in the last 12 months
• Business vintage of 36+ months

**Areas of Concern:**
• Sales volatility (48%) marginally exceeds 40% threshold during festive months
• Seasonal fluctuations observed in Oct-Nov period

**Recommendation:**
Based on the overall assessment, the applicant meets the eligibility criteria for the requested loan amount. The minor volatility flag is attributed to seasonal business patterns and does not indicate underlying financial stress. Recommend approval with standard terms.`;
    }

    const summary = case360Data.summary;
    const credit = case360Data.creditProfile;
    const income = case360Data.incomeAnalysis;
    const obligation = case360Data.obligationAnalysis;
    const conditions = case360Data.conditions;

    return `**CREDIT APPRAISAL NOTE**

**Applicant Details:**
Name: ${summary.applicantName}
Loan Type: ${summary.loanType}
Requested Amount: ${formatCurrency(summary.requestedAmount)}
Risk Grade: ${summary.riskGrade}

**Executive Summary:**
The applicant ${summary.applicantName} has applied for a ${summary.loanType} with a requested amount of ${formatCurrency(summary.requestedAmount)}. After comprehensive analysis of credit bureau data, banking statements, and income documentation, the application is ${summary.decision.toUpperCase()}.

**Credit Profile Analysis:**
• Bureau Score: ${credit.bureauScore} (${credit.scoreCategory})
• Existing Loans: ${credit.existingLoans} active accounts
• Total Outstanding: ${formatCurrency(credit.totalOutstanding)}
• Late Payments (24M): ${credit.latePayments24M}
• Maximum DPD: ${credit.maxDPD} days
• Credit Enquiries (6M): ${credit.enquiries6M}
• Credit Utilization: ${credit.creditUtilization}%

The applicant maintains a ${credit.scoreCategory.toLowerCase()} credit profile with a bureau score of ${credit.bureauScore}. ${credit.latePayments24M > 0 ? `There is ${credit.latePayments24M} late payment(s) in the last 24 months which is a minor concern but within acceptable limits.` : 'No adverse payment history observed.'}

**Income & Employment Analysis:**
• Monthly Income: ${formatCurrency(income.monthlyIncome)}
• Annual Income: ${formatCurrency(income.annualIncome)}
• Income Source: ${income.incomeSource}
• Employer: ${income.employer}
• Employment Tenure: ${income.employmentTenure}
• Income Stability: ${income.incomeStability}
• Average Monthly Balance: ${formatCurrency(income.averageMonthlyBalance)}
• Salary Credits: ${income.salaryCredits}

The applicant is a ${income.incomeSource.toLowerCase()} employee with ${income.employer} for ${income.employmentTenure}. Income stability is rated as "${income.incomeStability}" with regular salary credits observed in the banking analysis.

**Obligation & Repayment Capacity:**
• Existing EMI Obligations: ${formatCurrency(obligation.existingEMI)}
• Proposed EMI: ${formatCurrency(obligation.proposedEMI)}
• Total Monthly Obligation: ${formatCurrency(obligation.totalObligation)}
• Fixed Obligation to Income Ratio (FOIR): ${obligation.foir}%
• FOIR Threshold: ${obligation.foirThreshold}%
• Status: ${obligation.foirStatus}

The applicant's FOIR of ${obligation.foir}% is ${obligation.foir < obligation.foirThreshold ? 'within' : 'above'} the threshold limit of ${obligation.foirThreshold}%, indicating ${obligation.foir < obligation.foirThreshold ? 'adequate' : 'stressed'} repayment capacity.

**Recommendation:**
${case360Data.recommendations?.map((r: string) => `• ${r}`).join('\n')}

**Loan Terms:**
• Recommended Amount: ${formatCurrency(summary.recommendedAmount)}
• Tenure: ${summary.tenure} months
• Interest Rate: ${summary.interestRate}% p.a.
• Decision Date: ${summary.decisionDate}

**Sanction Conditions:**

*Pre-Disbursement Conditions:*
${conditions?.preDisbursement?.map((c: string) => `• ${c}`).join('\n')}

*Post-Disbursement Conditions:*
${conditions?.postDisbursement?.map((c: string) => `• ${c}`).join('\n')}

**Final Decision: ${summary.decision.toUpperCase()}**

This credit appraisal note has been generated based on automated assessment. Final approval is subject to verification of all submitted documents and management discretion.`;
  }, [hasRichData, case360Data]);

  const [content, setContent] = useState(generatedContent);
  const [editContent, setEditContent] = useState(generatedContent);
  const [versions, setVersions] = useState<NoteVersion[]>([
    {
      id: 'v1',
      content: generatedContent,
      savedAt: latestAssessment ? new Date(latestAssessment.assessed_at) : new Date(Date.now() - 86400000 * 2),
      savedBy: latestAssessment?.assessed_by || 'System Generated',
      versionNumber: 1,
    },
  ]);

  // Update content when assessment data loads
  useEffect(() => {
    if (generatedContent !== content && versions.length === 1) {
      setContent(generatedContent);
      setEditContent(generatedContent);
      setVersions([{
        id: 'v1',
        content: generatedContent,
        savedAt: latestAssessment ? new Date(latestAssessment.assessed_at) : new Date(),
        savedBy: latestAssessment?.assessed_by || 'System Generated',
        versionNumber: 1,
      }]);
    }
  }, [generatedContent]);

  const handleEdit = () => {
    setEditContent(content);
    setIsEditing(true);
    setSelectedVersion(null);
  };

  const handleCancel = () => {
    setEditContent(content);
    setIsEditing(false);
  };

  const handleSave = () => {
    if (editContent.trim() === content.trim()) {
      setIsEditing(false);
      return;
    }

    const newVersion: NoteVersion = {
      id: `v${versions.length + 1}`,
      content: editContent,
      savedAt: new Date(),
      savedBy: 'Current User',
      versionNumber: versions.length + 1,
    };

    setVersions([newVersion, ...versions]);
    setContent(editContent);
    setIsEditing(false);
  };

  const handleViewVersion = (version: NoteVersion) => {
    setSelectedVersion(version);
    setIsEditing(false);
  };

  const handleRestoreVersion = (version: NoteVersion) => {
    setEditContent(version.content);
    setContent(version.content);
    
    const newVersion: NoteVersion = {
      id: `v${versions.length + 1}`,
      content: version.content,
      savedAt: new Date(),
      savedBy: 'Current User',
      versionNumber: versions.length + 1,
    };
    
    setVersions([newVersion, ...versions]);
    setSelectedVersion(null);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const displayContent = selectedVersion ? selectedVersion.content : content;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="font-display text-2xl font-bold text-foreground">
              Credit Appraisal Note
            </h1>
            <Badge variant="muted">{caseId}</Badge>
          </div>
          <p className="text-muted-foreground">
            Detailed credit assessment and recommendation {caseName && `for ${caseName}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowHistory(!showHistory)}
            className="gap-2"
          >
            <History className="h-4 w-4" />
            Version History
            <Badge variant="secondary" className="ml-1">{versions.length}</Badge>
          </Button>
          {!isEditing && !selectedVersion && (
            <Button onClick={handleEdit} size="sm" className="gap-2">
              <Edit2 className="h-4 w-4" />
              Edit Note
            </Button>
          )}
          {selectedVersion && (
            <Button 
              onClick={() => handleRestoreVersion(selectedVersion)} 
              size="sm" 
              className="gap-2"
            >
              Restore This Version
            </Button>
          )}
        </div>
      </div>

      {/* Quick Stats from Assessment */}
      {hasRichData && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg border border-border bg-card">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <User className="h-4 w-4" />
              <span className="text-sm">Applicant</span>
            </div>
            <p className="font-semibold text-foreground">{case360Data.summary.applicantName}</p>
          </div>
          <div className="p-4 rounded-lg border border-border bg-card">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <CreditCard className="h-4 w-4" />
              <span className="text-sm">Bureau Score</span>
            </div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-foreground">{case360Data.creditProfile.bureauScore}</p>
              <Badge variant="success">{case360Data.creditProfile.scoreCategory}</Badge>
            </div>
          </div>
          <div className="p-4 rounded-lg border border-border bg-card">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <IndianRupee className="h-4 w-4" />
              <span className="text-sm">Recommended Amount</span>
            </div>
            <p className="font-semibold text-success">{formatCurrency(case360Data.summary.recommendedAmount)}</p>
          </div>
          <div className="p-4 rounded-lg border border-border bg-card">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <CheckCircle2 className="h-4 w-4" />
              <span className="text-sm">Decision</span>
            </div>
            <Badge variant={case360Data.summary.decision === 'Recommended' ? 'success' : 'warning'}>
              {case360Data.summary.decision}
            </Badge>
          </div>
        </div>
      )}

      <div className="flex gap-6">
        {/* Main Content Area */}
        <div className="flex-1">
          {/* Version Viewing Banner */}
          {selectedVersion && (
            <div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-600">
                <Eye className="h-4 w-4" />
                <span className="text-sm font-medium">
                  Viewing Version {selectedVersion.versionNumber} from {formatDate(selectedVersion.savedAt)}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedVersion(null)}
                className="text-amber-600 hover:text-amber-700"
              >
                Back to Current
              </Button>
            </div>
          )}

          {/* Note Content */}
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="p-4 border-b border-border bg-muted/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                <span className="font-medium text-foreground">
                  {isEditing ? 'Editing Note' : selectedVersion ? `Version ${selectedVersion.versionNumber}` : 'Current Version'}
                </span>
              </div>
              {!isEditing && !selectedVersion && versions[0] && (
                <span className="text-xs text-muted-foreground">
                  Last saved: {formatDate(versions[0].savedAt)} by {versions[0].savedBy}
                </span>
              )}
            </div>

            <div className="p-6">
              {isEditing ? (
                <div className="space-y-4">
                  <Textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="min-h-[500px] font-mono text-sm leading-relaxed resize-none"
                    placeholder="Enter credit appraisal note..."
                  />
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">
                      Supports markdown formatting: **bold**, *italic*, • bullet points
                    </p>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" onClick={handleCancel}>
                        Cancel
                      </Button>
                      <Button onClick={handleSave} className="gap-2">
                        <Save className="h-4 w-4" />
                        Save Note
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="prose prose-sm max-w-none">
                  <div className="whitespace-pre-wrap text-foreground leading-relaxed">
                    {displayContent.split('\n').map((line, idx) => {
                      // Handle bold text
                      let formattedLine = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                      // Handle italic text
                      formattedLine = formattedLine.replace(/\*(.*?)\*/g, '<em>$1</em>');
                      
                      if (line.startsWith('•')) {
                        return (
                          <p key={idx} className="pl-4 my-1" dangerouslySetInnerHTML={{ __html: formattedLine }} />
                        );
                      }
                      if (line.startsWith('**') && line.endsWith('**')) {
                        return (
                          <h4 key={idx} className="font-semibold mt-4 mb-2 text-primary" dangerouslySetInnerHTML={{ __html: formattedLine }} />
                        );
                      }
                      if (line.trim() === '') {
                        return <br key={idx} />;
                      }
                      return (
                        <p key={idx} className="my-2" dangerouslySetInnerHTML={{ __html: formattedLine }} />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Version History Sidebar */}
        {showHistory && (
          <div className="w-80 rounded-xl border border-border bg-card overflow-hidden flex flex-col">
            <div className="p-4 border-b border-border bg-muted/30">
              <div className="flex items-center gap-2">
                <History className="h-5 w-5 text-primary" />
                <span className="font-medium text-foreground">Version History</span>
              </div>
            </div>
            <ScrollArea className="flex-1 max-h-[500px]">
              <div className="p-3 space-y-2">
                {versions.map((version, idx) => (
                  <button
                    key={version.id}
                    onClick={() => handleViewVersion(version)}
                    className={cn(
                      "w-full p-3 rounded-lg border text-left transition-colors",
                      selectedVersion?.id === version.id
                        ? "bg-primary/10 border-primary/30"
                        : "bg-card border-border hover:bg-muted/50"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm text-foreground">
                        Version {version.versionNumber}
                      </span>
                      {idx === 0 && !selectedVersion && (
                        <Badge variant="secondary" className="text-xs">Current</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>{formatDate(version.savedAt)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                      <User className="h-3 w-3" />
                      <span>{version.savedBy}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                      {version.content.substring(0, 100)}...
                    </p>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}
      </div>
    </div>
  );
}
