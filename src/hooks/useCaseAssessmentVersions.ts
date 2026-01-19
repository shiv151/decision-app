import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface AssessmentVersion {
  id: string;
  case_id: string;
  version_number: number;
  assessed_at: string;
  assessed_by: string | null;
  assessment_type: string;
  case360_data: any;
  compliance360_data: any;
  final_decision: string | null;
  rules_passed: number | null;
  total_rules: number | null;
  flags_count: number | null;
  compliance_score: number | null;
  indicator_values_snapshot: any;
  created_at: string;
}

export function useCaseAssessmentVersions(caseId: string | null) {
  return useQuery({
    queryKey: ['case-assessment-versions', caseId],
    queryFn: async () => {
      if (!caseId) return [];
      
      const { data, error } = await supabase
        .from('case_assessment_versions')
        .select('*')
        .eq('case_id', caseId)
        .order('version_number', { ascending: false });

      if (error) throw error;
      return data as AssessmentVersion[];
    },
    enabled: !!caseId,
  });
}

export function useLatestAssessmentVersion(caseId: string | null) {
  return useQuery({
    queryKey: ['case-assessment-version-latest', caseId],
    queryFn: async () => {
      if (!caseId) return null;
      
      const { data, error } = await supabase
        .from('case_assessment_versions')
        .select('*')
        .eq('case_id', caseId)
        .order('version_number', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      return data as AssessmentVersion | null;
    },
    enabled: !!caseId,
  });
}

interface CreateAssessmentVersionInput {
  caseId: string;
  assessmentType: 'initial' | 'reassessment';
  assessedBy?: string;
  case360Data: any;
  compliance360Data: any;
  finalDecision?: string;
  rulesPassed?: number;
  totalRules?: number;
  flagsCount?: number;
  complianceScore?: number;
  indicatorValuesSnapshot: Record<string, any>;
}

export function useCreateAssessmentVersion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateAssessmentVersionInput) => {
      // Get the next version number
      const { data: existingVersions } = await supabase
        .from('case_assessment_versions')
        .select('version_number')
        .eq('case_id', input.caseId)
        .order('version_number', { ascending: false })
        .limit(1);

      const nextVersion = existingVersions && existingVersions.length > 0 
        ? existingVersions[0].version_number + 1 
        : 1;

      const { data, error } = await supabase
        .from('case_assessment_versions')
        .insert({
          case_id: input.caseId,
          version_number: nextVersion,
          assessment_type: input.assessmentType,
          assessed_by: input.assessedBy,
          case360_data: input.case360Data,
          compliance360_data: input.compliance360Data,
          final_decision: input.finalDecision,
          rules_passed: input.rulesPassed,
          total_rules: input.totalRules,
          flags_count: input.flagsCount,
          compliance_score: input.complianceScore,
          indicator_values_snapshot: input.indicatorValuesSnapshot,
        })
        .select()
        .single();

      if (error) throw error;

      // Update the case's current assessment version
      await supabase
        .from('cases')
        .update({ current_assessment_version: nextVersion })
        .eq('id', input.caseId);

      return data as AssessmentVersion;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['case-assessment-versions', variables.caseId] });
      queryClient.invalidateQueries({ queryKey: ['case-assessment-version-latest', variables.caseId] });
      queryClient.invalidateQueries({ queryKey: ['case', variables.caseId] });
    },
  });
}
