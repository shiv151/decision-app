import { useBackgroundImport } from '@/contexts/BackgroundImportContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Database, 
  Loader2, 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  Download,
  Trash2 
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import * as XLSX from 'xlsx';

export function BackgroundImportNotifications() {
  const { imports, removeImport, clearCompleted, completedImports } = useBackgroundImport();

  if (imports.length === 0) {
    return null;
  }

  const handleDownloadRejected = (imp: typeof imports[0]) => {
    if (!imp.result?.rejected.length) return;

    const rejectedData = imp.result.rejected.map(r => ({
      'Row #': r.row,
      'Error': r.error,
      ...r.data
    }));

    const ws = XLSX.utils.json_to_sheet(rejectedData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Rejected');
    XLSX.writeFile(wb, `${imp.fileName}_rejected.xlsx`);
  };

  const getModeLabel = (mode: string) => {
    switch (mode) {
      case 'clean': return 'Clean & Import';
      case 'replace': return 'Replace';
      case 'append': return 'Append';
      default: return mode;
    }
  };

  return (
    <Card data-tour="notifications" className="border-primary/20 bg-primary/5">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Database className="h-5 w-5 text-primary" />
          Background Imports
          {imports.some(i => i.status === 'running') && (
            <Badge variant="default" className="ml-2">
              {imports.filter(i => i.status === 'running').length} running
            </Badge>
          )}
        </CardTitle>
        {completedImports.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearCompleted}>
            <Trash2 className="h-4 w-4 mr-1" />
            Clear Completed
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {imports.map((imp) => (
          <div
            key={imp.id}
            className={`p-3 rounded-lg border transition-colors ${
              imp.status === 'running' 
                ? 'border-primary/30 bg-primary/5' 
                : imp.status === 'completed' && (imp.result?.failed ?? 0) === 0
                  ? 'border-green-500/30 bg-green-500/5'
                  : imp.status === 'completed'
                    ? 'border-yellow-500/30 bg-yellow-500/5'
                    : 'border-destructive/30 bg-destructive/5'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  {imp.status === 'running' ? (
                    <Loader2 className="h-4 w-4 text-primary animate-spin" />
                  ) : imp.status === 'completed' && (imp.result?.failed ?? 0) === 0 ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : imp.status === 'completed' ? (
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                  )}
                  <span className="font-medium text-sm">{imp.fileName}</span>
                  <Badge variant="outline" className="text-xs">
                    {getModeLabel(imp.mode)}
                  </Badge>
                </div>

                {imp.status === 'running' ? (
                  <div className="mt-2 space-y-1">
                    <Progress value={imp.progress} className="h-1.5" />
                    <p className="text-xs text-muted-foreground">
                      Processing {imp.recordCount} records... {Math.round(imp.progress)}%
                    </p>
                  </div>
                ) : imp.result ? (
                  <div className="mt-2 flex items-center gap-3 text-xs">
                    <span className="text-green-600 font-medium">
                      {imp.result.success} imported
                    </span>
                    {imp.result.failed > 0 && (
                      <span className="text-yellow-600 font-medium">
                        {imp.result.failed} rejected
                      </span>
                    )}
                    {imp.result.deleted !== undefined && imp.result.deleted > 0 && (
                      <span className="text-orange-600 font-medium">
                        {imp.result.deleted} deleted
                      </span>
                    )}
                    <span className="text-muted-foreground">
                      {imp.completedAt && formatDistanceToNow(imp.completedAt, { addSuffix: true })}
                    </span>
                  </div>
                ) : (
                  <p className="mt-1 text-xs text-destructive">Import failed</p>
                )}
              </div>

              <div className="flex items-center gap-1">
                {imp.status !== 'running' && imp.result?.rejected && imp.result.rejected.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDownloadRejected(imp)}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                )}
                {imp.status !== 'running' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeImport(imp.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
