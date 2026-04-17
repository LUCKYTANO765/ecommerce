import { useMutation, useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/constants';
import type { ApiResponse, QRPaymentData } from '@/types';

export function useCreateStripeIntent() {
  return useMutation({
    mutationFn: async (orderId: string) => {
      const response = await api.post<ApiResponse<{ clientSecret: string; paymentIntentId: string }>>(
        API_ENDPOINTS.STRIPE_INTENT,
        { orderId }
      );
      return response.data.data;
    },
  });
}

export function useCreateMPPreference() {
  return useMutation({
    mutationFn: async (orderId: string) => {
      const response = await api.post<ApiResponse<{ preferenceId: string; initPoint: string }>>(
        API_ENDPOINTS.MP_PREFERENCE,
        { orderId }
      );
      return response.data.data;
    },
  });
}

export function useGenerateQR() {
  return useMutation({
    mutationFn: async ({ productId, orderId }: { productId?: string; orderId?: string }) => {
      const response = await api.post<ApiResponse<QRPaymentData>>(
        API_ENDPOINTS.QR_GENERATE,
        { productId, orderId }
      );
      return response.data.data;
    },
  });
}

export function usePaymentStatus(orderId: string, enabled = true) {
  return useQuery({
    queryKey: ['payment-status', orderId],
    queryFn: async () => {
      const response = await api.get<ApiResponse<{ paymentStatus: string; orderStatus: string }>>(
        API_ENDPOINTS.PAYMENT_STATUS(orderId)
      );
      return response.data.data;
    },
    enabled: enabled && !!orderId,
    refetchInterval: 3000,
  });
}
