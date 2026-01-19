import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { ImportResult, ImportMode } from '@/hooks/useBulkImport';

export interface BackgroundImport {
  id: string;
  fileName: string;
  recordCount: number;
  mode: ImportMode;
  status: 'running' | 'completed' | 'failed';
  progress: number;
  result?: ImportResult;
  startedAt: Date;
  completedAt?: Date;
}

interface BackgroundImportContextType {
  imports: BackgroundImport[];
  addImport: (fileName: string, recordCount: number, mode: ImportMode) => string;
  updateImport: (id: string, updates: Partial<BackgroundImport>) => void;
  removeImport: (id: string) => void;
  clearCompleted: () => void;
  hasActiveImports: boolean;
  completedImports: BackgroundImport[];
}

const BackgroundImportContext = createContext<BackgroundImportContextType | undefined>(undefined);

export function BackgroundImportProvider({ children }: { children: ReactNode }) {
  const [imports, setImports] = useState<BackgroundImport[]>([]);

  const addImport = useCallback((fileName: string, recordCount: number, mode: ImportMode): string => {
    const id = crypto.randomUUID();
    const newImport: BackgroundImport = {
      id,
      fileName,
      recordCount,
      mode,
      status: 'running',
      progress: 0,
      startedAt: new Date(),
    };
    setImports(prev => [...prev, newImport]);
    return id;
  }, []);

  const updateImport = useCallback((id: string, updates: Partial<BackgroundImport>) => {
    setImports(prev => prev.map(imp => 
      imp.id === id ? { ...imp, ...updates } : imp
    ));
  }, []);

  const removeImport = useCallback((id: string) => {
    setImports(prev => prev.filter(imp => imp.id !== id));
  }, []);

  const clearCompleted = useCallback(() => {
    setImports(prev => prev.filter(imp => imp.status === 'running'));
  }, []);

  const hasActiveImports = imports.some(imp => imp.status === 'running');
  const completedImports = imports.filter(imp => imp.status !== 'running');

  return (
    <BackgroundImportContext.Provider value={{
      imports,
      addImport,
      updateImport,
      removeImport,
      clearCompleted,
      hasActiveImports,
      completedImports,
    }}>
      {children}
    </BackgroundImportContext.Provider>
  );
}

export function useBackgroundImport() {
  const context = useContext(BackgroundImportContext);
  if (!context) {
    throw new Error('useBackgroundImport must be used within a BackgroundImportProvider');
  }
  return context;
}
