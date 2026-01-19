import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface BankConfiguration {
  id: string;
  bank_name: string;
  bank_address: string | null;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
  created_at: string;
  updated_at: string;
}

export interface UpdateBankConfigInput {
  bank_name?: string;
  bank_address?: string;
  logo_url?: string;
  primary_color?: string;
  secondary_color?: string;
}

export function useBankConfiguration() {
  return useQuery({
    queryKey: ['bank-configuration'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bank_configuration')
        .select('*')
        .limit(1)
        .single();

      if (error) {
        // If no rows exist, return null
        if (error.code === 'PGRST116') {
          return null;
        }
        throw error;
      }

      return data as BankConfiguration;
    },
    staleTime: 0, // Always refetch on mount
    refetchOnWindowFocus: true,
  });
}

export function useUpdateBankConfiguration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: UpdateBankConfigInput }) => {
      const { data, error } = await supabase
        .from('bank_configuration')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bank-configuration'] });
      toast.success('Bank configuration updated successfully');
    },
    onError: (error: any) => {
      console.error('Failed to update bank configuration:', error);
      toast.error('Failed to update bank configuration');
    },
  });
}

export function useCreateBankConfiguration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (config: Omit<BankConfiguration, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('bank_configuration')
        .insert(config)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bank-configuration'] });
      toast.success('Bank configuration created successfully');
    },
    onError: (error: any) => {
      console.error('Failed to create bank configuration:', error);
      toast.error('Failed to create bank configuration');
    },
  });
}
