import { prisma } from "../config/prisma";
import { AppError } from "../middlewares/errorHandler";

/**
 * Obtener wishlist del usuario con productos
 */
export async function getWishlist(userId: string) {
  const items = await prisma.wishlist.findMany({
    where: { userId },
    include: {
      product: {
        include: {
          category: { select: { id: true, name: true, slug: true } },
          reviews: { select: { rating: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return items.map((item) => {
    const avgRating =
      item.product.reviews.length > 0
        ? item.product.reviews.reduce((s, r) => s + r.rating, 0) / item.product.reviews.length
        : 0;
    const { reviews, ...product } = item.product;
    return {
      id: item.id,
      createdAt: item.createdAt,
      product: { ...product, avgRating: Math.round(avgRating * 10) / 10, reviewCount: reviews.length },
    };
  });
}

/**
 * Agregar un producto a la wishlist
 */
export async function addToWishlist(userId: string, productId: string) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new AppError("Producto no encontrado", 404);
  }

  const existing = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (existing) {
    return existing;
  }

  return prisma.wishlist.create({
    data: { userId, productId },
  });
}

/**
 * Eliminar producto de wishlist
 */
export async function removeFromWishlist(userId: string, productId: string): Promise<void> {
  const existing = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId, productId } },
  });
  if (!existing) {
    throw new AppError("Producto no está en la wishlist", 404);
  }
  await prisma.wishlist.delete({
    where: { userId_productId: { userId, productId } },
  });
}
