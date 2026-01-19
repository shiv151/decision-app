import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface Product {
  product_id: string;
  product_code: string;
  product_name: string;
  product_type: string;
  segment: string;
  secured_flag: boolean;
  collateral_type: string | null;
  min_amount: number | null;
  max_amount: number | null;
  currency: string;
  min_tenure_months: number | null;
  max_tenure_months: number | null;
  min_interest_rate_pct: number | null;
  max_interest_rate_pct: number | null;
  active_flag: boolean;
  description: string | null;
}

export interface Program {
  program_id: string;
  program_code: string;
  program_name: string;
  product_id: string;
  assessment_method: string | null;
  decision_scope: string | null;
  primary_data_sources: string[] | null;
  banking_mode: string | null;
  min_bureau_score: number | null;
  foir_cap_pct: number | null;
  ltv_cap_pct: number | null;
  gst_required_flag: boolean;
  risk_tier: string | null;
  channels_supported: string[] | null;
  is_default_flag: boolean;
  active_flag: boolean;
  description: string | null;
}

export interface CreateProductInput {
  product_code: string;
  product_name: string;
  product_type: string;
  segment: string;
  secured_flag: boolean;
  collateral_type?: string;
  min_amount?: number;
  max_amount?: number;
  min_tenure_months?: number;
  max_tenure_months?: number;
  min_interest_rate_pct?: number;
  max_interest_rate_pct?: number;
  description?: string;
}

export interface UpdateProductInput extends Partial<CreateProductInput> {
  active_flag?: boolean;
}

export interface CreateProgramInput {
  program_code: string;
  program_name: string;
  product_id: string;
  assessment_method?: string;
  decision_scope?: string;
  banking_mode?: string;
  risk_tier?: string;
  min_bureau_score?: number;
  foir_cap_pct?: number;
  ltv_cap_pct?: number;
  gst_required_flag?: boolean;
  description?: string;
}

export interface UpdateProgramInput extends Partial<CreateProgramInput> {
  active_flag?: boolean;
}

function generateProductId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  return `PROD_${timestamp}`;
}

function generateProgramId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  return `PRG_${timestamp}`;
}

export function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('product_master')
        .select('*')
        .eq('active_flag', true)
        .order('product_name');

      if (error) throw error;
      return data as Product[];
    },
  });
}

export function usePrograms(productId: string | null) {
  return useQuery({
    queryKey: ['programs', productId],
    queryFn: async () => {
      if (!productId) return [];
      
      const { data, error } = await supabase
        .from('program_master')
        .select('*')
        .eq('product_id', productId)
        .eq('active_flag', true)
        .order('program_name');

      if (error) throw error;
      return data as Program[];
    },
    enabled: !!productId,
  });
}

export function useAllPrograms() {
  return useQuery({
    queryKey: ['all-programs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('program_master')
        .select('*')
        .eq('active_flag', true)
        .order('program_name');

      if (error) throw error;
      return data as Program[];
    },
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateProductInput) => {
      const productId = generateProductId();
      
      const { data, error } = await supabase
        .from('product_master')
        .insert({
          product_id: productId,
          product_code: input.product_code.toUpperCase().replace(/\s+/g, '_'),
          product_name: input.product_name,
          product_type: input.product_type,
          segment: input.segment,
          secured_flag: input.secured_flag,
          collateral_type: input.collateral_type || null,
          min_amount: input.min_amount || null,
          max_amount: input.max_amount || null,
          min_tenure_months: input.min_tenure_months || null,
          max_tenure_months: input.max_tenure_months || null,
          min_interest_rate_pct: input.min_interest_rate_pct || null,
          max_interest_rate_pct: input.max_interest_rate_pct || null,
          description: input.description || null,
          active_flag: true,
          currency: 'INR',
        })
        .select()
        .single();

      if (error) throw error;
      return data as Product;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ productId, updates }: { productId: string; updates: UpdateProductInput }) => {
      const { data, error } = await supabase
        .from('product_master')
        .update({
          ...updates,
          product_code: updates.product_code?.toUpperCase().replace(/\s+/g, '_'),
        })
        .eq('product_id', productId)
        .select()
        .single();

      if (error) throw error;
      return data as Product;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: string) => {
      // Soft delete by setting active_flag to false
      const { error } = await supabase
        .from('product_master')
        .update({ active_flag: false })
        .eq('product_id', productId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

export function useCreateProgram() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateProgramInput) => {
      const programId = generateProgramId();
      
      const { data, error } = await supabase
        .from('program_master')
        .insert({
          program_id: programId,
          program_code: input.program_code.toUpperCase().replace(/\s+/g, '_'),
          program_name: input.program_name,
          product_id: input.product_id,
          assessment_method: input.assessment_method || null,
          decision_scope: input.decision_scope || 'IPA',
          banking_mode: input.banking_mode || null,
          risk_tier: input.risk_tier || null,
          min_bureau_score: input.min_bureau_score || null,
          foir_cap_pct: input.foir_cap_pct || null,
          ltv_cap_pct: input.ltv_cap_pct || null,
          gst_required_flag: input.gst_required_flag || false,
          description: input.description || null,
          active_flag: true,
          is_default_flag: false,
        })
        .select()
        .single();

      if (error) throw error;
      return data as Program;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['programs', variables.product_id] });
      queryClient.invalidateQueries({ queryKey: ['all-programs'] });
    },
  });
}

export function useUpdateProgram() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ programId, updates }: { programId: string; updates: UpdateProgramInput }) => {
      const { data, error } = await supabase
        .from('program_master')
        .update({
          ...updates,
          program_code: updates.program_code?.toUpperCase().replace(/\s+/g, '_'),
        })
        .eq('program_id', programId)
        .select()
        .single();

      if (error) throw error;
      return data as Program;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-programs'] });
      queryClient.invalidateQueries({ queryKey: ['programs'] });
    },
  });
}

export function useDeleteProgram() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (programId: string) => {
      // Soft delete by setting active_flag to false
      const { error } = await supabase
        .from('program_master')
        .update({ active_flag: false })
        .eq('program_id', programId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-programs'] });
      queryClient.invalidateQueries({ queryKey: ['programs'] });
    },
  });
}
