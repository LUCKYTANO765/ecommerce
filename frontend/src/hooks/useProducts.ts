import { useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/constants';
import type { Product, PaginatedResponse, ProductFilters, ApiResponse } from '@/types';

export function useProducts(filters: ProductFilters = {}) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.categoryId) params.append('categoryId', filters.categoryId);
      if (filters.categorySlug) params.append('categorySlug', filters.categorySlug);
      if (filters.minPrice !== undefined) params.append('minPrice', String(filters.minPrice));
      if (filters.maxPrice !== undefined) params.append('maxPrice', String(filters.maxPrice));
      if (filters.brand) params.append('brand', filters.brand);
      if (filters.featured !== undefined) params.append('featured', String(filters.featured));
      if (filters.tags?.length) params.append('tags', filters.tags.join(','));
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
      if (filters.page) params.append('page', String(filters.page));
      if (filters.limit) params.append('limit', String(filters.limit));

      const response = await api.get<PaginatedResponse<Product>>(
        `${API_ENDPOINTS.PRODUCTS}?${params.toString()}`
      );
      return response.data;
    },
  });
}

export function useProductBySlug(slug: string) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      const response = await api.get<ApiResponse<Product>>(
        API_ENDPOINTS.PRODUCT_BY_SLUG(slug)
      );
      return response.data.data;
    },
    enabled: !!slug,
  });
}

export function useFeaturedProducts() {
  return useQuery({
    queryKey: ['products', 'featured'],
    queryFn: async () => {
      const response = await api.get<ApiResponse<Product[]>>(API_ENDPOINTS.FEATURED_PRODUCTS);
      return response.data.data;
    },
  });
}

export function useBestSellers() {
  return useQuery({
    queryKey: ['products', 'best-sellers'],
    queryFn: async () => {
      const response = await api.get<PaginatedResponse<Product>>(
        `${API_ENDPOINTS.PRODUCTS}?sortBy=sold&sortOrder=desc&limit=12`
      );
      return response.data.data;
    },
  });
}

export function useRelatedProducts(productId: string) {
  return useQuery({
    queryKey: ['products', 'related', productId],
    queryFn: async () => {
      const response = await api.get<ApiResponse<Product[]>>(
        API_ENDPOINTS.RELATED_PRODUCTS(productId)
      );
      return response.data.data;
    },
    enabled: !!productId,
  });
}

export function useSearchProducts(query: string) {
  return useQuery({
    queryKey: ['products', 'search', query],
    queryFn: async () => {
      const response = await api.get<PaginatedResponse<Product>>(
        `${API_ENDPOINTS.PRODUCTS}?search=${encodeURIComponent(query)}&limit=8`
      );
      return response.data.data;
    },
    enabled: query.length >= 2,
  });
}
