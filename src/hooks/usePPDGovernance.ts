import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export type PPDStatus = 'draft' | 'pending_review' | 'approved' | 'active' | 'archived';
export type ReviewAction = 'submit' | 'approve' | 'reject' | 'publish' | 'request_changes';

export interface PPDReview {
  id: string;
  ppd_id: string;
  action: ReviewAction;
  comments: string | null;
  reviewed_by: string | null;
  created_at: string;
}

export interface PPDWithGovernance {
  id: string;
  name: string;
  description: string | null;
  ppd_code: string | null;
  decision_type: string;
  status: PPDStatus;
  change_type: string | null;
  change_summary: string | null;
  previous_snapshot: any;
  submitted_at: string | null;
  submitted_by: string | null;
  created_at: string;
  updated_at: string;
  product_id: string | null;
  program_id: string | null;
  allow_multiple_stakeholders: boolean;
  allow_multiple_collaterals: boolean;
  collateral_required: boolean;
  ppd_policies?: any[];
  ppd_data_sources?: any[];
}

// Fetch PPDs pending review
export function usePPDsForReview() {
  const { isSuperAdmin, accessibleProducts } = useAuth();
  
  return useQuery({
    queryKey: ['ppds-pending-review', isSuperAdmin, accessibleProducts],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('product_program_decisions')
        .select(`
          *,
          ppd_policies(*),
          ppd_data_sources(*, data_source_master(*))
        `)
        .eq('status', 'pending_review')
        .order('submitted_at', { ascending: false });

      if (error) throw error;
      
      // Filter by accessible products
      if (isSuperAdmin) {
        return data as PPDWithGovernance[];
      }
      
      return (data as PPDWithGovernance[]).filter(ppd => {
        if (!ppd.product_id) return true;
        return accessibleProducts.includes(ppd.product_id);
      });
    },
  });
}

// Fetch PPDs ready to publish (approved)
export function usePPDsForPublish() {
  const { isSuperAdmin, accessibleProducts } = useAuth();
  
  return useQuery({
    queryKey: ['ppds-approved', isSuperAdmin, accessibleProducts],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('product_program_decisions')
        .select(`
          *,
          ppd_policies(*),
          ppd_data_sources(*, data_source_master(*))
        `)
        .eq('status', 'approved')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      
      // Filter by accessible products
      if (isSuperAdmin) {
        return data as PPDWithGovernance[];
      }
      
      return (data as PPDWithGovernance[]).filter(ppd => {
        if (!ppd.product_id) return true;
        return accessibleProducts.includes(ppd.product_id);
      });
    },
  });
}

// Fetch review history for a PPD
export function usePPDReviewHistory(ppdId: string | null) {
  return useQuery({
    queryKey: ['ppd-reviews', ppdId],
    queryFn: async () => {
      if (!ppdId) return [];
      const { data, error } = await supabase
        .from('ppd_reviews')
        .select('*')
        .eq('ppd_id', ppdId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as PPDReview[];
    },
    enabled: !!ppdId,
  });
}

// Submit PPD for review
export function useSubmitForReview() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ ppdId, changeType, changeSummary }: { 
      ppdId: string; 
      changeType: 'create' | 'edit';
      changeSummary?: string;
    }) => {
      // Update PPD status
      const { error: updateError } = await supabase
        .from('product_program_decisions')
        .update({
          status: 'pending_review' as any,
          change_type: changeType,
          change_summary: changeSummary || null,
          submitted_at: new Date().toISOString(),
          submitted_by: 'Current User', // Replace with actual user when auth is implemented
        })
        .eq('id', ppdId);

      if (updateError) throw updateError;

      // Add review record
      const { error: reviewError } = await supabase
        .from('ppd_reviews')
        .insert({
          ppd_id: ppdId,
          action: 'submit',
          comments: changeType === 'create' ? 'New PPD submitted for review' : changeSummary,
          reviewed_by: 'Current User',
        });

      if (reviewError) throw reviewError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-program-decisions'] });
      queryClient.invalidateQueries({ queryKey: ['ppds-pending-review'] });
    },
  });
}

// Approve PPD
export function useApprovePPD() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ ppdId, comments }: { ppdId: string; comments?: string }) => {
      // Update PPD status to approved
      const { error: updateError } = await supabase
        .from('product_program_decisions')
        .update({
          status: 'approved' as any,
        })
        .eq('id', ppdId);

      if (updateError) throw updateError;

      // Add review record
      const { error: reviewError } = await supabase
        .from('ppd_reviews')
        .insert({
          ppd_id: ppdId,
          action: 'approve',
          comments: comments || 'Approved',
          reviewed_by: 'Current User',
        });

      if (reviewError) throw reviewError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-program-decisions'] });
      queryClient.invalidateQueries({ queryKey: ['ppds-pending-review'] });
      queryClient.invalidateQueries({ queryKey: ['ppds-approved'] });
    },
  });
}

// Reject PPD
export function useRejectPPD() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ ppdId, comments }: { ppdId: string; comments: string }) => {
      // Update PPD status back to draft
      const { error: updateError } = await supabase
        .from('product_program_decisions')
        .update({
          status: 'draft' as any,
          change_type: null,
          change_summary: null,
          submitted_at: null,
          submitted_by: null,
        })
        .eq('id', ppdId);

      if (updateError) throw updateError;

      // Add review record
      const { error: reviewError } = await supabase
        .from('ppd_reviews')
        .insert({
          ppd_id: ppdId,
          action: 'reject',
          comments,
          reviewed_by: 'Current User',
        });

      if (reviewError) throw reviewError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-program-decisions'] });
      queryClient.invalidateQueries({ queryKey: ['ppds-pending-review'] });
    },
  });
}

// Publish PPD
export function usePublishPPD() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ ppdId, comments }: { ppdId: string; comments?: string }) => {
      // Update PPD status to active
      const { error: updateError } = await supabase
        .from('product_program_decisions')
        .update({
          status: 'active' as any,
          change_type: null,
          change_summary: null,
          previous_snapshot: null,
        })
        .eq('id', ppdId);

      if (updateError) throw updateError;

      // Add review record
      const { error: reviewError } = await supabase
        .from('ppd_reviews')
        .insert({
          ppd_id: ppdId,
          action: 'publish',
          comments: comments || 'Published to production',
          reviewed_by: 'Current User',
        });

      if (reviewError) throw reviewError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-program-decisions'] });
      queryClient.invalidateQueries({ queryKey: ['ppds-approved'] });
    },
  });
}
