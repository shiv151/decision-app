import { useState, useMemo } from 'react';
import { Play, Loader2, CheckCircle2, AlertCircle, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Skeleton } from '@/components/ui/skeleton';
import { useApiMappingsWithParams } from '@/hooks/useCaseApiData';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ApiInvocationPanelProps {
  caseId: string;
  instanceId: string;
  dataSourceId: string;
}

interface ParamValues {
  [apiId: string]: {
    [paramId: string]: string;
  };
}

export function ApiInvocationPanel({ caseId, instanceId, dataSourceId }: ApiInvocationPanelProps) {
  const { data: apiMappings, isLoading } = useApiMappingsWithParams(dataSourceId);
  const [paramValues, setParamValues] = useState<ParamValues>({});
  const [expandedApis, setExpandedApis] = useState<Set<string>>(new Set());
  const [invokedApis, setInvokedApis] = useState<Set<string>>(new Set());

  // Toggle API expansion
  const toggleApiExpanded = (apiId: string) => {
    setExpandedApis(prev => {
      const next = new Set(prev);
      if (next.has(apiId)) {
        next.delete(apiId);
      } else {
        next.add(apiId);
      }
      return next;
    });
  };

  // Handle parameter value change
  const handleParamChange = (apiId: string, paramId: string, value: string) => {
    setParamValues(prev => ({
      ...prev,
      [apiId]: {
        ...(prev[apiId] || {}),
        [paramId]: value,
      },
    }));
  };

  // Check if all required params are filled for an API
  const areAllParamsFilled = (apiId: string, params: any[]) => {
    if (!params || params.length === 0) return true;
    
    const apiParams = paramValues[apiId] || {};
    return params.every(param => {
      const value = apiParams[param.param_id] || '';
      // Check min length if specified
      if (param.param_min_len && value.length < param.param_min_len) return false;
      // At minimum, require non-empty value
      return value.trim() !== '';
    });
  };

  // Validate param value against constraints
  const validateParam = (param: any, value: string): { valid: boolean; error?: string } => {
    if (!value) return { valid: false, error: 'Required' };
    
    if (param.param_min_len && value.length < param.param_min_len) {
      return { valid: false, error: `Min ${param.param_min_len} characters` };
    }
    
    if (param.param_max_len && value.length > param.param_max_len) {
      return { valid: false, error: `Max ${param.param_max_len} characters` };
    }
    
    if (param.param_data_type === 'Number' && isNaN(Number(value))) {
      return { valid: false, error: 'Must be a number' };
    }
    
    return { valid: true };
  };

  // Handle API invocation (mock for now)
  const handleInvokeApi = (apiId: string, apiName: string) => {
    setInvokedApis(prev => new Set(prev).add(apiId));
    toast.success(`API "${apiName}" invocation triggered (mock)`);
    // In real implementation, this would call the actual API
  };

  // Get filled params count for an API
  const getFilledParamsCount = (apiId: string, params: any[]) => {
    if (!params || params.length === 0) return { filled: 0, total: 0 };
    
    const apiParams = paramValues[apiId] || {};
    const filled = params.filter(p => (apiParams[p.param_id] || '').trim() !== '').length;
    return { filled, total: params.length };
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!apiMappings || apiMappings.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>No APIs mapped to this data source.</p>
        <p className="text-xs mt-1">Configure API mappings in the Admin section.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Configure API parameters and invoke APIs to fetch data. All parameters must be filled to enable invocation.
      </p>

      {apiMappings.map((mapping) => {
        const apiMaster = mapping.data_source_api_master;
        if (!apiMaster) return null;

        const isExpanded = expandedApis.has(mapping.api_id);
        const params = mapping.params || [];
        const allFilled = areAllParamsFilled(mapping.api_id, params);
        const isInvoked = invokedApis.has(mapping.api_id);
        const { filled, total } = getFilledParamsCount(mapping.api_id, params);

        return (
          <Card key={mapping.id} className={cn(
            "transition-colors",
            isInvoked && "border-green-500/50 bg-green-500/5"
          )}>
            <Collapsible open={isExpanded} onOpenChange={() => toggleApiExpanded(mapping.api_id)}>
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors py-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      )}
                      <CardTitle className="text-base font-medium">
                        {apiMaster.api_name}
                      </CardTitle>
                      <Badge variant="outline" className="text-xs font-mono">
                        {mapping.api_id}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      {total > 0 && (
                        <Badge variant={allFilled ? "default" : "secondary"} className="text-xs">
                          {filled}/{total} params
                        </Badge>
                      )}
                      {isInvoked && (
                        <Badge className="bg-green-500/10 text-green-500 gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          Invoked
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
              </CollapsibleTrigger>

              <CollapsibleContent>
                <CardContent className="pt-0 space-y-4">
                  {params.length === 0 ? (
                    <p className="text-sm text-muted-foreground italic">
                      No parameters required for this API.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      {params.map((param) => {
                        const value = paramValues[mapping.api_id]?.[param.param_id] || '';
                        const validation = value ? validateParam(param, value) : { valid: true };
                        
                        return (
                          <div key={param.id} className="space-y-1.5">
                            <Label className="flex items-center gap-2">
                              {param.parameter_label || param.param_id}
                              {param.param_data_type && (
                                <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                  {param.param_data_type}
                                </Badge>
                              )}
                            </Label>
                            <Input
                              value={value}
                              onChange={(e) => handleParamChange(mapping.api_id, param.param_id, e.target.value)}
                              placeholder={param.parameter_request_json_path || `Enter ${param.param_id}`}
                              className={cn(
                                !validation.valid && value && "border-destructive focus-visible:ring-destructive"
                              )}
                            />
                            {!validation.valid && value && (
                              <p className="text-xs text-destructive">{validation.error}</p>
                            )}
                            {param.param_min_len || param.param_max_len ? (
                              <p className="text-xs text-muted-foreground">
                                Length: {param.param_min_len || 0} - {param.param_max_len || '∞'}
                              </p>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex justify-end pt-2">
                    <Button
                      onClick={() => handleInvokeApi(mapping.api_id, apiMaster.api_name)}
                      disabled={!allFilled || isInvoked}
                      className="gap-2"
                    >
                      {isInvoked ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          API Invoked
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4" />
                          Invoke API
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>
        );
      })}
    </div>
  );
}
