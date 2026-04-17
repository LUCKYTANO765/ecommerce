import { OrderStatus, PaymentStatus } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../middlewares/errorHandler";
import { paginationHelper, buildPaginatedResponse, generateTrackingCode } from "../utils/helpers";
import { sendOrderConfirmation } from "../utils/email";
import * as couponService from "./coupon.service";

interface CreateOrderInput {
  userId: string;
  addressId: string;
  paymentMethod: string;
  couponCode?: string;
  notes?: string;
}

/**
 * Crear una orden a partir del carrito del usuario
 */
export async function createOrder(input: CreateOrderInput) {
  // Obtener carrito del usuario
  const cart = await prisma.cart.findUnique({
    where: { userId: input.userId },
    include: {
      items: {
        include: {
          product: true,
          variant: true,
        },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
    throw new AppError("El carrito está vacío", 400);
  }

  // Verificar dirección
  const address = await prisma.address.findFirst({
    where: { id: input.addressId, userId: input.userId },
  });
  if (!address) {
    throw new AppError("Dirección no encontrada", 404);
  }

  // Verificar stock y calcular subtotal
  let subtotal = 0;
  const orderItems: Array<{
    productId: string;
    variantId: string | null;
    quantity: number;
    price: number;
  }> = [];

  for (const item of cart.items) {
    const availableStock = item.variant?.stock ?? item.product.stock;
    if (item.quantity > availableStock) {
      throw new AppError(
        `Stock insuficiente para "${item.product.name}". Disponible: ${availableStock}`,
        400
      );
    }
    if (item.product.status !== "ACTIVE") {
      throw new AppError(`El producto "${item.product.name}" no está disponible`, 400);
    }

    const unitPrice = item.variant?.price ?? item.product.price;
    subtotal += unitPrice * item.quantity;

    orderItems.push({
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      price: unitPrice,
    });
  }

  // Aplicar cupón si se proporciona
  let discount = 0;
  let couponId: string | null = null;

  if (input.couponCode) {
    const validation = await couponService.validateCoupon(input.couponCode, subtotal);
    if (validation.valid && validation.coupon) {
      discount = validation.discount;
      couponId = validation.coupon.id;
    } else {
      throw new AppError(validation.message, 400);
    }
  }

  // Calcular envío (gratis si supera $50,000)
  const shipping = subtotal > 50000 ? 0 : 5999;
  const total = subtotal - discount + shipping;

  // Crear la orden dentro de una transacción
  const order = await prisma.$transaction(async (tx) => {
    // Crear la orden
    const newOrder = await tx.order.create({
      data: {
        userId: input.userId,
        status: OrderStatus.PENDING,
        paymentStatus: PaymentStatus.PENDING,
        paymentMethod: input.paymentMethod,
        subtotal,
        discount,
        shipping,
        total,
        addressId: input.addressId,
        couponId,
        notes: input.notes,
        items: {
          create: orderItems,
        },
      },
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, images: true } },
          },
        },
        address: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    // Actualizar stock de productos
    for (const item of cart.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: { decrement: item.quantity },
          sold: { increment: item.quantity },
        },
      });

      if (item.variantId) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } },
        });
      }
    }

    // Incrementar usedCount del cupón
    if (couponId) {
      await tx.coupon.update({
        where: { id: couponId },
        data: { usedCount: { increment: 1 } },
      });
    }

    // Vaciar carrito
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return newOrder;
  });

  // Enviar email de confirmación (asíncrono, no bloquea)
  sendOrderConfirmation(order.user.email, order.user.name, {
    id: order.id,
    total: order.total,
    items: order.items.map((item) => ({
      name: item.product.name,
      quantity: item.quantity,
      price: item.price,
    })),
  }).catch((err) => console.error("Error enviando email de confirmación:", err));

  return order;
}

/**
 * Obtener órdenes de un usuario con paginación
 */
export async function getUserOrders(userId: string, page?: string, limit?: string) {
  const pagination = paginationHelper(page, limit);

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, slug: true, images: true },
            },
          },
        },
        address: true,
      },
      orderBy: { createdAt: "desc" },
      skip: pagination.skip,
      take: pagination.limit,
    }),
    prisma.order.count({ where: { userId } }),
  ]);

  return buildPaginatedResponse(orders, total, pagination);
}

/**
 * Obtener una orden por ID
 */
export async function getOrderById(orderId: string, userId?: string) {
  const where: { id: string; userId?: string } = { id: orderId };
  if (userId) {
    where.userId = userId;
  }

  const order = await prisma.order.findFirst({
    where,
    include: {
      items: {
        include: {
          product: {
            select: { id: true, name: true, slug: true, images: true, price: true },
          },
          variant: true,
        },
      },
      address: true,
      coupon: true,
      user: { select: { id: true, name: true, email: true } },
    },
  });

  if (!order) {
    throw new AppError("Orden no encontrada", 404);
  }

  return order;
}

/**
 * Obtener todas las órdenes (admin) con paginación y filtros
 */
export async function getAllOrders(
  page?: string,
  limit?: string,
  status?: string
) {
  const pagination = paginationHelper(page, limit);

  const where: { status?: OrderStatus } = {};
  if (status && Object.values(OrderStatus).includes(status as OrderStatus)) {
    where.status = status as OrderStatus;
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, images: true } },
          },
        },
        user: { select: { id: true, name: true, email: true } },
        address: true,
      },
      orderBy: { createdAt: "desc" },
      skip: pagination.skip,
      take: pagination.limit,
    }),
    prisma.order.count({ where }),
  ]);

  return buildPaginatedResponse(orders, total, pagination);
}

/**
 * Actualizar el estado de una orden (admin)
 */
export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  trackingCode?: string
) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw new AppError("Orden no encontrada", 404);
  }

  // Validar transiciones de estado válidas
  const validTransitions: Record<OrderStatus, OrderStatus[]> = {
    [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
    [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
    [OrderStatus.PROCESSING]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
    [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED],
    [OrderStatus.DELIVERED]: [OrderStatus.REFUNDED],
    [OrderStatus.CANCELLED]: [],
    [OrderStatus.REFUNDED]: [],
  };

  if (!validTransitions[order.status]?.includes(status)) {
    throw new AppError(
      `No se puede cambiar de "${order.status}" a "${status}"`,
      400
    );
  }

  const updateData: {
    status: OrderStatus;
    trackingCode?: string;
    paymentStatus?: PaymentStatus;
  } = { status };

  if (trackingCode) {
    updateData.trackingCode = trackingCode;
  }

  // Si se marca como enviado y no tiene tracking, generar uno
  if (status === OrderStatus.SHIPPED && !order.trackingCode && !trackingCode) {
    updateData.trackingCode = generateTrackingCode();
  }

  // Actualizar estado de pago según el estado de la orden
  if (status === OrderStatus.CANCELLED) {
    updateData.paymentStatus = PaymentStatus.REFUNDED;
  }
  if (status === OrderStatus.REFUNDED) {
    updateData.paymentStatus = PaymentStatus.REFUNDED;
  }
  if (status === OrderStatus.CONFIRMED && order.paymentStatus === PaymentStatus.PENDING) {
    updateData.paymentStatus = PaymentStatus.PAID;
  }

  const updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data: updateData,
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, images: true } },
        },
      },
      user: { select: { id: true, name: true, email: true } },
      address: true,
    },
  });

  // Si se cancela, devolver stock
  if (status === OrderStatus.CANCELLED || status === OrderStatus.REFUNDED) {
    for (const item of updatedOrder.items) {
      await prisma.product.update({
        where: { id: item.productId },
        data: {
          stock: { increment: item.quantity },
          sold: { decrement: item.quantity },
        },
      });
      if (item.variantId) {
        await prisma.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }
  }

  return updatedOrder;
}
