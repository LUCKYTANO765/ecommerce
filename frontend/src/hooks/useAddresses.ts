import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/constants';
import type { Address, ApiResponse } from '@/types';
import { useAuthStore } from '@/stores/auth.store';

export type AddressInput = Omit<Address, 'id' | 'userId'>;

export function useAddresses() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['addresses'],
    queryFn: async () => {
      const response = await api.get<ApiResponse<Address[]>>(API_ENDPOINTS.ADDRESSES);
      return response.data.data;
    },
    enabled: isAuthenticated,
  });
}

export function useCreateAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: AddressInput) => {
      const response = await api.post<ApiResponse<Address>>(API_ENDPOINTS.ADDRESSES, data);
      return response.data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['addresses'] });
      toast.success('Dirección agregada');
    },
    onError: () => toast.error('Error al agregar dirección'),
  });
}

export function useUpdateAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<AddressInput> }) => {
      const response = await api.patch<ApiResponse<Address>>(
        API_ENDPOINTS.ADDRESS_BY_ID(id),
        data
      );
      return response.data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['addresses'] });
      toast.success('Dirección actualizada');
    },
  });
}

export function useDeleteAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(API_ENDPOINTS.ADDRESS_BY_ID(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['addresses'] });
      toast.success('Dirección eliminada');
    },
  });
}
