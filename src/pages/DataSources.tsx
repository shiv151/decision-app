import { AppLayout } from '@/components/layout/AppLayout';
import { DataSourceViewer } from '@/components/data-source/DataSourceViewer';

export default function DataSources() {
  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-foreground mb-2">
          Data Sources
        </h1>
        <p className="text-muted-foreground">
          View the master list of all data sources available in the system.
        </p>
      </div>
      <DataSourceViewer />
    </AppLayout>
  );
}
