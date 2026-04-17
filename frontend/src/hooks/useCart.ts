import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/lib/axios';
import { API_ENDPOINTS } from '@/lib/constants';
import { useCartStore } from '@/stores/cart.store';
import { useAuthStore } from '@/stores/auth.store';
import type { Product, ProductVariant, CouponValidation, ApiResponse, Cart } from '@/types';

export function useServerCart() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setItems = useCartStore((s) => s.setItems);

  return useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      const response = await api.get<ApiResponse<Cart>>(API_ENDPOINTS.CART);
      const cart = response.data.data;
      const localItems = cart.items.map((i) => ({
        id: i.id,
        productId: i.productId,
        product: {
          id: i.product.id,
          name: i.product.name,
          slug: i.product.slug,
          price: i.product.price,
          comparePrice: i.product.comparePrice,
          images: i.product.images,
          stock: i.product.stock,
        },
        variantId: i.variantId,
        variant: i.variant,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        totalPrice: i.totalPrice,
        maxStock: i.variant?.stock ?? i.product.stock,
      }));
      setItems(localItems);
      return cart;
    },
    enabled: isAuthenticated,
  });
}

export function useAddToCart() {
  const addItem = useCartStore((s) => s.addItem);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({
      product,
      quantity = 1,
      variant,
    }: {
      product: Product;
      quantity?: number;
      variant?: ProductVariant;
    }) => {
      addItem(product, quantity, variant);
      if (isAuthenticated) {
        await api.post(API_ENDPOINTS.CART_ADD, {
          productId: product.id,
          variantId: variant?.id,
          quantity,
        });
      }
      return { product, quantity };
    },
    onSuccess: ({ product }) => {
      toast.success(`${product.name} agregado al carrito`);
      qc.invalidateQueries({ queryKey: ['cart'] });
    },
    onError: () => {
      toast.error('Error al agregar al carrito');
    },
  });
}

export function useRemoveFromCart() {
  const removeItem = useCartStore((s) => s.removeItem);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (itemId: string) => {
      removeItem(itemId);
      if (isAuthenticated) {
        await api.delete(API_ENDPOINTS.CART_REMOVE(itemId));
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

export function useUpdateCartQuantity() {
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ itemId, quantity }: { itemId: string; quantity: number }) => {
      updateQuantity(itemId, quantity);
      if (isAuthenticated) {
        await api.patch(API_ENDPOINTS.CART_UPDATE(itemId), { quantity });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

export function useValidateCoupon() {
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const subtotal = useCartStore((s) => s.subtotal);

  return useMutation({
    mutationFn: async (code: string) => {
      const response = await api.post<ApiResponse<CouponValidation>>(
        API_ENDPOINTS.VALIDATE_COUPON,
        { code, subtotal }
      );
      return response.data.data;
    },
    onSuccess: (validation) => {
      if (validation.valid) {
        applyCoupon(validation);
        toast.success('Cupón aplicado');
      } else {
        toast.error(validation.message || 'Cupón inválido');
      }
    },
    onError: () => {
      toast.error('Cupón inválido o expirado');
    },
  });
}

export function useClearCart() {
  const clearCart = useCartStore((s) => s.clearCart);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      clearCart();
      if (isAuthenticated) {
        await api.delete(API_ENDPOINTS.CART_CLEAR);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}
