import { useState, useMemo, useEffect } from 'react';
import { ArrowRight, ArrowLeft, Info, Database, Upload, PenLine, Plug, ChevronRight, BarChart3, Variable, Layers, FileInput, Globe, Loader2, Link2, FileCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Policy } from '@/types/vdi';
import { useDataSourcesByPolicies, DataSourceWithRelations, PolicyDataSourceMapping } from '@/hooks/useDataSources';
import { cn } from '@/lib/utils';

interface DataSourcesStepProps {
  policies: Policy[];
  onNext: (dataSourceIds: string[]) => void;
  onBack: () => void;
}

interface ConfiguredDataSource {
  sourceId: string;
  enabledCaptureModes: string[];
}

export function DataSourcesStep({ policies, onNext, onBack }: DataSourcesStepProps) {
  const policyIds = useMemo(() => policies.map(p => p.id), [policies]);
  const { data, isLoading, error } = useDataSourcesByPolicies(policyIds);
  
  const dataSources = data?.dataSources || [];
  const traceability = data?.traceability || [];
  
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('traceability');
  const [configuredSources, setConfiguredSources] = useState<Map<string, ConfiguredDataSource>>(new Map());

  // Get traceability for selected source
  const selectedTraceability = useMemo(() => {
    return traceability.find(t => t.dataSourceId === selectedSourceId);
  }, [traceability, selectedSourceId]);

  // Initialize configuration when data sources load
  useEffect(() => {
    if (dataSources.length > 0) {
      const initialConfig = new Map<string, ConfiguredDataSource>();
      dataSources.forEach(ds => {
        const enabledModes = ds.ds_capture_mode_mapping
          .filter(m => m.is_default || m.mandatory_flag)
          .map(m => m.capture_mode_id);
        initialConfig.set(ds.source_id, {
          sourceId: ds.source_id,
          enabledCaptureModes: enabledModes,
        });
      });
      setConfiguredSources(initialConfig);
      if (!selectedSourceId && dataSources.length > 0) {
        setSelectedSourceId(dataSources[0].source_id);
      }
    }
  }, [dataSources]);

  const selectedSource = dataSources?.find(ds => ds.source_id === selectedSourceId);

  const toggleCaptureMode = (sourceId: string, captureModeId: string) => {
    setConfiguredSources(prev => {
      const newMap = new Map(prev);
      const config = newMap.get(sourceId);
      if (config) {
        const modes = config.enabledCaptureModes.includes(captureModeId)
          ? config.enabledCaptureModes.filter(id => id !== captureModeId)
          : [...config.enabledCaptureModes, captureModeId];
        newMap.set(sourceId, { ...config, enabledCaptureModes: modes });
      }
      return newMap;
    });
  };

  const getSourceTypeIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('api')) return <Plug className="h-4 w-4" />;
    if (lower.includes('upload') || lower.includes('doc')) return <Upload className="h-4 w-4" />;
    if (lower.includes('user') || lower.includes('manual')) return <PenLine className="h-4 w-4" />;
    if (lower.includes('digilocker') || lower.includes('net')) return <Globe className="h-4 w-4" />;
    return <FileInput className="h-4 w-4" />;
  };

  const handleNext = () => {
    const selectedIds = dataSources?.map(ds => ds.source_id) || [];
    onNext(selectedIds);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading data sources based on selected policies...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-destructive">
        Failed to load data sources. Please try again.
      </div>
    );
  }

  if (!dataSources || dataSources.length === 0) {
    return (
      <div className="animate-fade-in">
        <div className="mb-6">
          <h2 className="font-display text-2xl font-semibold text-foreground mb-2">
            Configure Data Sources
          </h2>
          <p className="text-muted-foreground">
            No data sources found for the selected policies.
          </p>
        </div>
        <div className="text-center py-12 text-muted-foreground">
          <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>The selected policies do not have linked indicators with data sources.</p>
          <p className="text-sm mt-2">Please go back and select different policies.</p>
        </div>
        <div className="mt-8 pt-6 border-t border-border flex justify-between">
          <Button variant="ghost" size="lg" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" /> Back
          </Button>
          <Button variant="hero" size="lg" onClick={handleNext}>
            Continue Without Data Sources <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h2 className="font-display text-2xl font-semibold text-foreground mb-2">
          Configure Data Sources
        </h2>
        <p className="text-muted-foreground">
          Based on selected policies, the following data sources are required.
        </p>
      </div>

      <div className="flex gap-6 min-h-[480px]">
        {/* Left Panel - Data Source List */}
        <div className="w-72 shrink-0 rounded-xl border border-border bg-card overflow-hidden">
          <div className="p-4 border-b border-border bg-secondary/30">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Database className="h-4 w-4 text-accent" />
              Data Sources
            </div>
            <p className="text-xs text-muted-foreground mt-1">{dataSources.length} sources required</p>
          </div>
          <ScrollArea className="h-[420px]">
            <div className="p-2 space-y-1">
              {dataSources.map((ds) => {
                const isSelected = selectedSource?.source_id === ds.source_id;
                const config = configuredSources.get(ds.source_id);
                const enabledModes = config?.enabledCaptureModes.length || 0;
                return (
                  <button
                    key={ds.source_id}
                    onClick={() => {
                      setSelectedSourceId(ds.source_id);
                      setActiveTab('traceability');
                    }}
                    className={cn(
                      "w-full text-left p-3 rounded-lg transition-all",
                      isSelected
                        ? "bg-accent/10 border border-accent/30"
                        : "hover:bg-secondary/50 border border-transparent"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm text-foreground">{ds.source_id.replace(/_/g, ' ')}</span>
                      {isSelected && <ChevronRight className="h-4 w-4 text-accent" />}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                      <span>{ds.data_source_group}</span>
                      <span>•</span>
                      <span>{ds.level}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {enabledModes} capture modes
                      </Badge>
                      {ds.multiple_instance && (
                        <Badge variant="muted" className="text-xs">Multi</Badge>
                      )}
                      {ds.entity_type && ds.entity_type !== 'Both' && (
                        <Badge variant="secondary" className="text-xs">{ds.entity_type}</Badge>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </ScrollArea>
        </div>

        {/* Right Panel - Configuration Tabs */}
        <div className="flex-1 rounded-xl border border-border bg-card overflow-hidden">
          {selectedSource ? (
            <div className="h-full flex flex-col">
              {/* Header */}
              <div className="p-4 border-b border-border bg-secondary/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display font-semibold text-foreground">
                      {selectedSource.source_id.replace(/_/g, ' ')}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {selectedSource.data_source_group} • {selectedSource.level} Level
                      {selectedSource.entity_type && ` • ${selectedSource.entity_type}`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {selectedSource.is_periodic && (
                      <Badge variant="outline">
                        Periodic {selectedSource.period && `(${selectedSource.period})`}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                <div className="border-b border-border px-4">
                  <TabsList className="h-11 bg-transparent gap-1">
                    <TabsTrigger value="traceability" className="gap-2 data-[state=active]:bg-accent/10">
                      <Link2 className="h-4 w-4" /> Policy Linkage
                      <span className="text-xs text-muted-foreground">
                        ({selectedTraceability?.policies.length || 0})
                      </span>
                    </TabsTrigger>
                    <TabsTrigger value="indicators" className="gap-2 data-[state=active]:bg-accent/10">
                      <BarChart3 className="h-4 w-4" /> Indicators
                      <span className="text-xs text-muted-foreground">
                        ({selectedSource.indicator_master?.length || 0})
                      </span>
                    </TabsTrigger>
                    <TabsTrigger value="capture-modes" className="gap-2 data-[state=active]:bg-accent/10">
                      <Upload className="h-4 w-4" /> Capture Modes
                      <span className="text-xs text-muted-foreground">
                        ({selectedSource.ds_capture_mode_mapping?.length || 0})
                      </span>
                    </TabsTrigger>
                    {selectedSource.multiple_instance && (
                      <TabsTrigger value="instances" className="gap-2 data-[state=active]:bg-accent/10">
                        <Layers className="h-4 w-4" /> Instances
                      </TabsTrigger>
                    )}
                  </TabsList>
                </div>

                <ScrollArea className="flex-1 p-4">
                  <TabsContent value="traceability" className="mt-0">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                      <Info className="h-4 w-4" />
                      Policies that require this data source
                    </div>
                    {selectedTraceability && selectedTraceability.policies.length > 0 ? (
                      <div className="space-y-4">
                        {selectedTraceability.policies.map(policy => (
                          <div 
                            key={policy.policyId} 
                            className="p-4 rounded-lg border border-border bg-secondary/30"
                          >
                            <div className="flex items-center gap-2 mb-3">
                              <FileCheck className="h-4 w-4 text-accent" />
                              <span className="font-medium text-foreground">{policy.policyName}</span>
                            </div>
                            <div className="pl-6">
                              <p className="text-xs text-muted-foreground mb-2">
                                Required indicators ({policy.indicators.length}):
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {policy.indicators.slice(0, 8).map(ind => (
                                  <Badge 
                                    key={ind.indicatorId} 
                                    variant="outline" 
                                    className="text-xs"
                                  >
                                    {ind.indicatorName}
                                  </Badge>
                                ))}
                                {policy.indicators.length > 8 && (
                                  <Badge variant="muted" className="text-xs">
                                    +{policy.indicators.length - 8} more
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-8">
                        No policy linkage found for this data source
                      </p>
                    )}
                  </TabsContent>

                  <TabsContent value="indicators" className="mt-0">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                      <Info className="h-4 w-4" />
                      Indicators computed from this data source
                    </div>
                    {selectedSource.indicator_master && selectedSource.indicator_master.length > 0 ? (
                      <div className="grid sm:grid-cols-2 gap-3">
                        {selectedSource.indicator_master.slice(0, 20).map(ind => (
                          <div key={ind.indicator_id} className="p-4 rounded-lg border border-border bg-secondary/30">
                            <div className="font-medium text-foreground text-sm">{ind.indicator_name}</div>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="outline" className="text-xs">{ind.indicator_category}</Badge>
                              {ind.data_type && (
                                <Badge variant="muted" className="text-xs">{ind.data_type}</Badge>
                              )}
                            </div>
                          </div>
                        ))}
                        {selectedSource.indicator_master.length > 20 && (
                          <div className="col-span-2 text-center text-sm text-muted-foreground py-4">
                            + {selectedSource.indicator_master.length - 20} more indicators
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-8">
                        No indicators defined for this data source
                      </p>
                    )}
                  </TabsContent>

                  <TabsContent value="capture-modes" className="mt-0">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                      <Info className="h-4 w-4" />
                      Select which capture modes are allowed for data collection
                    </div>
                    {selectedSource.ds_capture_mode_mapping && selectedSource.ds_capture_mode_mapping.length > 0 ? (
                      <div className="grid gap-3">
                        {selectedSource.ds_capture_mode_mapping.map(mapping => {
                          const config = configuredSources.get(selectedSource.source_id);
                          const isEnabled = config?.enabledCaptureModes.includes(mapping.capture_mode_id) || false;
                          const modeName = mapping.capture_mode_master?.capture_mode_name || mapping.capture_mode_id;
                          return (
                            <div
                              key={mapping.ds_capture_mode_map_id}
                              className={cn(
                                "flex items-center justify-between p-4 rounded-lg border transition-colors",
                                isEnabled
                                  ? "border-success/30 bg-success/5"
                                  : "border-border bg-card"
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <div className={cn("p-2 rounded-lg", isEnabled ? "bg-success/10 text-success" : "bg-muted")}>
                                  {getSourceTypeIcon(modeName)}
                                </div>
                                <div>
                                  <span className="font-medium">{modeName}</span>
                                  <div className="flex items-center gap-2 mt-1">
                                    {mapping.mandatory_flag && (
                                      <Badge variant="destructive" className="text-xs">Mandatory</Badge>
                                    )}
                                    {mapping.is_default && (
                                      <Badge variant="secondary" className="text-xs">Default</Badge>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <Switch
                                checked={isEnabled}
                                onCheckedChange={() => toggleCaptureMode(selectedSource.source_id, mapping.capture_mode_id)}
                                disabled={mapping.mandatory_flag}
                              />
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-8">
                        No capture modes configured for this data source
                      </p>
                    )}
                  </TabsContent>

                  {selectedSource.multiple_instance && (
                    <TabsContent value="instances" className="mt-0 space-y-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                        <Info className="h-4 w-4" />
                        Configure how many instances can be added per case
                      </div>
                      <div className="p-4 rounded-lg border border-border bg-card">
                        <Label className="text-sm font-medium">Minimum Instances</Label>
                        <p className="text-xs text-muted-foreground mb-2">
                          Required: {selectedSource.min_instances || 0}
                        </p>
                        <Input
                          type="number"
                          value={selectedSource.min_instances || 0}
                          className="w-24"
                          min={0}
                          disabled
                        />
                      </div>
                      <div className="p-4 rounded-lg border border-border bg-card">
                        <Label className="text-sm font-medium">Maximum Instances</Label>
                        <p className="text-xs text-muted-foreground mb-2">
                          Allowed: {selectedSource.max_instances || 'Unlimited'}
                        </p>
                        <Input
                          type="number"
                          value={selectedSource.max_instances || ''}
                          className="w-24"
                          min={1}
                          disabled
                        />
                      </div>
                    </TabsContent>
                  )}
                </ScrollArea>
              </Tabs>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              Select a data source to configure
            </div>
          )}
        </div>
      </div>

      {/* CTAs */}
      <div className="mt-8 pt-6 border-t border-border flex justify-between">
        <Button variant="ghost" size="lg" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" /> Back
        </Button>
        <Button variant="hero" size="lg" onClick={handleNext}>
          Review & Save <ArrowRight className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}