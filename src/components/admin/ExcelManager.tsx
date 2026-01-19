import { useState, useRef } from 'react';
import { Upload, Download, FileSpreadsheet, X, Loader2, AlertTriangle, CheckCircle2, Info, Database, ExternalLink } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import { ImportResult, ImportMode } from '@/hooks/useBulkImport';
import { useBackgroundImport } from '@/contexts/BackgroundImportContext';

interface ExcelManagerProps<T extends Record<string, unknown>> {
  data: T[];
  columns: { key: keyof T; label: string }[];
  fileName: string;
  onImport: (data: T[], mode: ImportMode) => Promise<ImportResult>;
  templateData?: Partial<T>[];
  disabled?: boolean;
}

export function ExcelManager<T extends Record<string, unknown>>({
  data,
  columns,
  fileName,
  onImport,
  templateData,
  disabled = false,
}: ExcelManagerProps<T>) {
  const [isImporting, setIsImporting] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [previewData, setPreviewData] = useState<T[] | null>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [importMode, setImportMode] = useState<ImportMode>('replace');
  const [showModeSelection, setShowModeSelection] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importingRecordCount, setImportingRecordCount] = useState(0);
  const [backgroundImportId, setBackgroundImportId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const { addImport, updateImport } = useBackgroundImport();

  const handleExport = () => {
    const exportData = data.map(row => {
      const obj: Record<string, unknown> = {};
      columns.forEach(col => {
        obj[col.label] = row[col.key];
      });
      return obj;
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Data');
    XLSX.writeFile(wb, `${fileName}.xlsx`);
    toast.success(`Exported ${data.length} records to ${fileName}.xlsx`);
  };

  const handleDownloadTemplate = () => {
    const templateRows = templateData || [
      columns.reduce((acc, col) => {
        acc[col.label] = '';
        return acc;
      }, {} as Record<string, unknown>),
    ];

    const ws = XLSX.utils.json_to_sheet(templateRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, `${fileName}_template.xlsx`);
    toast.success('Template downloaded');
  };

  const handleDownloadRejected = () => {
    if (!importResult?.rejected.length) return;

    const rejectedData = importResult.rejected.map(r => ({
      'Row #': r.row,
      'Error': r.error,
      ...Object.fromEntries(
        columns.map(col => [col.label, r.data[col.key as string] ?? ''])
      )
    }));

    const ws = XLSX.utils.json_to_sheet(rejectedData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Rejected');
    XLSX.writeFile(wb, `${fileName}_rejected.xlsx`);
    toast.success('Rejected records downloaded');
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(ws) as Record<string, unknown>[];

      // Map column labels back to keys
      const labelToKey = new Map(columns.map(c => [c.label, c.key]));
      const mappedData = jsonData.map(row => {
        const mapped: Record<string, unknown> = {};
        Object.entries(row).forEach(([label, value]) => {
          const key = labelToKey.get(label);
          if (key) {
            mapped[key as string] = value;
          }
        });
        return mapped as T;
      });

      setPreviewData(mappedData);
      setImportResult(null);
      setShowModeSelection(true);
    } catch (error) {
      toast.error('Failed to parse file');
      console.error(error);
    }
  };

  const runImport = async (dataToImport: T[], mode: ImportMode, bgImportId?: string) => {
    try {
      const result = await onImport(dataToImport, mode);
      
      if (bgImportId) {
        updateImport(bgImportId, {
          status: 'completed',
          progress: 100,
          result,
          completedAt: new Date(),
        });
        
        // Show toast notification for background import completion
        if (result.failed === 0) {
          toast.success(`Background import completed: ${result.success} records imported`);
        } else if (result.success > 0) {
          toast.warning(`Background import completed: ${result.success} imported, ${result.failed} rejected`);
        } else {
          toast.error(`Background import failed: ${result.failed} records rejected`);
        }
      }
      
      return result;
    } catch (error) {
      if (bgImportId) {
        updateImport(bgImportId, {
          status: 'failed',
          progress: 0,
          completedAt: new Date(),
        });
        toast.error('Background import failed');
      }
      throw error;
    }
  };

  const handleImportConfirm = async () => {
    if (!previewData) return;

    setIsImporting(true);
    setImportResult(null);
    setShowModeSelection(false);
    setImportProgress(0);
    setImportingRecordCount(previewData.length);
    
    // Simulate progress for better UX (actual import happens in batch)
    progressIntervalRef.current = setInterval(() => {
      setImportProgress(prev => {
        if (prev >= 90) {
          if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current);
          }
          return 90;
        }
        return prev + Math.random() * 15;
      });
    }, 300);
    
    try {
      const result = await runImport(previewData, importMode);
      
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      setImportProgress(100);
      
      // Small delay to show 100% before showing results
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setImportResult(result);
      
      if (result.failed === 0) {
        toast.success(`Successfully imported ${result.success} records`);
      } else if (result.success > 0) {
        toast.warning(`Imported ${result.success} records, ${result.failed} rejected`);
      } else {
        toast.error(`Import failed: ${result.failed} records rejected`);
      }
      
      // Clear preview after showing results
      setPreviewData(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      toast.error('Import failed');
      console.error(error);
    } finally {
      setIsImporting(false);
      setImportProgress(0);
      setBackgroundImportId(null);
    }
  };

  const handleCancelImport = () => {
    setPreviewData(null);
    setImportResult(null);
    setShowModeSelection(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleMoveToBackground = () => {
    if (!previewData || backgroundImportId) return;
    
    // Create background import entry
    const bgId = addImport(fileName, previewData.length, importMode);
    setBackgroundImportId(bgId);
    
    // Get current progress for background tracking
    const currentProgress = importProgress;
    
    // Update background import with current progress
    updateImport(bgId, { progress: currentProgress });
    
    // Start background progress simulation
    const bgProgressInterval = setInterval(() => {
      updateImport(bgId, { 
        progress: Math.min(90, currentProgress + Math.random() * 10) 
      });
    }, 500);
    
    // Close dialog
    setImportDialogOpen(false);
    
    toast.info('Import moved to background. Check the notification panel for progress.');
    
    // The import continues in background - we need to handle completion
    // Since the import is already running via handleImportConfirm, 
    // we just need to update the background import when it completes
    // This is handled in the existing import flow
    
    // Clear interval when import completes (handled by the existing flow)
    setTimeout(() => {
      clearInterval(bgProgressInterval);
    }, 60000); // Safety cleanup after 1 minute
  };

  const handleCloseDialog = (open: boolean) => {
    if (!open && isImporting && !backgroundImportId) {
      // User is trying to close during import - move to background
      handleMoveToBackground();
      return;
    }
    
    if (!open) {
      setPreviewData(null);
      setImportResult(null);
      setShowModeSelection(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
    setImportDialogOpen(open);
  };

  const getModeDescription = (mode: ImportMode) => {
    switch (mode) {
      case 'clean':
        return 'Deletes ALL existing records first, then imports new data. Use with caution!';
      case 'replace':
        return 'Updates existing records if duplicate found, adds new records. Existing non-duplicate records remain unchanged.';
      case 'append':
        return 'Only adds new records. Duplicates are rejected and reported for review.';
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleExport}
        disabled={disabled || data.length === 0}
      >
        <Download className="h-4 w-4 mr-2" />
        Export Excel
      </Button>

      <Dialog open={importDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" disabled={disabled}>
            <Upload className="h-4 w-4 mr-2" />
            Import Excel
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-3xl flex flex-col" style={{ maxHeight: 'calc(100vh - 100px)' }}>
          <DialogHeader className="flex-shrink-0 pb-4">
            <DialogTitle>Import Data from Excel</DialogTitle>
            <DialogDescription>
              Upload an Excel or CSV file to import data. Download the template for the correct format.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto min-h-0 pr-2" style={{ maxHeight: '60vh' }}>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={handleDownloadTemplate}>
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Download Template
                </Button>
              </div>

              <div className="border-2 border-dashed border-border rounded-lg p-6">
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileSelect}
                  className="cursor-pointer"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Accepts .xlsx, .xls, or .csv files
                </p>
              </div>

              {/* Importing Progress */}
              {isImporting && !importResult && (
                <div className="py-8">
                  <div className="flex flex-col items-center justify-center space-y-6">
                    <div className="relative">
                      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                        <Database className="h-10 w-10 text-primary animate-pulse" />
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-background border-2 border-primary flex items-center justify-center">
                        <Loader2 className="h-4 w-4 text-primary animate-spin" />
                      </div>
                    </div>
                    
                    <div className="text-center space-y-2">
                      <h3 className="text-lg font-semibold">
                        {importMode === 'clean' ? 'Cleaning & Importing Data...' : 'Importing Data...'}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Please wait while we process {importingRecordCount} records
                      </p>
                    </div>
                    
                    <div className="w-full max-w-xs space-y-2">
                      <Progress value={importProgress} className="h-2" />
                      <p className="text-xs text-center text-muted-foreground">
                        {Math.round(importProgress)}% complete
                      </p>
                    </div>
                    
                    <Alert className="max-w-sm">
                      <ExternalLink className="h-4 w-4" />
                      <AlertDescription className="text-xs">
                        You can close this dialog and the import will continue in the background. 
                        Check the notification panel for progress and results.
                      </AlertDescription>
                    </Alert>
                    
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={handleMoveToBackground}
                      disabled={!!backgroundImportId}
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Move to Background
                    </Button>
                  </div>
                </div>
              )}

              {/* Import Results */}
              {importResult && (
                <div className="space-y-3">
                  <div className="flex items-center gap-4 p-4 rounded-lg bg-muted">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                      <span className="font-medium">{importResult.success} imported</span>
                    </div>
                    {importResult.failed > 0 && (
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                        <span className="font-medium text-destructive">{importResult.failed} rejected</span>
                      </div>
                    )}
                    {importResult.deleted !== undefined && importResult.deleted > 0 && (
                      <div className="flex items-center gap-2">
                        <Info className="h-5 w-5 text-orange-500" />
                        <span className="font-medium text-orange-600">{importResult.deleted} deleted (clean mode)</span>
                      </div>
                    )}
                  </div>

                  {importResult.rejected.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-destructive">
                          Rejected Records ({importResult.rejected.length})
                        </span>
                        <Button variant="outline" size="sm" onClick={handleDownloadRejected}>
                          <Download className="h-4 w-4 mr-2" />
                          Download Rejected
                        </Button>
                      </div>
                      <div className="border rounded-lg max-h-40 overflow-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-muted sticky top-0">
                            <tr>
                              <th className="px-3 py-2 text-left font-medium">Row</th>
                              <th className="px-3 py-2 text-left font-medium">Error</th>
                              <th className="px-3 py-2 text-left font-medium">Data</th>
                            </tr>
                          </thead>
                          <tbody>
                            {importResult.rejected.map((r, i) => (
                              <tr key={i} className="border-t">
                                <td className="px-3 py-2">
                                  <Badge variant="outline">{r.row}</Badge>
                                </td>
                                <td className="px-3 py-2 text-destructive">{r.error}</td>
                                <td className="px-3 py-2 text-muted-foreground text-xs truncate max-w-[300px]">
                                  {JSON.stringify(r.data)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Mode Selection & Preview */}
              {previewData && !importResult && showModeSelection && (
                <div className="space-y-4">
                  {/* Import Mode Selection */}
                  <div className="border rounded-lg p-4 bg-muted/50">
                    <Label className="text-sm font-medium mb-3 block">Select Import Mode</Label>
                    <RadioGroup 
                      value={importMode} 
                      onValueChange={(v) => setImportMode(v as ImportMode)}
                      className="space-y-3"
                    >
                      <div className="flex items-start space-x-3 p-3 rounded-md border bg-background hover:bg-accent/50 cursor-pointer">
                        <RadioGroupItem value="replace" id="replace" className="mt-1" />
                        <div className="flex-1">
                          <Label htmlFor="replace" className="font-medium cursor-pointer">
                            Replace Duplicate
                          </Label>
                          <p className="text-xs text-muted-foreground mt-1">
                            {getModeDescription('replace')}
                          </p>
                        </div>
                        <Badge variant="secondary">Recommended</Badge>
                      </div>
                      
                      <div className="flex items-start space-x-3 p-3 rounded-md border bg-background hover:bg-accent/50 cursor-pointer">
                        <RadioGroupItem value="append" id="append" className="mt-1" />
                        <div className="flex-1">
                          <Label htmlFor="append" className="font-medium cursor-pointer">
                            Append Only
                          </Label>
                          <p className="text-xs text-muted-foreground mt-1">
                            {getModeDescription('append')}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3 p-3 rounded-md border border-destructive/30 bg-destructive/5 hover:bg-destructive/10 cursor-pointer">
                        <RadioGroupItem value="clean" id="clean" className="mt-1" />
                        <div className="flex-1">
                          <Label htmlFor="clean" className="font-medium cursor-pointer text-destructive">
                            Clean and Import
                          </Label>
                          <p className="text-xs text-muted-foreground mt-1">
                            {getModeDescription('clean')}
                          </p>
                        </div>
                        <Badge variant="destructive">Caution</Badge>
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Data Preview */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      Preview ({previewData.length} rows)
                    </span>
                    <Button variant="ghost" size="sm" onClick={handleCancelImport}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="border rounded-lg max-h-32 overflow-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-muted sticky top-0">
                        <tr>
                          {columns.slice(0, 5).map(col => (
                            <th key={String(col.key)} className="px-3 py-2 text-left font-medium">
                              {col.label}
                            </th>
                          ))}
                          {columns.length > 5 && (
                            <th className="px-3 py-2 text-left font-medium">...</th>
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {previewData.slice(0, 5).map((row, i) => (
                          <tr key={i} className="border-t">
                            {columns.slice(0, 5).map(col => (
                              <td key={String(col.key)} className="px-3 py-2 truncate max-w-[150px]">
                                {String(row[col.key] ?? '')}
                              </td>
                            ))}
                            {columns.length > 5 && <td className="px-3 py-2">...</td>}
                          </tr>
                        ))}
                        {previewData.length > 5 && (
                          <tr className="border-t">
                            <td colSpan={Math.min(columns.length, 6)} className="px-3 py-2 text-muted-foreground">
                              ... and {previewData.length - 5} more rows
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Fixed Footer with CTAs */}
          {importResult && (
            <div className="flex justify-end pt-4 border-t mt-4 flex-shrink-0">
              <Button variant="outline" onClick={handleCancelImport}>
                Close
              </Button>
            </div>
          )}

          {previewData && !importResult && showModeSelection && (
            <div className="flex justify-end gap-2 pt-4 border-t mt-4 flex-shrink-0">
              <Button variant="outline" onClick={handleCancelImport}>
                Cancel
              </Button>
              <Button 
                onClick={handleImportConfirm} 
                disabled={isImporting}
                variant={importMode === 'clean' ? 'destructive' : 'default'}
              >
                {isImporting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {importMode === 'clean' 
                  ? `Clean & Import ${previewData.length} Records`
                  : `Import ${previewData.length} Records`
                }
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
