import { AppLayout } from '@/components/layout/AppLayout';
import { Case360Dashboard } from '@/components/case/Case360Dashboard';
import { mockCase, mockRuleOutcomes } from '@/data/mockData';

export default function CaseView() {
  return (
    <AppLayout>
      <Case360Dashboard caseData={mockCase} ruleOutcomes={mockRuleOutcomes} />
    </AppLayout>
  );
}
