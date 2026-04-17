import { z } from "zod";

// ==================== AUTH ====================

export const registerSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres").max(100),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres").max(100),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "La contraseña es requerida"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Email inválido"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token requerido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres").max(100),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().optional(),
});

// ==================== USER ====================

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().optional(),
  avatar: z.string().url().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Contraseña actual requerida"),
  newPassword: z.string().min(6, "La nueva contraseña debe tener al menos 6 caracteres"),
});

// ==================== ADDRESS ====================

export const addressSchema = z.object({
  name: z.string().min(1, "Nombre requerido").max(100),
  street: z.string().min(1, "Calle requerida").max(200),
  city: z.string().min(1, "Ciudad requerida").max(100),
  state: z.string().min(1, "Provincia requerida").max(100),
  zip: z.string().min(1, "Código postal requerido").max(20),
  country: z.string().min(1, "País requerido").max(100),
  phone: z.string().optional(),
  isDefault: z.boolean().optional().default(false),
});

// ==================== PRODUCT ====================

export const createProductSchema = z.object({
  name: z.string().min(1, "Nombre requerido").max(200),
  description: z.string().min(1, "Descripción requerida"),
  price: z.number().positive("El precio debe ser positivo"),
  comparePrice: z.number().positive().optional().nullable(),
  images: z.array(z.string().url()).optional().default([]),
  stock: z.number().int().min(0).optional().default(0),
  sku: z.string().optional().nullable(),
  brand: z.string().optional().nullable(),
  categoryId: z.string().uuid("ID de categoría inválido"),
  tags: z.array(z.string()).optional().default([]),
  status: z.enum(["ACTIVE", "DRAFT", "ARCHIVED"]).optional().default("ACTIVE"),
  featured: z.boolean().optional().default(false),
});

export const updateProductSchema = createProductSchema.partial();

export const productQuerySchema = z.object({
  page: z.string().optional().default("1"),
  limit: z.string().optional().default("20"),
  search: z.string().optional(),
  categoryId: z.string().optional(),
  categorySlug: z.string().optional(),
  minPrice: z.string().optional(),
  maxPrice: z.string().optional(),
  brand: z.string().optional(),
  status: z.string().optional(),
  featured: z.string().optional(),
  tags: z.string().optional(),
  sortBy: z.enum(["price", "name", "createdAt", "sold", "rating"]).optional().default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
});

// ==================== CATEGORY ====================

export const createCategorySchema = z.object({
  name: z.string().min(1, "Nombre requerido").max(100),
  slug: z.string().optional(),
  image: z.string().url().optional().nullable(),
  icon: z.string().optional().nullable(),
  parentId: z.string().uuid().optional().nullable(),
  order: z.number().int().min(0).optional().default(0),
});

export const updateCategorySchema = createCategorySchema.partial();

// ==================== CART ====================

export const addToCartSchema = z.object({
  productId: z.string().uuid("ID de producto inválido"),
  variantId: z.string().uuid().optional().nullable(),
  quantity: z.number().int().min(1, "La cantidad mínima es 1").default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(1, "La cantidad mínima es 1"),
});

// ==================== ORDER ====================

export const createOrderSchema = z.object({
  addressId: z.string().uuid("ID de dirección inválido"),
  paymentMethod: z.enum(["stripe", "mercadopago"]),
  couponCode: z.string().optional(),
  notes: z.string().max(500).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"]),
  trackingCode: z.string().optional(),
});

// ==================== REVIEW ====================

export const createReviewSchema = z.object({
  productId: z.string().uuid("ID de producto inválido"),
  rating: z.number().int().min(1, "Rating mínimo es 1").max(5, "Rating máximo es 5"),
  comment: z.string().max(1000).optional(),
  images: z.array(z.string().url()).optional().default([]),
});

// ==================== COUPON ====================

export const createCouponSchema = z.object({
  code: z.string().min(1, "Código requerido").max(50).transform((v) => v.toUpperCase()),
  type: z.enum(["PERCENTAGE", "FIXED"]),
  value: z.number().positive("El valor debe ser positivo"),
  minOrder: z.number().positive().optional().nullable(),
  maxUses: z.number().int().positive().optional().nullable(),
  active: z.boolean().optional().default(true),
  expiresAt: z.string().datetime().optional().nullable(),
});

export const updateCouponSchema = createCouponSchema.partial();

export const validateCouponSchema = z.object({
  code: z.string().min(1, "Código requerido"),
  subtotal: z.number().positive("Subtotal requerido"),
});

// ==================== PAYMENT ====================

export const createPaymentIntentSchema = z.object({
  orderId: z.string().uuid("ID de orden inválido"),
});

export const createMPPreferenceSchema = z.object({
  orderId: z.string().uuid("ID de orden inválido"),
});

export const generateQRSchema = z.object({
  amount: z.number().positive("El monto debe ser positivo"),
  description: z.string().min(1, "Descripción requerida").max(200),
  orderId: z.string().uuid().optional(),
  productId: z.string().uuid().optional(),
});

// ==================== BANNER ====================

export const createBannerSchema = z.object({
  image: z.string().url("URL de imagen requerida"),
  link: z.string().optional().nullable(),
  title: z.string().max(200).optional().nullable(),
  subtitle: z.string().max(500).optional().nullable(),
  position: z.number().int().min(0).optional().default(0),
  active: z.boolean().optional().default(true),
});

export const updateBannerSchema = createBannerSchema.partial();

// ==================== WISHLIST ====================

export const addToWishlistSchema = z.object({
  productId: z.string().uuid("ID de producto inválido"),
});

// ==================== COMMON ====================

export const paginationSchema = z.object({
  page: z.string().optional().default("1"),
  limit: z.string().optional().default("20"),
});

export const idParamSchema = z.object({
  id: z.string().uuid("ID inválido"),
});

export const slugParamSchema = z.object({
  slug: z.string().min(1, "Slug requerido"),
});

// ==================== PRODUCT VARIANT ====================

export const createVariantSchema = z.object({
  name: z.string().min(1, "Nombre requerido").max(100),
  options: z.record(z.string(), z.unknown()),
  price: z.number().positive().optional().nullable(),
  stock: z.number().int().min(0).optional().default(0),
  sku: z.string().optional().nullable(),
});

export const updateVariantSchema = createVariantSchema.partial();

// ==================== ADMIN ====================

export const adminUpdateUserSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  role: z.enum(["USER", "ADMIN"]).optional(),
  phone: z.string().optional(),
});

export const dateRangeSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});
