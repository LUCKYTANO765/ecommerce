import { CouponType } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../middlewares/errorHandler";
import { CouponValidation } from "../types";

interface CreateCouponInput {
  code: string;
  type: CouponType;
  value: number;
  minOrder?: number | null;
  maxUses?: number | null;
  active?: boolean;
  expiresAt?: string | null;
}

/**
 * Valida un cupón y calcula el descuento sobre un subtotal
 */
export async function validateCoupon(
  code: string,
  subtotal: number
): Promise<CouponValidation> {
  const coupon = await prisma.coupon.findUnique({
    where: { code: code.toUpperCase() },
  });

  if (!coupon) {
    return { valid: false, discount: 0, message: "Cupón no encontrado" };
  }

  if (!coupon.active) {
    return { valid: false, discount: 0, message: "Cupón inactivo" };
  }

  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return { valid: false, discount: 0, message: "Cupón expirado" };
  }

  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
    return { valid: false, discount: 0, message: "Cupón agotado" };
  }

  if (coupon.minOrder && subtotal < coupon.minOrder) {
    return {
      valid: false,
      discount: 0,
      message: `El subtotal mínimo para este cupón es ${coupon.minOrder}`,
    };
  }

  let discount = 0;
  if (coupon.type === "PERCENTAGE") {
    discount = (subtotal * coupon.value) / 100;
  } else {
    discount = coupon.value;
  }
  discount = Math.min(discount, subtotal);

  return {
    valid: true,
    discount: Math.round(discount * 100) / 100,
    message: "Cupón aplicado",
    coupon: {
      id: coupon.id,
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
    },
  };
}

/**
 * Lista todos los cupones (admin)
 */
export async function listCoupons() {
  return prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
}

/**
 * Crear cupón (admin)
 */
export async function createCoupon(input: CreateCouponInput) {
  const existing = await prisma.coupon.findUnique({
    where: { code: input.code.toUpperCase() },
  });
  if (existing) {
    throw new AppError("Ya existe un cupón con ese código", 409);
  }

  return prisma.coupon.create({
    data: {
      code: input.code.toUpperCase(),
      type: input.type,
      value: input.value,
      minOrder: input.minOrder ?? null,
      maxUses: input.maxUses ?? null,
      active: input.active ?? true,
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
    },
  });
}

/**
 * Actualizar cupón (admin)
 */
export async function updateCoupon(id: string, input: Partial<CreateCouponInput>) {
  const existing = await prisma.coupon.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Cupón no encontrado", 404);
  }

  return prisma.coupon.update({
    where: { id },
    data: {
      code: input.code ? input.code.toUpperCase() : undefined,
      type: input.type,
      value: input.value,
      minOrder: input.minOrder !== undefined ? input.minOrder : undefined,
      maxUses: input.maxUses !== undefined ? input.maxUses : undefined,
      active: input.active,
      expiresAt: input.expiresAt !== undefined
        ? input.expiresAt ? new Date(input.expiresAt) : null
        : undefined,
    },
  });
}

/**
 * Eliminar cupón (admin)
 */
export async function deleteCoupon(id: string): Promise<void> {
  const existing = await prisma.coupon.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Cupón no encontrado", 404);
  }
  await prisma.coupon.delete({ where: { id } });
}

/**
 * Incrementa el uso de un cupón al aplicarse a una orden
 */
export async function incrementCouponUsage(couponId: string): Promise<void> {
  await prisma.coupon.update({
    where: { id: couponId },
    data: { usedCount: { increment: 1 } },
  });
}
