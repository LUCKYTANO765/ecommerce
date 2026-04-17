import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().min(1, 'Email requerido').email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});
export type LoginFormData = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Mínimo 2 caracteres'),
    email: z.string().email('Email inválido'),
    phone: z.string().optional(),
    password: z
      .string()
      .min(8, 'Mínimo 8 caracteres')
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Debe contener mayúscula, minúscula y número'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });
export type RegisterFormData = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().email('Email inválido'),
});
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Mínimo 8 caracteres'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'No coinciden',
    path: ['confirmPassword'],
  });
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export const addressSchema = z.object({
  name: z.string().min(1, 'Requerido'),
  street: z.string().min(1, 'Requerido'),
  city: z.string().min(1, 'Requerido'),
  state: z.string().min(1, 'Requerido'),
  zip: z.string().min(1, 'Requerido'),
  country: z.string().min(1, 'Requerido').default('Argentina'),
  phone: z.string().optional(),
  isDefault: z.boolean().default(false),
});
export type AddressFormData = z.infer<typeof addressSchema>;

export const profileSchema = z.object({
  name: z.string().min(2, 'Mínimo 2 caracteres'),
  phone: z.string().optional(),
  avatar: z.string().url().optional().or(z.literal('')),
});
export type ProfileFormData = z.infer<typeof profileSchema>;

export const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().max(1000).optional(),
});
export type ReviewFormData = z.infer<typeof reviewSchema>;

export const productSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().min(10),
  price: z.number().min(0.01),
  comparePrice: z.number().min(0).optional(),
  stock: z.number().int().min(0),
  sku: z.string().optional(),
  brand: z.string().optional(),
  categoryId: z.string().min(1),
  tags: z.array(z.string()).default([]),
  images: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  status: z.enum(['ACTIVE', 'DRAFT', 'ARCHIVED']).default('ACTIVE'),
});
export type ProductFormData = z.infer<typeof productSchema>;

export const categorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  image: z.string().url().optional().or(z.literal('')),
  icon: z.string().optional(),
  parentId: z.string().optional(),
  order: z.number().int().min(0).default(0),
});
export type CategoryFormData = z.infer<typeof categorySchema>;

export const couponSchema = z.object({
  code: z
    .string()
    .min(3)
    .max(20)
    .regex(/^[A-Z0-9_-]+$/, 'Solo mayúsculas, números, guiones'),
  type: z.enum(['PERCENTAGE', 'FIXED']),
  value: z.number().min(0.01),
  minOrder: z.number().min(0).optional(),
  maxUses: z.number().int().min(1).optional(),
  active: z.boolean().default(true),
  expiresAt: z.string().optional(),
});
export type CouponFormData = z.infer<typeof couponSchema>;

export const bannerSchema = z.object({
  image: z.string().url('URL inválida'),
  link: z.string().optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  position: z.number().int().min(0).default(0),
  active: z.boolean().default(true),
});
export type BannerFormData = z.infer<typeof bannerSchema>;

export const couponApplySchema = z.object({
  code: z.string().min(1, 'Ingresá un cupón'),
});
export type CouponApplyFormData = z.infer<typeof couponApplySchema>;

export const newsletterSchema = z.object({
  email: z.string().email('Email inválido'),
});
export type NewsletterFormData = z.infer<typeof newsletterSchema>;
