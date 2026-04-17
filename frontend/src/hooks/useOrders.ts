import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/constants';
import { useCartStore } from '@/stores/cart.store';
import type { Order, PaginatedResponse, ApiResponse } from '@/types';

export interface CreateOrderInput {
  addressId: string;
  paymentMethod: 'stripe' | 'mercadopago' | 'qr' | 'transfer';
  couponCode?: string;
  notes?: string;
}

export function useOrders(page: number = 1) {
  return useQuery({
    queryKey: ['orders', page],
    queryFn: async () => {
      const response = await api.get<PaginatedResponse<Order>>(
        `${API_ENDPOINTS.ORDERS}?page=${page}&limit=10`
      );
      return response.data;
    },
  });
}

export function useOrderById(id: string) {
  return useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      const response = await api.get<ApiResponse<Order>>(API_ENDPOINTS.ORDER_BY_ID(id));
      return response.data.data;
    },
    enabled: !!id,
  });
}

export function useCreateOrder() {
  const navigate = useNavigate();
  const clearCart = useCartStore((state) => state.clearCart);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateOrderInput) => {
      const response = await api.post<ApiResponse<Order>>(API_ENDPOINTS.ORDERS, data);
      return response.data.data;
    },
    onSuccess: (order) => {
      clearCart();
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success('Pedido creado');
      navigate(`/orders/${order.id}`);
    },
    onError: (err: { response?: { data?: { error?: string } } }) => {
      toast.error(err.response?.data?.error || 'Error al crear el pedido');
    },
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (orderId: string) => {
      const response = await api.patch<ApiResponse<Order>>(
        `${API_ENDPOINTS.ORDER_BY_ID(orderId)}/cancel`
      );
      return response.data.data;
    },
    onSuccess: (_data, orderId) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      toast.success('Pedido cancelado');
    },
    onError: () => {
      toast.error('No se pudo cancelar el pedido');
    },
  });
}
