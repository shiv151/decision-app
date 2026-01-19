import { TrendingUp, TrendingDown, Minus, BarChart3, PieChart, Users, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface IndicatorComparison {
  id: string;
  name: string;
  category: string;
  currentValue: string;
  currentNumeric: number;
  pipelineAvg: number;
  pipelineMin: number;
  pipelineMax: number;
  approvedAvg: number;
  rejectedAvg: number;
  percentile: number;
}

interface AnalyticsViewProps {
  caseId: string;
  caseName?: string;
}

// Mock indicator comparison data
const mockIndicatorComparisons: IndicatorComparison[] = [
  {
    id: 'ind-1',
    name: 'Bureau Score',
    category: 'Credit Bureau',
    currentValue: '742',
    currentNumeric: 742,
    pipelineAvg: 698,
    pipelineMin: 520,
    pipelineMax: 850,
    approvedAvg: 725,
    rejectedAvg: 612,
    percentile: 72,
  },
  {
    id: 'ind-2',
    name: 'Avg Monthly Turnover',
    category: 'GST',
    currentValue: '₹22.5L',
    currentNumeric: 2250000,
    pipelineAvg: 1850000,
    pipelineMin: 500000,
    pipelineMax: 5000000,
    approvedAvg: 2100000,
    rejectedAvg: 1200000,
    percentile: 68,
  },
  {
    id: 'ind-3',
    name: 'Filing Consistency',
    category: 'GST',
    currentValue: '92%',
    currentNumeric: 92,
    pipelineAvg: 78,
    pipelineMin: 45,
    pipelineMax: 100,
    approvedAvg: 88,
    rejectedAvg: 62,
    percentile: 85,
  },
  {
    id: 'ind-4',
    name: 'Sales Volatility',
    category: 'GST',
    currentValue: '48%',
    currentNumeric: 48,
    pipelineAvg: 42,
    pipelineMin: 15,
    pipelineMax: 85,
    approvedAvg: 35,
    rejectedAvg: 58,
    percentile: 45,
  },
  {
    id: 'ind-5',
    name: 'Avg Monthly Balance',
    category: 'Banking',
    currentValue: '₹3.2L',
    currentNumeric: 320000,
    pipelineAvg: 285000,
    pipelineMin: 50000,
    pipelineMax: 1200000,
    approvedAvg: 350000,
    rejectedAvg: 180000,
    percentile: 62,
  },
  {
    id: 'ind-6',
    name: 'Cash Surplus',
    category: 'Banking',
    currentValue: '₹1.8L',
    currentNumeric: 180000,
    pipelineAvg: 145000,
    pipelineMin: 20000,
    pipelineMax: 500000,
    approvedAvg: 175000,
    rejectedAvg: 85000,
    percentile: 70,
  },
  {
    id: 'ind-7',
    name: 'Cheque Bounces',
    category: 'Banking',
    currentValue: '0',
    currentNumeric: 0,
    pipelineAvg: 1.2,
    pipelineMin: 0,
    pipelineMax: 8,
    approvedAvg: 0.5,
    rejectedAvg: 3.2,
    percentile: 95,
  },
  {
    id: 'ind-8',
    name: 'Active Loans',
    category: 'Credit Bureau',
    currentValue: '2',
    currentNumeric: 2,
    pipelineAvg: 2.8,
    pipelineMin: 0,
    pipelineMax: 8,
    approvedAvg: 2.2,
    rejectedAvg: 3.8,
    percentile: 65,
  },
];

// Mock pipeline stats
const pipelineStats = {
  totalInPipeline: 128,
  approved: 45,
  rejected: 23,
  pending: 60,
  avgProcessingDays: 4.2,
};

export function AnalyticsView({ caseId, caseName }: AnalyticsViewProps) {
  const groupedIndicators = mockIndicatorComparisons.reduce((acc, ind) => {
    if (!acc[ind.category]) acc[ind.category] = [];
    acc[ind.category].push(ind);
    return acc;
  }, {} as Record<string, IndicatorComparison[]>);

  const avgPercentile = Math.round(
    mockIndicatorComparisons.reduce((sum, ind) => sum + ind.percentile, 0) / mockIndicatorComparisons.length
  );

  const getTrendIcon = (current: number, approvedAvg: number, rejectedAvg: number, isLowerBetter?: boolean) => {
    if (isLowerBetter) {
      if (current <= approvedAvg) return { icon: TrendingUp, className: 'text-green-600' };
      if (current >= rejectedAvg) return { icon: TrendingDown, className: 'text-destructive' };
      return { icon: Minus, className: 'text-amber-600' };
    }
    if (current >= approvedAvg) return { icon: TrendingUp, className: 'text-green-600' };
    if (current <= rejectedAvg) return { icon: TrendingDown, className: 'text-destructive' };
    return { icon: Minus, className: 'text-amber-600' };
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="font-display text-2xl font-bold text-foreground">
              Analytics View
            </h1>
            <Badge variant="muted">{caseId}</Badge>
          </div>
          <p className="text-muted-foreground">
            Compare this case with pipeline and historical decisions
          </p>
        </div>
      </div>

      {/* Pipeline Overview */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground mb-2">Overall Percentile</p>
          <div className="flex items-center gap-3">
            <div className={cn(
              "text-3xl font-display font-bold",
              avgPercentile >= 70 ? "text-green-600" : avgPercentile >= 50 ? "text-amber-600" : "text-destructive"
            )}>
              {avgPercentile}%
            </div>
            <div className="flex-1">
              <Progress value={avgPercentile} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">vs pipeline</p>
            </div>
          </div>
        </div>
        
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground mb-2">Cases in Pipeline</p>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <span className="text-2xl font-display font-bold text-foreground">{pipelineStats.totalInPipeline}</span>
          </div>
        </div>
        
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground mb-2">Approved</p>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <span className="text-2xl font-display font-bold text-foreground">{pipelineStats.approved}</span>
            <span className="text-sm text-muted-foreground">
              ({Math.round((pipelineStats.approved / pipelineStats.totalInPipeline) * 100)}%)
            </span>
          </div>
        </div>
        
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground mb-2">Rejected</p>
          <div className="flex items-center gap-2">
            <XCircle className="h-5 w-5 text-destructive" />
            <span className="text-2xl font-display font-bold text-foreground">{pipelineStats.rejected}</span>
            <span className="text-sm text-muted-foreground">
              ({Math.round((pipelineStats.rejected / pipelineStats.totalInPipeline) * 100)}%)
            </span>
          </div>
        </div>
        
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground mb-2">Pending Review</p>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <span className="text-2xl font-display font-bold text-foreground">{pipelineStats.pending}</span>
          </div>
        </div>
      </div>

      {/* Indicator Comparisons by Category */}
      <div className="space-y-6">
        {Object.entries(groupedIndicators).map(([category, indicators]) => (
          <div key={category} className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="p-4 border-b border-border bg-muted/30">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                <h3 className="font-display font-semibold text-foreground">{category}</h3>
              </div>
            </div>
            <div className="divide-y divide-border">
              {indicators.map(indicator => {
                const isLowerBetter = indicator.name.includes('Bounce') || indicator.name.includes('Volatility');
                const trend = getTrendIcon(indicator.currentNumeric, indicator.approvedAvg, indicator.rejectedAvg, isLowerBetter);
                const TrendIcon = trend.icon;
                
                // Calculate position on the range bar
                const range = indicator.pipelineMax - indicator.pipelineMin;
                const position = range > 0 
                  ? ((indicator.currentNumeric - indicator.pipelineMin) / range) * 100 
                  : 50;
                
                return (
                  <div key={indicator.id} className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-foreground">{indicator.name}</span>
                        <TrendIcon className={cn("h-4 w-4", trend.className)} />
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="text-lg font-display font-bold text-foreground">{indicator.currentValue}</span>
                          <span className="text-xs text-muted-foreground ml-2">Current</span>
                        </div>
                        <Badge variant="secondary">
                          {indicator.percentile}th percentile
                        </Badge>
                      </div>
                    </div>
                    
                    {/* Range Bar */}
                    <div className="relative">
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        {/* Rejected zone */}
                        <div 
                          className="absolute h-full bg-destructive/20"
                          style={{ 
                            left: 0, 
                            width: `${((indicator.rejectedAvg - indicator.pipelineMin) / range) * 100}%` 
                          }}
                        />
                        {/* Approved zone */}
                        <div 
                          className="absolute h-full bg-green-500/20"
                          style={{ 
                            left: `${((indicator.approvedAvg - indicator.pipelineMin) / range) * 100}%`,
                            right: 0
                          }}
                        />
                      </div>
                      
                      {/* Current value marker */}
                      <div 
                        className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-primary border-2 border-background shadow-md"
                        style={{ left: `calc(${Math.min(100, Math.max(0, position))}% - 6px)` }}
                      />
                    </div>
                    
                    {/* Legend */}
                    <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                      <span>Min: {indicator.pipelineMin}</span>
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-destructive/40"></span>
                          Rejected avg: {typeof indicator.rejectedAvg === 'number' && indicator.rejectedAvg >= 1000 
                            ? `₹${(indicator.rejectedAvg / 100000).toFixed(1)}L` 
                            : indicator.rejectedAvg}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-green-500/40"></span>
                          Approved avg: {typeof indicator.approvedAvg === 'number' && indicator.approvedAvg >= 1000 
                            ? `₹${(indicator.approvedAvg / 100000).toFixed(1)}L` 
                            : indicator.approvedAvg}
                        </span>
                      </div>
                      <span>Max: {indicator.pipelineMax}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
