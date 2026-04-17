import { useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/constants';
import type { Banner, ApiResponse } from '@/types';

export function useBanners() {
  return useQuery({
    queryKey: ['banners'],
    queryFn: async () => {
      const response = await api.get<ApiResponse<Banner[]>>(API_ENDPOINTS.BANNERS);
      return response.data.data;
    },
  });
}
