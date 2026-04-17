import { useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/constants';
import type { Category, ApiResponse } from '@/types';

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await api.get<ApiResponse<Category[]>>(API_ENDPOINTS.CATEGORIES);
      return response.data.data;
    },
  });
}

export function useCategoryBySlug(slug: string) {
  return useQuery({
    queryKey: ['category', slug],
    queryFn: async () => {
      const response = await api.get<ApiResponse<Category>>(
        API_ENDPOINTS.CATEGORY_BY_SLUG(slug)
      );
      return response.data.data;
    },
    enabled: !!slug,
  });
}

export function useCategoryById(id: string) {
  return useQuery({
    queryKey: ['category', id],
    queryFn: async () => {
      const response = await api.get<ApiResponse<Category>>(
        API_ENDPOINTS.CATEGORY_BY_ID(id)
      );
      return response.data.data;
    },
    enabled: !!id,
  });
}
