import { History, ChevronDown, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { AssessmentVersion } from '@/hooks/useCaseAssessmentVersions';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface AssessmentVersionSelectorProps {
  versions: AssessmentVersion[];
  selectedVersion: AssessmentVersion | null;
  onSelectVersion: (version: AssessmentVersion) => void;
  isLoading?: boolean;
}

export function AssessmentVersionSelector({
  versions,
  selectedVersion,
  onSelectVersion,
  isLoading,
}: AssessmentVersionSelectorProps) {
  if (versions.length === 0) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <History className="h-4 w-4" />
        <span>No assessments yet</span>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2" disabled={isLoading}>
          <History className="h-4 w-4" />
          {selectedVersion ? (
            <>
              Version {selectedVersion.version_number}
              <Badge variant="secondary" className="ml-1">
                {selectedVersion.assessment_type === 'initial' ? 'Initial' : 'Re-assessed'}
              </Badge>
            </>
          ) : (
            'Select Version'
          )}
          <ChevronDown className="h-3 w-3 ml-1" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        <DropdownMenuLabel>Assessment History</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {versions.map((version) => (
          <DropdownMenuItem
            key={version.id}
            onClick={() => onSelectVersion(version)}
            className={cn(
              "flex items-start gap-3 p-3",
              selectedVersion?.id === version.id && "bg-primary/5"
            )}
          >
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">Version {version.version_number}</span>
                <Badge 
                  variant={version.assessment_type === 'initial' ? 'default' : 'secondary'}
                  className="text-xs"
                >
                  {version.assessment_type === 'initial' ? 'Initial' : 'Re-assessed'}
                </Badge>
                {selectedVersion?.id === version.id && (
                  <CheckCircle2 className="h-3 w-3 text-primary ml-auto" />
                )}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {format(new Date(version.assessed_at), 'MMM d, yyyy h:mm a')}
              </div>
              {version.final_decision && (
                <div className="text-xs mt-1">
                  Decision: <span className={cn(
                    "font-medium",
                    version.final_decision === 'pass' && "text-green-600",
                    version.final_decision === 'fail' && "text-destructive",
                    version.final_decision === 'flag' && "text-amber-600"
                  )}>
                    {version.final_decision.toUpperCase()}
                  </span>
                </div>
              )}
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
