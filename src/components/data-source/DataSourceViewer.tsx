import { useState } from 'react';
import { Database, FileText, Settings, Table, Layers, Search, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useDataSources, DataSourceWithRelations } from '@/hooks/useDataSources';
import { cn } from '@/lib/utils';

export function DataSourceViewer() {
  const { data: dataSources, isLoading, error } = useDataSources();
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Set default selection once data loads
  if (dataSources?.length && !selectedSourceId) {
    setSelectedSourceId(dataSources[0].source_id);
  }

  const selectedSource = dataSources?.find(ds => ds.source_id === selectedSourceId);

  const filteredSources = (dataSources || []).filter(ds =>
    ds.source_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ds.data_source_group.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedSources = filteredSources.reduce((acc, ds) => {
    if (!acc[ds.data_source_group]) acc[ds.data_source_group] = [];
    acc[ds.data_source_group].push(ds);
    return acc;
  }, {} as Record<string, DataSourceWithRelations[]>);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[600px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-[600px]">
        <p className="text-destructive">Failed to load data sources</p>
      </div>
    );
  }

  if (!dataSources?.length) {
    return (
      <div className="flex items-center justify-center h-[600px]">
        <p className="text-muted-foreground">No data sources found</p>
      </div>
    );
  }

  return (
    <div className="flex gap-6 h-[600px]">
      {/* Left Panel - Data Source List */}
      <div className="w-72 flex-shrink-0 border border-border rounded-xl bg-card overflow-hidden">
        <div className="p-4 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search sources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <ScrollArea className="h-[calc(100%-73px)]">
          <div className="p-2">
            {Object.entries(groupedSources).map(([group, sources]) => (
              <div key={group} className="mb-4">
                <p className="text-xs font-medium text-muted-foreground px-3 py-1">{group}</p>
                {sources.map((ds) => (
                  <button
                    key={ds.source_id}
                    onClick={() => setSelectedSourceId(ds.source_id)}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors",
                      selectedSourceId === ds.source_id
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-foreground hover:bg-muted"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="truncate">{ds.source_id}</span>
                      {ds.multiple_instance && (
                        <Badge variant="outline" className="text-xs ml-2">Multi</Badge>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Right Panel - Source Details */}
      {selectedSource && (
        <div className="flex-1 border border-border rounded-xl bg-card overflow-hidden">
          <div className="p-4 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Database className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-foreground">{selectedSource.source_id}</h3>
                <div className="flex items-center gap-2 mt-1">
                  {selectedSource.entity_type && (
                    <Badge variant="outline">{selectedSource.entity_type}</Badge>
                  )}
                  <Badge variant="muted">{selectedSource.level}</Badge>
                </div>
              </div>
            </div>
          </div>

          <Tabs defaultValue="indicators" className="h-[calc(100%-89px)]">
            <div className="px-4 border-b border-border">
              <TabsList className="h-12 bg-transparent p-0 gap-4">
                <TabsTrigger value="indicators" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-1">
                  <FileText className="h-4 w-4 mr-2" />
                  Indicators ({selectedSource.indicator_master?.length || 0})
                </TabsTrigger>
                <TabsTrigger value="captureModes" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-1">
                  <Layers className="h-4 w-4 mr-2" />
                  Capture Modes ({selectedSource.ds_capture_mode_mapping?.length || 0})
                </TabsTrigger>
                <TabsTrigger value="config" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-1">
                  <Settings className="h-4 w-4 mr-2" />
                  Configuration
                </TabsTrigger>
                {selectedSource.multiple_instance && (
                  <TabsTrigger value="instance" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-1">
                    <Table className="h-4 w-4 mr-2" />
                    Instance Config
                  </TabsTrigger>
                )}
              </TabsList>
            </div>

            <ScrollArea className="h-[calc(100%-49px)]">
              <TabsContent value="indicators" className="p-4 m-0">
                <div className="space-y-3">
                  {selectedSource.indicator_master?.map((indicator) => (
                    <div key={indicator.indicator_id} className="p-4 rounded-lg border border-border bg-muted/30">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-foreground">{indicator.indicator_name}</p>
                          <p className="text-xs text-muted-foreground mt-1">{indicator.indicator_code}</p>
                        </div>
                        <div className="flex gap-2">
                          {indicator.data_type && (
                            <Badge variant="outline">{indicator.data_type}</Badge>
                          )}
                          {indicator.indicator_category && (
                            <Badge variant="muted">{indicator.indicator_category}</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {(!selectedSource.indicator_master || selectedSource.indicator_master.length === 0) && (
                    <p className="text-muted-foreground text-center py-8">No indicators defined</p>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="captureModes" className="p-4 m-0">
                <div className="space-y-3">
                  {selectedSource.ds_capture_mode_mapping?.map((mapping) => (
                    <div key={mapping.ds_capture_mode_map_id} className="p-4 rounded-lg border border-border bg-muted/30 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">
                          {mapping.capture_mode_master?.capture_mode_name || mapping.capture_mode_id}
                        </p>
                        {mapping.capture_mode_master?.capture_mode_code && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {mapping.capture_mode_master.capture_mode_code}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {mapping.is_default && (
                          <Badge variant="secondary">Default</Badge>
                        )}
                        {mapping.mandatory_flag && (
                          <Badge variant="destructive">Mandatory</Badge>
                        )}
                        <Badge variant={mapping.is_active ? 'success' : 'muted'}>
                          {mapping.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {(!selectedSource.ds_capture_mode_mapping || selectedSource.ds_capture_mode_mapping.length === 0) && (
                    <p className="text-muted-foreground text-center py-8">No capture modes configured</p>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="config" className="p-4 m-0">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg border border-border bg-muted/30">
                      <p className="text-sm text-muted-foreground mb-1">Level</p>
                      <p className="font-medium text-foreground">{selectedSource.level}</p>
                    </div>
                    <div className="p-4 rounded-lg border border-border bg-muted/30">
                      <p className="text-sm text-muted-foreground mb-1">Entity Type</p>
                      <p className="font-medium text-foreground">{selectedSource.entity_type || 'Not specified'}</p>
                    </div>
                    <div className="p-4 rounded-lg border border-border bg-muted/30">
                      <p className="text-sm text-muted-foreground mb-1">Multiple Instance</p>
                      <p className="font-medium text-foreground">{selectedSource.multiple_instance ? 'Yes' : 'No'}</p>
                    </div>
                    <div className="p-4 rounded-lg border border-border bg-muted/30">
                      <p className="text-sm text-muted-foreground mb-1">Periodic</p>
                      <p className="font-medium text-foreground">
                        {selectedSource.is_periodic ? (selectedSource.period || 'Yes') : 'No'}
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="instance" className="p-4 m-0">
                <div className="space-y-4">
                  <div className="p-4 rounded-lg border border-border bg-muted/30">
                    <p className="text-sm text-muted-foreground mb-2">Instance Configuration</p>
                    <div className="grid grid-cols-2 gap-4 mt-3">
                      <div>
                        <p className="text-xs text-muted-foreground">Min Instances</p>
                        <p className="font-medium text-foreground">{selectedSource.min_instances || 1}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Max Instances</p>
                        <p className="font-medium text-foreground">{selectedSource.max_instances || 'Unlimited'}</p>
                      </div>
                    </div>
                  </div>
                  {selectedSource.is_periodic && (
                    <div className="p-4 rounded-lg border border-border bg-muted/30">
                      <p className="text-sm text-muted-foreground mb-2">Periodic Settings</p>
                      <p className="font-medium text-foreground">{selectedSource.period || 'Periodic data source'}</p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </div>
      )}
    </div>
  );
}