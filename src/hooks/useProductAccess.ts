import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface ProductAccess {
  id: string;
  user_id: string;
  product_id: string;
  can_access: boolean;
  created_at: string;
  updated_at: string;
}

// Fetch product access for a specific user (admin use)
export function useUserProductAccess(userId: string | null) {
  return useQuery({
    queryKey: ['user-product-access', userId],
    queryFn: async () => {
      if (!userId) return [];
      
      const { data, error } = await supabase
        .from('user_product_access')
        .select('*')
        .eq('user_id', userId);
      
      if (error) throw error;
      return data as ProductAccess[];
    },
    enabled: !!userId,
  });
}

// Fetch current user's accessible products
export function useMyProductAccess() {
  return useQuery({
    queryKey: ['my-product-access'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('user_product_access')
        .select('product_id')
        .eq('user_id', user.id)
        .eq('can_access', true);
      
      if (error) throw error;
      return data.map(d => d.product_id);
    },
  });
}

// Set product access for a user
export function useSetProductAccess() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      userId, 
      productId, 
      canAccess 
    }: { 
      userId: string; 
      productId: string; 
      canAccess: boolean;
    }) => {
      // Upsert the product access
      const { error } = await supabase
        .from('user_product_access')
        .upsert({
          user_id: userId,
          product_id: productId,
          can_access: canAccess,
        }, {
          onConflict: 'user_id,product_id',
        });
      
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['user-product-access', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['my-product-access'] });
    },
  });
}

// Bulk set product access for a user
export function useBulkSetProductAccess() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      userId, 
      productAccess 
    }: { 
      userId: string; 
      productAccess: { productId: string; canAccess: boolean }[];
    }) => {
      // Delete existing access and insert new ones
      const { error: deleteError } = await supabase
        .from('user_product_access')
        .delete()
        .eq('user_id', userId);
      
      if (deleteError) throw deleteError;
      
      // Only insert records where canAccess is true
      const accessToInsert = productAccess
        .filter(pa => pa.canAccess)
        .map(pa => ({
          user_id: userId,
          product_id: pa.productId,
          can_access: true,
        }));
      
      if (accessToInsert.length > 0) {
        const { error: insertError } = await supabase
          .from('user_product_access')
          .insert(accessToInsert);
        
        if (insertError) throw insertError;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['user-product-access', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['my-product-access'] });
    },
  });
}
