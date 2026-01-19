import { useState, useRef } from 'react';
import { Upload, FileText, Trash2, Eye, RefreshCw, Check, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  useDocMappings, 
  useCaseDocuments, 
  useUploadDocument, 
  useDeleteDocument,
  getDocumentUrl,
  DocMapping,
  CaseDocument,
} from '@/hooks/useCaseDocuments';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface DocumentUploadPanelProps {
  caseId: string;
  instanceId: string;
  dataSourceId: string;
}

export function DocumentUploadPanel({ caseId, instanceId, dataSourceId }: DocumentUploadPanelProps) {
  const { data: docMappings, isLoading: mappingsLoading } = useDocMappings(dataSourceId);
  const { data: uploadedDocs, isLoading: docsLoading } = useCaseDocuments(caseId, instanceId);
  const uploadMutation = useUploadDocument();
  const deleteMutation = useDeleteDocument();
  
  const [uploadingMappingId, setUploadingMappingId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ doc: CaseDocument; mapping: DocMapping } | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const isLoading = mappingsLoading || docsLoading;

  const getDocsForMapping = (mappingId: string): CaseDocument[] => {
    return uploadedDocs?.filter(d => d.doc_mapping_id === mappingId) || [];
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleFileSelect = async (mapping: DocMapping, files: FileList | null) => {
    if (!files || files.length === 0) return;

    const existingDocs = getDocsForMapping(mapping.id);
    const maxFiles = mapping.max_file_count || 10;
    const maxSizeMb = mapping.max_size_mb || 10;
    const allowedTypes = mapping.file_types_allowed || [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Check file count limit
      if (existingDocs.length + i >= maxFiles) {
        toast.error(`Maximum ${maxFiles} file(s) allowed for "${mapping.document_name}"`);
        break;
      }

      // Check file size
      if (file.size > maxSizeMb * 1024 * 1024) {
        toast.error(`File "${file.name}" exceeds ${maxSizeMb}MB limit`);
        continue;
      }

      // Check file type
      if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
        toast.error(`File type "${file.type}" not allowed for "${mapping.document_name}"`);
        continue;
      }

      setUploadingMappingId(mapping.id);
      
      try {
        await uploadMutation.mutateAsync({
          caseId,
          instanceId,
          docMappingId: mapping.id,
          file,
        });
        toast.success(`"${file.name}" uploaded successfully`);
      } catch (error: any) {
        toast.error(`Failed to upload "${file.name}": ${error.message}`);
      }
    }
    
    setUploadingMappingId(null);
    
    // Reset file input
    if (fileInputRefs.current[mapping.id]) {
      fileInputRefs.current[mapping.id]!.value = '';
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    
    try {
      await deleteMutation.mutateAsync({
        documentId: deleteConfirm.doc.id,
        filePath: deleteConfirm.doc.file_path,
        caseId,
        instanceId,
      });
      toast.success('Document deleted');
    } catch (error: any) {
      toast.error(`Failed to delete: ${error.message}`);
    }
    
    setDeleteConfirm(null);
  };

  const handleView = (doc: CaseDocument) => {
    const url = getDocumentUrl(doc.file_path);
    window.open(url, '_blank');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!docMappings || docMappings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <FileText className="h-12 w-12 text-muted-foreground/50 mb-4" />
        <p className="text-muted-foreground">No document requirements for this data source</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-4 p-1">
        {docMappings.map((mapping) => {
          const docs = getDocsForMapping(mapping.id);
          const maxFiles = mapping.max_file_count || 10;
          const canUploadMore = docs.length < maxFiles;
          const isUploading = uploadingMappingId === mapping.id;
          const allowedExtensions = (mapping.file_types_allowed || [])
            .map(t => {
              if (t === 'application/pdf') return 'PDF';
              if (t === 'image/jpeg') return 'JPG';
              if (t === 'image/png') return 'PNG';
              return t.split('/')[1]?.toUpperCase() || t;
            })
            .join(', ');

          return (
            <div 
              key={mapping.id} 
              className="border border-border rounded-lg bg-card overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 bg-muted/30 border-b border-border">
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-primary" />
                  <div>
                    <h4 className="font-medium text-sm text-foreground">{mapping.document_name}</h4>
                    <p className="text-xs text-muted-foreground">
                      {allowedExtensions} • Max {mapping.max_size_mb || 10}MB • {docs.length}/{maxFiles} files
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {docs.length > 0 && (
                    <Badge variant={docs.length >= maxFiles ? 'success' : 'outline'} className="text-xs">
                      {docs.length >= maxFiles ? (
                        <><Check className="h-3 w-3 mr-1" /> Complete</>
                      ) : (
                        `${docs.length} uploaded`
                      )}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Documents List */}
              {docs.length > 0 && (
                <div className="divide-y divide-border">
                  {docs.map((doc) => (
                    <div 
                      key={doc.id} 
                      className="flex items-center justify-between px-4 py-2 hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate text-foreground">{doc.file_name}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatFileSize(doc.file_size)} • {new Date(doc.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleView(doc)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => setDeleteConfirm({ doc, mapping })}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Upload Area */}
              {canUploadMore && (
                <div className="p-4">
                  <input
                    ref={el => fileInputRefs.current[mapping.id] = el}
                    type="file"
                    className="hidden"
                    accept={mapping.file_types_allowed?.join(',') || '*'}
                    multiple={maxFiles > 1}
                    onChange={(e) => handleFileSelect(mapping, e.target.files)}
                  />
                  <button
                    onClick={() => fileInputRefs.current[mapping.id]?.click()}
                    disabled={isUploading}
                    className={cn(
                      "w-full border-2 border-dashed border-border rounded-lg py-6 px-4 flex flex-col items-center justify-center gap-2 transition-colors",
                      isUploading 
                        ? "bg-muted/50 cursor-not-allowed" 
                        : "hover:border-primary/50 hover:bg-muted/30 cursor-pointer"
                    )}
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                        <span className="text-sm text-muted-foreground">Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-6 w-6 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          Click to upload or drag and drop
                        </span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Re-upload option when full */}
              {!canUploadMore && (
                <div className="px-4 py-3 bg-muted/20 border-t border-border">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => fileInputRefs.current[mapping.id]?.click()}
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Replace Documents
                  </Button>
                  <input
                    ref={el => fileInputRefs.current[mapping.id] = el}
                    type="file"
                    className="hidden"
                    accept={mapping.file_types_allowed?.join(',') || '*'}
                    onChange={(e) => handleFileSelect(mapping, e.target.files)}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Document</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteConfirm?.doc.file_name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ScrollArea>
  );
}
