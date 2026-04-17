// Aligned with backend Prisma schema

export type Role = 'USER' | 'ADMIN';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export type ProductStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED';

export type PaymentMethod = 'stripe' | 'mercadopago' | 'qr' | 'transfer';

// ============= User & Auth =============
export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string | null;
  avatar?: string | null;
  createdAt: string;
  updatedAt?: string;
  _count?: { orders: number; reviews: number; wishlist: number };
}

export interface Address {
  id: string;
  userId: string;
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone?: string | null;
  isDefault: boolean;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// ============= Products =============
export interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
  icon?: string | null;
  parentId?: string | null;
  order: number;
  parent?: Pick<Category, 'id' | 'name' | 'slug'> | null;
  children?: Category[];
  _count?: { products: number };
}

export interface ProductVariant {
  id: string;
  productId: string;
  name: string;
  options: Record<string, unknown>;
  price?: number | null;
  stock: number;
  sku?: string | null;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  comparePrice?: number | null;
  images: string[];
  stock: number;
  sku?: string | null;
  brand?: string | null;
  categoryId: string;
  category?: Pick<Category, 'id' | 'name' | 'slug'>;
  tags: string[];
  status: ProductStatus;
  featured: boolean;
  sold: number;
  createdAt: string;
  updatedAt: string;
  variants?: ProductVariant[];
  avgRating?: number;
  reviewCount?: number;
  reviews?: Review[];
  _count?: { reviews: number; wishlist: number };
}

// ============= Cart =============
export interface CartItem {
  id: string;
  cartId: string;
  productId: string;
  variantId?: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  maxStock: number;
  product: Pick<Product, 'id' | 'name' | 'slug' | 'price' | 'comparePrice' | 'images' | 'stock' | 'status'>;
  variant?: Pick<ProductVariant, 'id' | 'name' | 'options' | 'price' | 'stock'> | null;
}

export interface Cart {
  id?: string;
  items: CartItem[];
  subtotal: number;
  itemCount: number;
}

// ============= Orders =============
export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  variantId?: string | null;
  quantity: number;
  price: number;
  product: Pick<Product, 'id' | 'name' | 'slug' | 'images' | 'price'>;
  variant?: ProductVariant | null;
}

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: string | null;
  paymentId?: string | null;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  trackingCode?: string | null;
  addressId?: string | null;
  couponId?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  address?: Address | null;
  user?: Pick<User, 'id' | 'name' | 'email'>;
  coupon?: Coupon | null;
}

// ============= Reviews =============
export interface Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  comment?: string | null;
  images: string[];
  verified: boolean;
  createdAt: string;
  user?: Pick<User, 'id' | 'name' | 'avatar'>;
  product?: Pick<Product, 'id' | 'name' | 'slug' | 'images'>;
}

// ============= Coupons =============
export type CouponType = 'PERCENTAGE' | 'FIXED';

export interface Coupon {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  minOrder?: number | null;
  maxUses?: number | null;
  usedCount: number;
  active: boolean;
  expiresAt?: string | null;
  createdAt: string;
}

export interface CouponValidation {
  valid: boolean;
  discount: number;
  message: string;
  coupon?: {
    id: string;
    code: string;
    type: string;
    value: number;
  };
}

// ============= Banners =============
export interface Banner {
  id: string;
  image: string;
  link?: string | null;
  title?: string | null;
  subtitle?: string | null;
  position: number;
  active: boolean;
}

// ============= Wishlist =============
export interface WishlistItem {
  id: string;
  createdAt: string;
  product: Product;
}

// ============= API =============
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationInfo;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// ============= Filters =============
export interface ProductFilters {
  categoryId?: string;
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  brand?: string;
  featured?: boolean;
  search?: string;
  tags?: string[];
  sortBy?: 'price' | 'name' | 'createdAt' | 'sold' | 'rating';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

// ============= Dashboard =============
export interface DashboardKPIs {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
  ordersToday: number;
  revenueToday: number;
  averageOrderValue: number;
  topProducts: Array<{
    id: string;
    name: string;
    sold: number;
    revenue: number;
  }>;
  recentOrders: Array<{
    id: string;
    total: number;
    status: string;
    createdAt: string;
    userName: string;
  }>;
  ordersByStatus: Record<string, number>;
  salesByMonth: Array<{
    month: string;
    revenue: number;
    orders: number;
  }>;
}

// ============= Payment =============
export interface QRPaymentData {
  qrCodeDataUrl: string;
  paymentUrl: string;
  expiresAt: string;
}
