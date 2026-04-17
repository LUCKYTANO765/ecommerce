import { prisma } from "../config/prisma";
import { AppError } from "../middlewares/errorHandler";

/**
 * Obtener o crear un carrito para el usuario/sesión
 */
async function getOrCreateCart(userId?: string, sessionId?: string) {
  if (!userId && !sessionId) {
    throw new AppError("Se requiere userId o sessionId", 400);
  }

  let cart = null;

  if (userId) {
    cart = await prisma.cart.findUnique({ where: { userId } });
  } else if (sessionId) {
    cart = await prisma.cart.findUnique({ where: { sessionId } });
  }

  if (!cart) {
    cart = await prisma.cart.create({
      data: {
        userId: userId || null,
        sessionId: userId ? null : sessionId,
      },
    });
  }

  return cart;
}

/**
 * Obtener el carrito con sus items
 */
export async function getCart(userId?: string, sessionId?: string) {
  if (!userId && !sessionId) {
    return { items: [], subtotal: 0, itemCount: 0 };
  }

  const where = userId ? { userId } : { sessionId };
  const cart = await prisma.cart.findFirst({
    where,
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              price: true,
              comparePrice: true,
              images: true,
              stock: true,
              status: true,
            },
          },
          variant: {
            select: {
              id: true,
              name: true,
              options: true,
              price: true,
              stock: true,
            },
          },
        },
        orderBy: { id: "asc" },
      },
    },
  });

  if (!cart) {
    return { items: [], subtotal: 0, itemCount: 0 };
  }

  // Calcular subtotal
  const items = cart.items.map((item) => {
    const unitPrice = item.variant?.price ?? item.product.price;
    const maxStock = item.variant?.stock ?? item.product.stock;
    return {
      ...item,
      unitPrice,
      totalPrice: unitPrice * item.quantity,
      maxStock,
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return { id: cart.id, items, subtotal, itemCount };
}

/**
 * Agregar un item al carrito
 */
export async function addToCart(
  userId: string | undefined,
  sessionId: string | undefined,
  productId: string,
  variantId: string | null | undefined,
  quantity: number
) {
  // Verificar que el producto existe y está activo
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new AppError("Producto no encontrado", 404);
  }
  if (product.status !== "ACTIVE") {
    throw new AppError("Este producto no está disponible", 400);
  }

  // Verificar stock
  let availableStock = product.stock;
  if (variantId) {
    const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!variant) {
      throw new AppError("Variante no encontrada", 404);
    }
    if (variant.productId !== productId) {
      throw new AppError("La variante no pertenece al producto", 400);
    }
    availableStock = variant.stock;
  }

  const cart = await getOrCreateCart(userId, sessionId);

  // Verificar si el item ya existe en el carrito
  const existingItem = await prisma.cartItem.findFirst({
    where: {
      cartId: cart.id,
      productId,
      variantId: variantId || null,
    },
  });

  const newQuantity = existingItem ? existingItem.quantity + quantity : quantity;

  if (newQuantity > availableStock) {
    throw new AppError(`Stock insuficiente. Disponible: ${availableStock}`, 400);
  }

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: newQuantity },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId,
        variantId: variantId || null,
        quantity,
      },
    });
  }

  return getCart(userId, sessionId);
}

/**
 * Actualizar la cantidad de un item del carrito
 */
export async function updateCartItem(
  userId: string | undefined,
  sessionId: string | undefined,
  itemId: string,
  quantity: number
) {
  const cartItem = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: {
      cart: true,
      product: true,
      variant: true,
    },
  });

  if (!cartItem) {
    throw new AppError("Item del carrito no encontrado", 404);
  }

  // Verificar que el carrito pertenece al usuario
  if (userId && cartItem.cart.userId !== userId) {
    throw new AppError("No autorizado", 403);
  }
  if (sessionId && cartItem.cart.sessionId !== sessionId) {
    throw new AppError("No autorizado", 403);
  }

  // Verificar stock
  const availableStock = cartItem.variant?.stock ?? cartItem.product.stock;
  if (quantity > availableStock) {
    throw new AppError(`Stock insuficiente. Disponible: ${availableStock}`, 400);
  }

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity },
  });

  return getCart(userId, sessionId);
}

/**
 * Eliminar un item del carrito
 */
export async function removeFromCart(
  userId: string | undefined,
  sessionId: string | undefined,
  itemId: string
) {
  const cartItem = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true },
  });

  if (!cartItem) {
    throw new AppError("Item del carrito no encontrado", 404);
  }

  // Verificar propiedad
  if (userId && cartItem.cart.userId !== userId) {
    throw new AppError("No autorizado", 403);
  }
  if (sessionId && cartItem.cart.sessionId !== sessionId) {
    throw new AppError("No autorizado", 403);
  }

  await prisma.cartItem.delete({ where: { id: itemId } });

  return getCart(userId, sessionId);
}

/**
 * Vaciar el carrito
 */
export async function clearCart(userId?: string, sessionId?: string) {
  const where = userId ? { userId } : { sessionId };
  const cart = await prisma.cart.findFirst({ where });

  if (cart) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  }

  return { items: [], subtotal: 0, itemCount: 0 };
}

/**
 * Fusionar carrito de sesión con carrito de usuario al hacer login
 */
export async function mergeCarts(userId: string, sessionId: string): Promise<void> {
  const sessionCart = await prisma.cart.findUnique({
    where: { sessionId },
    include: { items: true },
  });

  if (!sessionCart || sessionCart.items.length === 0) {
    return;
  }

  const userCart = await getOrCreateCart(userId);

  // Mover items del carrito de sesión al del usuario
  for (const item of sessionCart.items) {
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: userCart.id,
        productId: item.productId,
        variantId: item.variantId,
      },
    });

    if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + item.quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: userCart.id,
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
        },
      });
    }
  }

  // Eliminar carrito de sesión
  await prisma.cart.delete({ where: { id: sessionCart.id } });
}
