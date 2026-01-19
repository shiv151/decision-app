import { useState } from 'react';
import { Gavel, Save, Send, Upload, Plus, Trash2, AlertCircle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type DecisionType = 'recommended' | 'recommend_review' | 'rejected' | null;

interface SanctionCondition {
  id: string;
  type: 'pre_disbursement' | 'post_disbursement' | 'general';
  condition: string;
}

interface IPADecisionViewProps {
  caseId: string;
  caseName?: string;
}

const decisionOptions = [
  { value: 'recommended', label: 'Recommended', icon: CheckCircle2, color: 'text-green-500', bgColor: 'bg-green-500/10 border-green-500/30' },
  { value: 'recommend_review', label: 'Recommend for Review', icon: Clock, color: 'text-amber-500', bgColor: 'bg-amber-500/10 border-amber-500/30' },
  { value: 'rejected', label: 'Rejected', icon: XCircle, color: 'text-destructive', bgColor: 'bg-destructive/10 border-destructive/30' },
];

const conditionTypes = [
  { value: 'pre_disbursement', label: 'Pre-Disbursement' },
  { value: 'post_disbursement', label: 'Post-Disbursement' },
  { value: 'general', label: 'General' },
];

export function IPADecisionView({ caseId, caseName }: IPADecisionViewProps) {
  const [decision, setDecision] = useState<DecisionType>(null);
  const [recommendedAmount, setRecommendedAmount] = useState('');
  const [recommendedTenure, setRecommendedTenure] = useState('');
  const [recommendedInterestRate, setRecommendedInterestRate] = useState('');
  const [remarks, setRemarks] = useState('');
  const [conditions, setConditions] = useState<SanctionCondition[]>([]);
  const [newConditionType, setNewConditionType] = useState<'pre_disbursement' | 'post_disbursement' | 'general'>('pre_disbursement');
  const [newConditionText, setNewConditionText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleAddCondition = () => {
    if (!newConditionText.trim()) {
      toast.error('Please enter a condition');
      return;
    }
    
    const newCondition: SanctionCondition = {
      id: `cond-${Date.now()}`,
      type: newConditionType,
      condition: newConditionText.trim(),
    };
    
    setConditions([...conditions, newCondition]);
    setNewConditionText('');
    toast.success('Condition added');
  };

  const handleRemoveCondition = (id: string) => {
    setConditions(conditions.filter(c => c.id !== id));
    toast.success('Condition removed');
  };

  const handleSaveDraft = () => {
    toast.success('Decision saved as draft');
  };

  const handleSubmitToLOS = async () => {
    if (!decision) {
      toast.error('Please select a decision');
      return;
    }
    
    if (decision === 'recommended' && (!recommendedAmount || !recommendedTenure || !recommendedInterestRate)) {
      toast.error('Please fill in all loan terms for recommended decision');
      return;
    }
    
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsSubmitting(false);
    toast.success('Decision submitted to LOS successfully');
  };

  const handleUploadToLOS = async () => {
    setIsUploading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsUploading(false);
    toast.success('Documents uploaded to LOS successfully');
  };

  const preConditions = conditions.filter(c => c.type === 'pre_disbursement');
  const postConditions = conditions.filter(c => c.type === 'post_disbursement');
  const generalConditions = conditions.filter(c => c.type === 'general');

  return (
    <div className="space-y-6 animate-fade-in p-1">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="font-display text-2xl font-bold text-foreground">
              IPA Decision
            </h1>
            <Badge variant="muted">{caseId}</Badge>
          </div>
          <p className="text-muted-foreground">
            Record final decision and recommendation for this case
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleSaveDraft} className="gap-2">
            <Save className="h-4 w-4" />
            Save Draft
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Decision Selection */}
        <div className="lg:col-span-2 space-y-6">
          {/* Decision Type */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gavel className="h-5 w-5 text-primary" />
                Final Decision
              </CardTitle>
              <CardDescription>
                Select your recommendation for this case
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {decisionOptions.map((option) => {
                  const Icon = option.icon;
                  const isSelected = decision === option.value;
                  return (
                    <button
                      key={option.value}
                      onClick={() => setDecision(option.value as DecisionType)}
                      className={cn(
                        "p-4 rounded-xl border-2 transition-all text-left",
                        isSelected
                          ? option.bgColor
                          : "border-border hover:border-primary/30 bg-card"
                      )}
                    >
                      <Icon className={cn("h-8 w-8 mb-3", option.color)} />
                      <h3 className="font-semibold text-foreground">{option.label}</h3>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Loan Terms */}
          {decision === 'recommended' && (
            <Card>
              <CardHeader>
                <CardTitle>Recommended Loan Terms</CardTitle>
                <CardDescription>
                  Specify the recommended loan amount, tenure, and interest rate
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Loan Amount (₹)</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="e.g., 1000000"
                      value={recommendedAmount}
                      onChange={(e) => setRecommendedAmount(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tenure">Tenure (Months)</Label>
                    <Input
                      id="tenure"
                      type="number"
                      placeholder="e.g., 36"
                      value={recommendedTenure}
                      onChange={(e) => setRecommendedTenure(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rate">Interest Rate (%)</Label>
                    <Input
                      id="rate"
                      type="number"
                      step="0.01"
                      placeholder="e.g., 12.5"
                      value={recommendedInterestRate}
                      onChange={(e) => setRecommendedInterestRate(e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Sanction Conditions */}
          <Card>
            <CardHeader>
              <CardTitle>Sanction Conditions</CardTitle>
              <CardDescription>
                Add pre-disbursement, post-disbursement, or general conditions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Add New Condition */}
              <div className="flex gap-3">
                <Select value={newConditionType} onValueChange={(v) => setNewConditionType(v as typeof newConditionType)}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {conditionTypes.map(type => (
                      <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Enter condition..."
                  value={newConditionText}
                  onChange={(e) => setNewConditionText(e.target.value)}
                  className="flex-1"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCondition()}
                />
                <Button onClick={handleAddCondition} size="icon">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {/* Conditions List */}
              {conditions.length > 0 ? (
                <ScrollArea className="h-64">
                  <div className="space-y-4">
                    {preConditions.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2">Pre-Disbursement Conditions</h4>
                        <div className="space-y-2">
                          {preConditions.map((cond, idx) => (
                            <div key={cond.id} className="flex items-start gap-2 p-3 rounded-lg bg-blue-500/5 border border-blue-500/20">
                              <span className="text-sm font-medium text-blue-500">{idx + 1}.</span>
                              <span className="flex-1 text-sm text-foreground">{cond.condition}</span>
                              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveCondition(cond.id)}>
                                <Trash2 className="h-3 w-3 text-muted-foreground" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {postConditions.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2">Post-Disbursement Conditions</h4>
                        <div className="space-y-2">
                          {postConditions.map((cond, idx) => (
                            <div key={cond.id} className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
                              <span className="text-sm font-medium text-amber-500">{idx + 1}.</span>
                              <span className="flex-1 text-sm text-foreground">{cond.condition}</span>
                              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveCondition(cond.id)}>
                                <Trash2 className="h-3 w-3 text-muted-foreground" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {generalConditions.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2">General Conditions</h4>
                        <div className="space-y-2">
                          {generalConditions.map((cond, idx) => (
                            <div key={cond.id} className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 border border-border">
                              <span className="text-sm font-medium text-muted-foreground">{idx + 1}.</span>
                              <span className="flex-1 text-sm text-foreground">{cond.condition}</span>
                              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveCondition(cond.id)}>
                                <Trash2 className="h-3 w-3 text-muted-foreground" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No conditions added yet</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Remarks */}
          <Card>
            <CardHeader>
              <CardTitle>Remarks & Justification</CardTitle>
              <CardDescription>
                Add any additional notes or justification for your decision
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Enter your remarks here..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="min-h-32"
              />
            </CardContent>
          </Card>
        </div>

        {/* Summary & Actions Sidebar */}
        <div className="space-y-6">
          {/* Decision Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Decision Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Status</span>
                  {decision ? (
                    <Badge className={cn(
                      decision === 'recommended' && 'bg-green-500/10 text-green-500',
                      decision === 'recommend_review' && 'bg-amber-500/10 text-amber-500',
                      decision === 'rejected' && 'bg-destructive/10 text-destructive'
                    )}>
                      {decisionOptions.find(d => d.value === decision)?.label}
                    </Badge>
                  ) : (
                    <Badge variant="secondary">Pending</Badge>
                  )}
                </div>
                
                {decision === 'recommended' && (
                  <>
                    <Separator />
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Loan Amount</span>
                      <span className="font-medium">
                        {recommendedAmount ? `₹${Number(recommendedAmount).toLocaleString()}` : '-'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Tenure</span>
                      <span className="font-medium">
                        {recommendedTenure ? `${recommendedTenure} months` : '-'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Interest Rate</span>
                      <span className="font-medium">
                        {recommendedInterestRate ? `${recommendedInterestRate}%` : '-'}
                      </span>
                    </div>
                  </>
                )}
                
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Conditions</span>
                  <span className="font-medium">{conditions.length}</span>
                </div>
                <div className="text-xs text-muted-foreground space-y-1">
                  <div className="flex justify-between">
                    <span>Pre-Disbursement</span>
                    <span>{preConditions.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Post-Disbursement</span>
                    <span>{postConditions.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>General</span>
                    <span>{generalConditions.length}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full gap-2" 
                size="lg"
                onClick={handleSubmitToLOS}
                disabled={!decision || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Clock className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Decision to LOS
                  </>
                )}
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full gap-2" 
                size="lg"
                onClick={handleUploadToLOS}
                disabled={isUploading}
              >
                {isUploading ? (
                  <>
                    <Clock className="h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Upload Documents to LOS
                  </>
                )}
              </Button>
              
              <p className="text-xs text-muted-foreground text-center">
                Submitting will send the decision and all documents to the Loan Origination System
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
