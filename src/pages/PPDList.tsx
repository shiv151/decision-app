import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Briefcase, ArrowRight, Clock, Filter } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useProductProgramDecisions } from '@/hooks/useProductProgramDecisions';
import { formatDistanceToNow } from 'date-fns';

const statusConfig: Record<string, { variant: 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'outline' | 'muted'; label: string }> = {
  draft: { variant: 'muted', label: 'Draft' },
  pending_review: { variant: 'warning', label: 'Pending Review' },
  approved: { variant: 'secondary', label: 'Approved' },
  active: { variant: 'success', label: 'Active' },
  archived: { variant: 'destructive', label: 'Archived' },
};

const decisionTypeLabels: Record<string, string> = {
  ftr: 'FTR',
  ipa: 'IPA',
  approval: 'Approval',
  other: 'Other',
};

export default function PPDList() {
  const navigate = useNavigate();
  const { data: ppds, isLoading } = useProductProgramDecisions();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredPPDs = (ppds || []).filter(ppd => {
    const matchesSearch = 
      ppd.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ppd.ppd_code || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ppd.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || ppd.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const activePPDs = (ppds || []).filter(p => p.status === 'active').length;
  const draftPPDs = (ppds || []).filter(p => p.status === 'draft').length;
  const pendingPPDs = (ppds || []).filter(p => p.status === 'pending_review' || p.status === 'approved').length;

  return (
    <AppLayout
      headerContent={
        <div>
          <h1 className="font-display text-xl font-semibold text-foreground">Product Program Decisions</h1>
          <p className="text-sm text-muted-foreground">Configure and manage decision applications</p>
        </div>
      }
      headerActions={
        <Button onClick={() => navigate('/apps/create')} className="gap-2">
          <Plus className="h-4 w-4" />
          Create New
        </Button>
      }
    >
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total PPDs</p>
                <p className="text-2xl font-bold">{ppds?.length || 0}</p>
              </div>
              <Briefcase className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-success">{activePPDs}</p>
              </div>
              <div className="h-8 w-8 rounded-full bg-success/10 flex items-center justify-center">
                <div className="h-3 w-3 rounded-full bg-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Draft</p>
                <p className="text-2xl font-bold text-muted-foreground">{draftPPDs}</p>
              </div>
              <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                <div className="h-3 w-3 rounded-full bg-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-warning">{pendingPPDs}</p>
              </div>
              <div className="h-8 w-8 rounded-full bg-warning/10 flex items-center justify-center">
                <div className="h-3 w-3 rounded-full bg-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, code, or description..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="pending_review">Pending Review</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* PPD List */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3 mt-2" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredPPDs.length === 0 ? (
        <Card className="py-12">
          <CardContent className="text-center">
            <Briefcase className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {searchQuery || statusFilter !== 'all' ? 'No matching PPDs found' : 'No Product Program Decisions yet'}
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery || statusFilter !== 'all' 
                ? 'Try adjusting your search or filter criteria.'
                : 'Create your first Product Program Decision to get started.'}
            </p>
            {!searchQuery && statusFilter === 'all' && (
              <Button onClick={() => navigate('/apps/create')}>
                <Plus className="h-4 w-4 mr-2" />
                Create PPD
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPPDs.map((ppd) => (
            <Card 
              key={ppd.id} 
              className="hover:border-primary/50 cursor-pointer transition-colors"
              onClick={() => navigate(`/apps/${ppd.id}`)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base truncate">{ppd.name}</CardTitle>
                    {ppd.ppd_code && (
                      <p className="text-xs text-muted-foreground font-mono mt-1">{ppd.ppd_code}</p>
                    )}
                  </div>
                  <Badge variant={statusConfig[ppd.status]?.variant || 'muted'}>
                    {statusConfig[ppd.status]?.label || ppd.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {ppd.description && (
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {ppd.description}
                  </p>
                )}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <Badge variant="outline" className="text-xs">
                        {decisionTypeLabels[ppd.decision_type] || ppd.decision_type}
                      </Badge>
                    </span>
                    <span>{ppd.ppd_policies?.length || 0} policies</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{formatDistanceToNow(new Date(ppd.updated_at), { addSuffix: true })}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
