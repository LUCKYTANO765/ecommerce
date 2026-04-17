export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  REFRESH: '/auth/refresh-token',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  ME: '/auth/me',

  // Products
  PRODUCTS: '/products',
  PRODUCT_BY_SLUG: (slug: string) => `/products/slug/${slug}`,
  PRODUCT_BY_ID: (id: string) => `/products/${id}`,
  FEATURED_PRODUCTS: '/products/featured',
  RELATED_PRODUCTS: (id: string) => `/products/${id}/related`,

  // Categories
  CATEGORIES: '/categories',
  CATEGORY_BY_ID: (id: string) => `/categories/${id}`,
  CATEGORY_BY_SLUG: (slug: string) => `/categories/slug/${slug}`,

  // Cart
  CART: '/cart',
  CART_ADD: '/cart/add',
  CART_UPDATE: (itemId: string) => `/cart/update/${itemId}`,
  CART_REMOVE: (itemId: string) => `/cart/remove/${itemId}`,
  CART_CLEAR: '/cart/clear',

  // Orders
  ORDERS: '/orders',
  ORDER_BY_ID: (id: string) => `/orders/${id}`,

  // Reviews
  PRODUCT_REVIEWS: (productId: string) => `/products/${productId}/reviews`,
  REVIEW_BY_ID: (id: string) => `/reviews/${id}`,
  MY_REVIEWS: '/reviews/mine',

  // Wishlist
  WISHLIST: '/wishlist',
  WISHLIST_ADD: '/wishlist',
  WISHLIST_REMOVE: (productId: string) => `/wishlist/${productId}`,

  // User
  PROFILE: '/users/profile',
  CHANGE_PASSWORD: '/users/change-password',
  ADDRESSES: '/users/addresses',
  ADDRESS_BY_ID: (id: string) => `/users/addresses/${id}`,

  // Payment
  STRIPE_INTENT: '/payments/stripe/create-intent',
  MP_PREFERENCE: '/payments/mercadopago/create-preference',
  QR_GENERATE: '/payments/qr/generate',
  PAYMENT_STATUS: (orderId: string) => `/payments/status/${orderId}`,

  // Coupons
  VALIDATE_COUPON: '/coupons/validate',

  // Banners
  BANNERS: '/banners',

  // Admin
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_SALES_REPORT: '/admin/reports/sales',
  ADMIN_USERS: '/admin/users',
  ADMIN_USER_BY_ID: (id: string) => `/admin/users/${id}`,
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_ORDER_STATUS: (id: string) => `/admin/orders/${id}/status`,
  ADMIN_COUPONS: '/admin/coupons',
  ADMIN_COUPON_BY_ID: (id: string) => `/admin/coupons/${id}`,
  ADMIN_BANNERS: '/banners/admin',
  ADMIN_BANNER_BY_ID: (id: string) => `/banners/${id}`,
  ADMIN_REVIEW_BY_ID: (id: string) => `/admin/reviews/${id}`,
} as const;

export const ORDER_STATUS_MAP: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' },
  CONFIRMED: { label: 'Confirmado', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' },
  PROCESSING: { label: 'En preparación', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400' },
  SHIPPED: { label: 'Enviado', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400' },
  DELIVERED: { label: 'Entregado', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
  CANCELLED: { label: 'Cancelado', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' },
  REFUNDED: { label: 'Reembolsado', color: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400' },
};

export const PAYMENT_STATUS_MAP: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800' },
  PAID: { label: 'Pagado', color: 'bg-green-100 text-green-800' },
  FAILED: { label: 'Fallido', color: 'bg-red-100 text-red-800' },
  REFUNDED: { label: 'Reembolsado', color: 'bg-gray-100 text-gray-800' },
};

export const PAYMENT_METHOD_MAP: Record<string, string> = {
  stripe: 'Tarjeta (Stripe)',
  mercadopago: 'MercadoPago',
  qr: 'Pago por QR',
  transfer: 'Transferencia bancaria',
};

export const SORT_OPTIONS = [
  { value: 'createdAt-desc', label: 'Más nuevos' },
  { value: 'price-asc', label: 'Precio: menor a mayor' },
  { value: 'price-desc', label: 'Precio: mayor a menor' },
  { value: 'sold-desc', label: 'Más vendidos' },
  { value: 'rating-desc', label: 'Mejor calificados' },
  { value: 'name-asc', label: 'Nombre A-Z' },
] as const;

export const ITEMS_PER_PAGE = 12;

export const PROVINCES = [
  'Buenos Aires',
  'CABA',
  'Catamarca',
  'Chaco',
  'Chubut',
  'Córdoba',
  'Corrientes',
  'Entre Ríos',
  'Formosa',
  'Jujuy',
  'La Pampa',
  'La Rioja',
  'Mendoza',
  'Misiones',
  'Neuquén',
  'Río Negro',
  'Salta',
  'San Juan',
  'San Luis',
  'Santa Cruz',
  'Santa Fe',
  'Santiago del Estero',
  'Tierra del Fuego',
  'Tucumán',
] as const;
