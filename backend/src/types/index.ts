import { Request } from "express";
import { Role } from "@prisma/client";

// Usuario autenticado adjunto al request
export interface AuthUser {
  id: string;
  email: string;
  role: Role;
  name: string;
}

// Request con usuario autenticado
export interface AuthRequest extends Request {
  user?: AuthUser;
}

// Paginacion
export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Filtros de productos
export interface ProductFilters {
  categoryId?: string;
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  brand?: string;
  status?: string;
  featured?: boolean;
  search?: string;
  tags?: string[];
  sortBy?: "price" | "name" | "createdAt" | "sold" | "rating";
  sortOrder?: "asc" | "desc";
}

// Respuesta estándar de la API
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

// Token payload
export interface TokenPayload {
  id: string;
  email: string;
  role: Role;
  name: string;
  type: "access" | "refresh";
}

// Email options
export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

// Stripe payment intent
export interface CreatePaymentIntentParams {
  orderId: string;
  amount: number;
  currency?: string;
  metadata?: Record<string, string>;
}

// MercadoPago preference
export interface CreateMPPreferenceParams {
  orderId: string;
  items: Array<{
    title: string;
    quantity: number;
    unitPrice: number;
  }>;
  payer: {
    name: string;
    email: string;
  };
}

// QR payment generation
export interface QRPaymentParams {
  amount: number;
  description: string;
  orderId?: string;
  productId?: string;
}

export interface QRPaymentResult {
  qrCodeDataUrl: string;
  paymentUrl: string;
  expiresAt: string;
}

// Dashboard KPIs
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
    createdAt: Date;
    userName: string;
  }>;
  ordersByStatus: Record<string, number>;
  salesByMonth: Array<{
    month: string;
    revenue: number;
    orders: number;
  }>;
}

// Cart con items
export interface CartWithItems {
  id: string;
  userId: string | null;
  sessionId: string | null;
  items: Array<{
    id: string;
    productId: string;
    variantId: string | null;
    quantity: number;
    product: {
      id: string;
      name: string;
      slug: string;
      price: number;
      comparePrice: number | null;
      images: string[];
      stock: number;
    };
    variant: {
      id: string;
      name: string;
      options: unknown;
      price: number | null;
      stock: number;
    } | null;
  }>;
}

// Upload result
export interface UploadResult {
  url: string;
  publicId: string;
}

// Coupon validation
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
