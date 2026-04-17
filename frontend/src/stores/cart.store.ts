import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product, ProductVariant, CouponValidation } from '@/types';

export interface LocalCartItem {
  id: string;
  productId: string;
  product: Pick<Product, 'id' | 'name' | 'slug' | 'price' | 'comparePrice' | 'images' | 'stock'>;
  variantId?: string;
  variant?: Pick<ProductVariant, 'id' | 'name' | 'options' | 'price' | 'stock'>;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  maxStock: number;
}

export interface AppliedCoupon {
  code: string;
  type: 'PERCENTAGE' | 'FIXED';
  value: number;
  discount: number;
}

interface CartState {
  items: LocalCartItem[];
  coupon: AppliedCoupon | null;
  totalItems: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  addItem: (product: Product, quantity?: number, variant?: ProductVariant) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (validation: CouponValidation) => void;
  removeCoupon: () => void;
  getItemQuantity: (productId: string, variantId?: string) => number;
  setItems: (items: LocalCartItem[]) => void;
}

const FREE_SHIPPING_THRESHOLD = 50000;
const SHIPPING_COST = 2500;

function calculateTotals(items: LocalCartItem[], coupon: AppliedCoupon | null) {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  let discount = 0;
  if (coupon) {
    if (coupon.type === 'PERCENTAGE') {
      discount = (subtotal * coupon.value) / 100;
    } else {
      discount = coupon.value;
    }
    discount = Math.min(discount, subtotal);
  }

  const afterDiscount = subtotal - discount;
  const shipping = afterDiscount >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_COST;
  const total = afterDiscount + shipping;

  return { subtotal, totalItems, discount, shipping, total };
}

function generateItemId(productId: string, variantId?: string): string {
  return variantId ? `${productId}-${variantId}` : productId;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,
      totalItems: 0,
      subtotal: 0,
      discount: 0,
      shipping: 0,
      total: 0,

      addItem: (product, quantity = 1, variant) => {
        const state = get();
        const itemId = generateItemId(product.id, variant?.id);
        const existingItem = state.items.find((item) => item.id === itemId);

        const maxStock = variant ? variant.stock : product.stock;
        const unitPrice = variant?.price ?? product.price;

        let newItems: LocalCartItem[];

        if (existingItem) {
          const newQuantity = Math.min(existingItem.quantity + quantity, maxStock);
          newItems = state.items.map((item) =>
            item.id === itemId
              ? { ...item, quantity: newQuantity, totalPrice: item.unitPrice * newQuantity }
              : item
          );
        } else {
          const finalQty = Math.min(quantity, maxStock);
          const newItem: LocalCartItem = {
            id: itemId,
            productId: product.id,
            product: {
              id: product.id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              comparePrice: product.comparePrice,
              images: product.images,
              stock: product.stock,
            },
            variantId: variant?.id,
            variant: variant
              ? {
                  id: variant.id,
                  name: variant.name,
                  options: variant.options,
                  price: variant.price,
                  stock: variant.stock,
                }
              : undefined,
            quantity: finalQty,
            unitPrice,
            totalPrice: unitPrice * finalQty,
            maxStock,
          };
          newItems = [...state.items, newItem];
        }

        const totals = calculateTotals(newItems, state.coupon);
        set({ items: newItems, ...totals });
      },

      removeItem: (itemId) => {
        const state = get();
        const newItems = state.items.filter((item) => item.id !== itemId);
        const totals = calculateTotals(newItems, state.coupon);
        set({ items: newItems, ...totals });
      },

      updateQuantity: (itemId, quantity) => {
        const state = get();
        if (quantity <= 0) {
          get().removeItem(itemId);
          return;
        }
        const newItems = state.items.map((item) =>
          item.id === itemId
            ? {
                ...item,
                quantity: Math.min(quantity, item.maxStock),
                totalPrice: item.unitPrice * Math.min(quantity, item.maxStock),
              }
            : item
        );
        const totals = calculateTotals(newItems, state.coupon);
        set({ items: newItems, ...totals });
      },

      clearCart: () => {
        set({
          items: [],
          coupon: null,
          totalItems: 0,
          subtotal: 0,
          discount: 0,
          shipping: 0,
          total: 0,
        });
      },

      applyCoupon: (validation) => {
        if (!validation.valid || !validation.coupon) return;
        const state = get();
        const c: AppliedCoupon = {
          code: validation.coupon.code,
          type: validation.coupon.type as 'PERCENTAGE' | 'FIXED',
          value: validation.coupon.value,
          discount: validation.discount,
        };
        const totals = calculateTotals(state.items, c);
        set({ coupon: c, ...totals });
      },

      removeCoupon: () => {
        const state = get();
        const totals = calculateTotals(state.items, null);
        set({ coupon: null, ...totals });
      },

      getItemQuantity: (productId, variantId) => {
        const itemId = generateItemId(productId, variantId);
        const item = get().items.find((i) => i.id === itemId);
        return item?.quantity ?? 0;
      },

      setItems: (items) => {
        const state = get();
        const totals = calculateTotals(items, state.coupon);
        set({ items, ...totals });
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);
