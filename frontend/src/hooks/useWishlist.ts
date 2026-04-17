import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/constants';
import type { WishlistItem, ApiResponse } from '@/types';
import { useAuthStore } from '@/stores/auth.store';
import toast from 'react-hot-toast';

export function useWishlist() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const response = await api.get<ApiResponse<WishlistItem[]>>(API_ENDPOINTS.WISHLIST);
      return response.data.data;
    },
    enabled: isAuthenticated,
  });
}

export function useAddToWishlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (productId: string) => {
      const response = await api.post(API_ENDPOINTS.WISHLIST_ADD, { productId });
      return response.data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['wishlist'] });
      toast.success('Agregado a favoritos');
    },
    onError: () => {
      toast.error('No se pudo agregar a favoritos');
    },
  });
}

export function useRemoveFromWishlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (productId: string) => {
      await api.delete(API_ENDPOINTS.WISHLIST_REMOVE(productId));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['wishlist'] });
      toast.success('Eliminado de favoritos');
    },
  });
}
