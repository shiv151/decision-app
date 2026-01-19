import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Zap,
  Target,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Lightbulb,
  Activity
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

// Mock data for analytics
const kpiData = {
  totalDecisions: 24759,
  totalDecisionsTrend: 8.2,
  approvalRate: 62.1,
  approvalRateTrend: -3.5,
  avgResponseTime: 179,
  avgResponseTimeTrend: 11.1,
  rejectionRate: 37.9,
  rejectionRateTrend: 3.5,
  dataSources: { connected: 8, total: 13, uptime: 99.5 }
};

const decisionOutcomesData = [
  { date: 'Week 1', approved: 1850, rejected: 950, flagged: 180 },
  { date: 'Week 2', approved: 2100, rejected: 890, flagged: 210 },
  { date: 'Week 3', approved: 1950, rejected: 1020, flagged: 165 },
  { date: 'Week 4', approved: 2250, rejected: 850, flagged: 195 },
  { date: 'Week 5', approved: 2080, rejected: 920, flagged: 220 },
  { date: 'Week 6', approved: 2350, rejected: 780, flagged: 185 },
  { date: 'Week 7', approved: 2150, rejected: 880, flagged: 175 },
  { date: 'Week 8', approved: 2400, rejected: 750, flagged: 190 },
];

const approvalTrendData = [
  { date: 'Jan', rate: 58.2 },
  { date: 'Feb', rate: 60.1 },
  { date: 'Mar', rate: 59.8 },
  { date: 'Apr', rate: 61.5 },
  { date: 'May', rate: 62.8 },
  { date: 'Jun', rate: 61.2 },
  { date: 'Jul', rate: 63.1 },
  { date: 'Aug', rate: 62.1 },
];

const policyPerformanceData = [
  { name: 'Credit Score Check', accuracy: 97.2, applications: 18569, passRate: 78 },
  { name: 'Income Verification', accuracy: 94.8, applications: 18569, passRate: 65 },
  { name: 'FOIR Assessment', accuracy: 92.1, applications: 16234, passRate: 71 },
  { name: 'KYC Validation', accuracy: 99.1, applications: 18569, passRate: 94 },
  { name: 'Employment Verification', accuracy: 88.5, applications: 14892, passRate: 82 },
  { name: 'Address Verification', accuracy: 91.3, applications: 17234, passRate: 89 },
];

const rejectionReasonsData = [
  { reason: 'Low Credit Score', count: 3245, percentage: 38 },
  { reason: 'High FOIR', count: 2156, percentage: 25 },
  { reason: 'Insufficient Income', count: 1534, percentage: 18 },
  { reason: 'KYC Mismatch', count: 892, percentage: 10 },
  { reason: 'Employment Gap', count: 567, percentage: 7 },
  { reason: 'Other', count: 175, percentage: 2 },
];

const speedToDecisionData = [
  { range: '< 1 min', count: 8542, percentage: 35 },
  { range: '1-5 min', count: 9876, percentage: 40 },
  { range: '5-15 min', count: 4123, percentage: 17 },
  { range: '15-30 min', count: 1456, percentage: 6 },
  { range: '> 30 min', count: 512, percentage: 2 },
];

const CHART_COLORS = {
  primary: 'hsl(var(--primary))',
  success: 'hsl(142 76% 36%)',
  danger: 'hsl(0 84% 60%)',
  warning: 'hsl(38 92% 50%)',
  muted: 'hsl(var(--muted-foreground))',
};

const PIE_COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#6b7280'];

export default function Analytics() {
  const [timeRange, setTimeRange] = useState('90');
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <AppLayout
      headerContent={
        <div className="flex items-center gap-3">
          <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
            <BarChart3 className="h-3.5 w-3.5 mr-1" />
            ANALYTICS
          </Badge>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="ml-4">
            <TabsList className="h-9">
              <TabsTrigger value="overview" className="text-sm">Overview</TabsTrigger>
              <TabsTrigger value="performance" className="text-sm">Performance</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      }
      headerActions={
        <div className="flex items-center gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[140px] h-9">
              <SelectValue placeholder="Time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 Days</SelectItem>
              <SelectItem value="30">Last 30 Days</SelectItem>
              <SelectItem value="90">Last 90 Days</SelectItem>
              <SelectItem value="365">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>
      }
    >
      {activeTab === 'overview' ? (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <KPICard
              icon={BarChart3}
              iconBg="bg-blue-50 dark:bg-blue-950"
              iconColor="text-blue-600"
              value={kpiData.totalDecisions.toLocaleString()}
              label="Total Decisions"
              sublabel={`Last ${timeRange} days`}
              trend={kpiData.totalDecisionsTrend}
              trendLabel="vs prev"
            />
            <KPICard
              icon={CheckCircle2}
              iconBg="bg-green-50 dark:bg-green-950"
              iconColor="text-green-600"
              value={`${kpiData.approvalRate}%`}
              label="Approval Rate"
              sublabel={`Last ${timeRange} days`}
              trend={kpiData.approvalRateTrend}
              trendLabel="vs target"
              trendType={kpiData.approvalRateTrend >= 0 ? 'positive' : 'negative'}
            />
            <KPICard
              icon={Clock}
              iconBg="bg-amber-50 dark:bg-amber-950"
              iconColor="text-amber-600"
              value={`${kpiData.avgResponseTime}ms`}
              label="Avg Response Time"
              sublabel="P95: 1647ms"
              trend={kpiData.avgResponseTimeTrend}
              trendLabel="improvement"
            />
            <KPICard
              icon={XCircle}
              iconBg="bg-red-50 dark:bg-red-950"
              iconColor="text-red-600"
              value={`${kpiData.rejectionRate}%`}
              label="Rejection Rate"
              sublabel="Top: CIBIL Score (38%)"
              trend={kpiData.rejectionRateTrend}
              trendLabel="increase"
              trendType="negative"
            />
            <KPICard
              icon={Activity}
              iconBg="bg-purple-50 dark:bg-purple-950"
              iconColor="text-purple-600"
              value={`${kpiData.dataSources.connected}/${kpiData.dataSources.total}`}
              label="Data Sources"
              sublabel={`${kpiData.dataSources.uptime}% uptime`}
              trend={0}
              showTrendIcon={false}
            />
          </div>

          {/* Insights Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InsightCard
              icon={Target}
              iconColor="text-green-600"
              borderColor="border-l-green-500"
              title="Top Performing Rule"
              description={`"Income Verification Score" achieved 97.0% accuracy this period, processing 18,569 applications with minimal false positives.`}
            />
            <InsightCard
              icon={Lightbulb}
              iconColor="text-amber-600"
              borderColor="border-l-amber-500"
              title="Optimization Opportunity"
              description={`"GST Verification Flow" taking 437ms avg. Batch processing for non-critical validations could reduce peak load by 35%.`}
            />
            <InsightCard
              icon={TrendingUp}
              iconColor="text-blue-600"
              borderColor="border-l-blue-500"
              title="Trend Alert"
              description="Average loan amount requested increased by 12%. Monitor risk exposure accordingly."
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Decision Outcomes Chart */}
            <Card className="lg:col-span-2">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-semibold">Decision Outcomes</CardTitle>
                    <CardDescription>Last 30 days</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="default" size="sm" className="h-7 text-xs">Daily</Button>
                    <Button variant="outline" size="sm" className="h-7 text-xs">Weekly</Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={decisionOutcomesData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} className="text-muted-foreground" />
                      <YAxis tick={{ fontSize: 12 }} className="text-muted-foreground" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          fontSize: '12px'
                        }}
                      />
                      <Legend />
                      <Area type="monotone" dataKey="approved" stackId="1" stroke="#22c55e" fill="#22c55e" fillOpacity={0.6} />
                      <Area type="monotone" dataKey="rejected" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} />
                      <Area type="monotone" dataKey="flagged" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Approval Rate Trend */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">Approval Rate Trend</CardTitle>
                <CardDescription>Showing decline in last 2 weeks</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={approvalTrendData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis domain={[55, 70]} tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          fontSize: '12px'
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="rate" 
                        stroke="#3b82f6" 
                        strokeWidth={2}
                        dot={{ fill: '#3b82f6', strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Speed to Decision */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-amber-500" />
                  <CardTitle className="text-base font-semibold">Speed to Decision</CardTitle>
                </div>
                <CardDescription>Distribution of processing times</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {speedToDecisionData.map((item, index) => (
                    <div key={item.range} className="flex items-center gap-4">
                      <span className="w-20 text-sm text-muted-foreground">{item.range}</span>
                      <div className="flex-1">
                        <div className="h-6 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary rounded-full flex items-center justify-end pr-2"
                            style={{ width: `${item.percentage}%` }}
                          >
                            {item.percentage >= 15 && (
                              <span className="text-xs font-medium text-primary-foreground">
                                {item.percentage}%
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <span className="w-16 text-right text-sm font-medium">
                        {item.count.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t flex justify-between text-sm">
                  <span className="text-muted-foreground">Average: <strong className="text-foreground">3.2 min</strong></span>
                  <span className="text-muted-foreground">Median: <strong className="text-foreground">2.1 min</strong></span>
                  <span className="text-muted-foreground">P95: <strong className="text-foreground">12.4 min</strong></span>
                </div>
              </CardContent>
            </Card>

            {/* Rejection Reasons */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  <CardTitle className="text-base font-semibold">Top Rejection Reasons</CardTitle>
                </div>
                <CardDescription>Primary causes for application rejection</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-6">
                  <div className="w-32 h-32">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={rejectionReasonsData}
                          dataKey="percentage"
                          nameKey="reason"
                          cx="50%"
                          cy="50%"
                          innerRadius={30}
                          outerRadius={50}
                        >
                          {rejectionReasonsData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex-1 space-y-2">
                    {rejectionReasonsData.map((item, index) => (
                      <div key={item.reason} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div 
                            className="h-2.5 w-2.5 rounded-full" 
                            style={{ backgroundColor: PIE_COLORS[index] }}
                          />
                          <span className="text-sm">{item.reason}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-muted-foreground">
                            {item.count.toLocaleString()}
                          </span>
                          <span className="text-sm font-medium w-10 text-right">
                            {item.percentage}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Policy Performance Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">Policy Performance Analysis</CardTitle>
              <CardDescription>Accuracy and efficacy metrics for each policy rule</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Policy Rule</th>
                      <th className="text-center py-3 px-4 font-medium text-muted-foreground">Applications</th>
                      <th className="text-center py-3 px-4 font-medium text-muted-foreground">Pass Rate</th>
                      <th className="text-center py-3 px-4 font-medium text-muted-foreground">Accuracy</th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">Trend</th>
                    </tr>
                  </thead>
                  <tbody>
                    {policyPerformanceData.map((policy, index) => (
                      <tr key={policy.name} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="py-3 px-4 font-medium">{policy.name}</td>
                        <td className="text-center py-3 px-4 text-muted-foreground">
                          {policy.applications.toLocaleString()}
                        </td>
                        <td className="text-center py-3 px-4">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-green-500 rounded-full"
                                style={{ width: `${policy.passRate}%` }}
                              />
                            </div>
                            <span className="text-sm">{policy.passRate}%</span>
                          </div>
                        </td>
                        <td className="text-center py-3 px-4">
                          <Badge 
                            variant={policy.accuracy >= 95 ? 'default' : policy.accuracy >= 90 ? 'secondary' : 'outline'}
                            className={policy.accuracy >= 95 ? 'bg-green-500/10 text-green-600 border-green-500/20' : ''}
                          >
                            {policy.accuracy}%
                          </Badge>
                        </td>
                        <td className="text-right py-3 px-4">
                          {index % 2 === 0 ? (
                            <span className="inline-flex items-center gap-1 text-green-600 text-sm">
                              <ArrowUpRight className="h-4 w-4" />
                              +2.1%
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-red-600 text-sm">
                              <ArrowDownRight className="h-4 w-4" />
                              -1.3%
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Charts for Performance */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">Policy Accuracy Comparison</CardTitle>
                <CardDescription>Accuracy rates across all policies</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={policyPerformanceData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis type="number" domain={[80, 100]} tick={{ fontSize: 12 }} />
                      <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={120} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          fontSize: '12px'
                        }}
                      />
                      <Bar dataKey="accuracy" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">Decision Consistency</CardTitle>
                <CardDescription>Same vs different outcomes across retries</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center gap-8">
                  <div className="h-[250px] w-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Consistent', value: 92 },
                            { name: 'Different', value: 8 },
                          ]}
                          dataKey="value"
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                        >
                          <Cell fill="#22c55e" />
                          <Cell fill="#ef4444" />
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="h-4 w-4 rounded bg-green-500" />
                      <div>
                        <p className="font-semibold text-2xl">92%</p>
                        <p className="text-sm text-muted-foreground">Consistent Decisions</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-4 w-4 rounded bg-red-500" />
                      <div>
                        <p className="font-semibold text-2xl">8%</p>
                        <p className="text-sm text-muted-foreground">Different Outcomes</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

// KPI Card Component
interface KPICardProps {
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  value: string;
  label: string;
  sublabel?: string;
  trend: number;
  trendLabel?: string;
  trendType?: 'positive' | 'negative';
  showTrendIcon?: boolean;
}

function KPICard({ 
  icon: Icon, 
  iconBg, 
  iconColor, 
  value, 
  label, 
  sublabel, 
  trend, 
  trendLabel,
  trendType,
  showTrendIcon = true
}: KPICardProps) {
  const isPositive = trendType === 'positive' || (trendType === undefined && trend >= 0);
  
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className={`p-2.5 rounded-xl ${iconBg}`}>
            <Icon className={`h-5 w-5 ${iconColor}`} />
          </div>
          {showTrendIcon && trend !== 0 && (
            <Badge 
              variant="outline" 
              className={`text-xs ${isPositive ? 'bg-green-50 text-green-600 border-green-200' : 'bg-red-50 text-red-600 border-red-200'}`}
            >
              {isPositive ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : <ArrowDownRight className="h-3 w-3 mr-0.5" />}
              {Math.abs(trend)}%
            </Badge>
          )}
        </div>
        <div className="mt-3">
          <p className="text-2xl font-bold tracking-tight">{value}</p>
          <p className="text-sm text-muted-foreground mt-0.5">{label}</p>
          {sublabel && (
            <p className="text-xs text-muted-foreground mt-1">
              {trendLabel && trend !== 0 && (
                <span className={isPositive ? 'text-green-600' : 'text-red-600'}>
                  {trend >= 0 ? '+' : ''}{trend}% {trendLabel}
                </span>
              )}
              {!trendLabel && sublabel}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Insight Card Component
interface InsightCardProps {
  icon: React.ElementType;
  iconColor: string;
  borderColor: string;
  title: string;
  description: string;
}

function InsightCard({ icon: Icon, iconColor, borderColor, title, description }: InsightCardProps) {
  return (
    <Card className={`border-l-4 ${borderColor}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Icon className={`h-5 w-5 mt-0.5 ${iconColor}`} />
          <div>
            <p className="font-medium text-sm">{title}</p>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
