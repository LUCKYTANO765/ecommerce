import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/constants';
import type {
  DashboardKPIs,
  Order,
  Product,
  Category,
  Coupon,
  Banner,
  User,
  ApiResponse,
  PaginatedResponse,
  OrderStatus,
} from '@/types';

export function useDashboardKPIs() {
  return useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: async () => {
      const response = await api.get<ApiResponse<DashboardKPIs>>(API_ENDPOINTS.ADMIN_DASHBOARD);
      return response.data.data;
    },
  });
}

export function useSalesReport(from?: string, to?: string) {
  return useQuery({
    queryKey: ['admin', 'sales-report', from, to],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (from) params.append('from', from);
      if (to) params.append('to', to);
      const response = await api.get<ApiResponse<Array<{ date: string; revenue: number; orders: number }>>>(
        `${API_ENDPOINTS.ADMIN_SALES_REPORT}?${params.toString()}`
      );
      return response.data.data;
    },
  });
}

// Orders
export function useAdminOrders(params: { page?: number; status?: string } = {}) {
  return useQuery({
    queryKey: ['admin', 'orders', params],
    queryFn: async () => {
      const sp = new URLSearchParams();
      if (params.page) sp.append('page', String(params.page));
      if (params.status) sp.append('status', params.status);
      const response = await api.get<PaginatedResponse<Order>>(
        `${API_ENDPOINTS.ADMIN_ORDERS}?${sp.toString()}`
      );
      return response.data;
    },
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: OrderStatus }) => {
      const response = await api.patch(API_ENDPOINTS.ADMIN_ORDER_STATUS(orderId), { status });
      return response.data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'orders'] });
      toast.success('Estado actualizado');
    },
  });
}

// Products
export function useAdminProducts(params: { page?: number; search?: string } = {}) {
  return useQuery({
    queryKey: ['admin', 'products', params],
    queryFn: async () => {
      const sp = new URLSearchParams();
      sp.append('limit', '20');
      if (params.page) sp.append('page', String(params.page));
      if (params.search) sp.append('search', params.search);
      const response = await api.get<PaginatedResponse<Product>>(
        `${API_ENDPOINTS.PRODUCTS}?${sp.toString()}`
      );
      return response.data;
    },
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Product>) => {
      const response = await api.post(API_ENDPOINTS.PRODUCTS, data);
      return response.data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'products'] });
      toast.success('Producto creado');
    },
    onError: () => toast.error('Error al crear producto'),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Product> }) => {
      const response = await api.patch(API_ENDPOINTS.PRODUCT_BY_ID(id), data);
      return response.data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'products'] });
      toast.success('Producto actualizado');
    },
    onError: () => toast.error('Error al actualizar producto'),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(API_ENDPOINTS.PRODUCT_BY_ID(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'products'] });
      toast.success('Producto eliminado');
    },
  });
}

// Categories
export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Category>) => {
      const response = await api.post(API_ENDPOINTS.CATEGORIES, data);
      return response.data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Categoría creada');
    },
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Category> }) => {
      const response = await api.patch(API_ENDPOINTS.CATEGORY_BY_ID(id), data);
      return response.data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Categoría actualizada');
    },
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(API_ENDPOINTS.CATEGORY_BY_ID(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Categoría eliminada');
    },
  });
}

// Coupons
export function useAdminCoupons() {
  return useQuery({
    queryKey: ['admin', 'coupons'],
    queryFn: async () => {
      const response = await api.get<ApiResponse<Coupon[]>>(API_ENDPOINTS.ADMIN_COUPONS);
      return response.data.data;
    },
  });
}

export function useCreateCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Coupon>) => {
      const response = await api.post(API_ENDPOINTS.ADMIN_COUPONS, data);
      return response.data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'coupons'] });
      toast.success('Cupón creado');
    },
    onError: () => toast.error('Error al crear cupón'),
  });
}

export function useUpdateCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Coupon> }) => {
      const response = await api.patch(API_ENDPOINTS.ADMIN_COUPON_BY_ID(id), data);
      return response.data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'coupons'] });
      toast.success('Cupón actualizado');
    },
  });
}

export function useDeleteCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(API_ENDPOINTS.ADMIN_COUPON_BY_ID(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'coupons'] });
      toast.success('Cupón eliminado');
    },
  });
}

// Banners
export function useAdminBanners() {
  return useQuery({
    queryKey: ['admin', 'banners'],
    queryFn: async () => {
      const response = await api.get<ApiResponse<Banner[]>>(API_ENDPOINTS.ADMIN_BANNERS);
      return response.data.data;
    },
  });
}

export function useCreateBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Banner>) => {
      const response = await api.post(API_ENDPOINTS.BANNERS, data);
      return response.data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'banners'] });
      qc.invalidateQueries({ queryKey: ['banners'] });
      toast.success('Banner creado');
    },
  });
}

export function useUpdateBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Banner> }) => {
      const response = await api.patch(API_ENDPOINTS.ADMIN_BANNER_BY_ID(id), data);
      return response.data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'banners'] });
      qc.invalidateQueries({ queryKey: ['banners'] });
      toast.success('Banner actualizado');
    },
  });
}

export function useDeleteBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(API_ENDPOINTS.ADMIN_BANNER_BY_ID(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'banners'] });
      qc.invalidateQueries({ queryKey: ['banners'] });
      toast.success('Banner eliminado');
    },
  });
}

// Users
export function useAdminUsers(params: { page?: number; search?: string } = {}) {
  return useQuery({
    queryKey: ['admin', 'users', params],
    queryFn: async () => {
      const sp = new URLSearchParams();
      if (params.page) sp.append('page', String(params.page));
      if (params.search) sp.append('search', params.search);
      const response = await api.get<PaginatedResponse<User>>(
        `${API_ENDPOINTS.ADMIN_USERS}?${sp.toString()}`
      );
      return response.data;
    },
  });
}

export function useDeleteReviewAdmin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(API_ENDPOINTS.ADMIN_REVIEW_BY_ID(id));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews'] });
      toast.success('Reseña eliminada');
    },
  });
}
