import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/constants';
import type { Review, ApiResponse } from '@/types';

export interface CreateReviewInput {
  rating: number;
  comment?: string;
  images?: string[];
}

export function useProductReviews(productId: string) {
  return useQuery({
    queryKey: ['reviews', productId],
    queryFn: async () => {
      const response = await api.get<ApiResponse<{ reviews: Review[]; distribution: Record<string, number>; avgRating: number; total: number }>>(
        API_ENDPOINTS.PRODUCT_REVIEWS(productId)
      );
      return response.data.data;
    },
    enabled: !!productId,
  });
}

export function useCreateReview(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateReviewInput) => {
      const response = await api.post<ApiResponse<Review>>(
        API_ENDPOINTS.PRODUCT_REVIEWS(productId),
        data
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      queryClient.invalidateQueries({ queryKey: ['product'] });
      toast.success('Reseña publicada');
    },
    onError: (err: { response?: { data?: { error?: string } } }) => {
      toast.error(err.response?.data?.error || 'Error al publicar reseña');
    },
  });
}

export function useDeleteReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(API_ENDPOINTS.REVIEW_BY_ID(id));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      toast.success('Reseña eliminada');
    },
  });
}

export function useMyReviews() {
  return useQuery({
    queryKey: ['my-reviews'],
    queryFn: async () => {
      const response = await api.get<ApiResponse<Review[]>>(API_ENDPOINTS.MY_REVIEWS);
      return response.data.data;
    },
  });
}
