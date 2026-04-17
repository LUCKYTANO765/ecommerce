import { prisma } from "../config/prisma";
import { AppError } from "../middlewares/errorHandler";
import { paginationHelper, buildPaginatedResponse } from "../utils/helpers";

interface CreateReviewInput {
  productId: string;
  userId: string;
  rating: number;
  comment?: string;
  images?: string[];
}

/**
 * Lista reseñas de un producto con paginación
 */
export async function getProductReviews(
  productId: string,
  page?: string,
  limit?: string
) {
  const pagination = paginationHelper(page, limit);

  const [reviews, total, stats] = await Promise.all([
    prisma.review.findMany({
      where: { productId },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: pagination.skip,
      take: pagination.limit,
    }),
    prisma.review.count({ where: { productId } }),
    prisma.review.groupBy({
      by: ["rating"],
      where: { productId },
      _count: { rating: true },
    }),
  ]);

  const ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  stats.forEach((s) => {
    ratingDistribution[s.rating] = s._count.rating;
  });

  const avgRating = total > 0
    ? stats.reduce((sum, s) => sum + s.rating * s._count.rating, 0) / total
    : 0;

  return {
    ...buildPaginatedResponse(reviews, total, pagination),
    avgRating: Math.round(avgRating * 10) / 10,
    ratingDistribution,
  };
}

/**
 * Crear una reseña. Verifica que el usuario haya comprado el producto.
 */
export async function createReview(input: CreateReviewInput) {
  const product = await prisma.product.findUnique({ where: { id: input.productId } });
  if (!product) {
    throw new AppError("Producto no encontrado", 404);
  }

  const existing = await prisma.review.findUnique({
    where: {
      productId_userId: { productId: input.productId, userId: input.userId },
    },
  });
  if (existing) {
    throw new AppError("Ya has dejado una reseña para este producto", 409);
  }

  // Verificar si el usuario ha comprado el producto (verified review)
  const hasPurchased = await prisma.orderItem.findFirst({
    where: {
      productId: input.productId,
      order: {
        userId: input.userId,
        status: { in: ["DELIVERED", "SHIPPED", "CONFIRMED"] },
      },
    },
  });

  const review = await prisma.review.create({
    data: {
      productId: input.productId,
      userId: input.userId,
      rating: input.rating,
      comment: input.comment,
      images: input.images || [],
      verified: !!hasPurchased,
    },
    include: {
      user: { select: { id: true, name: true, avatar: true } },
    },
  });

  return review;
}

/**
 * Eliminar una reseña (admin o dueño)
 */
export async function deleteReview(
  reviewId: string,
  userId: string,
  isAdmin: boolean
): Promise<void> {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) {
    throw new AppError("Reseña no encontrada", 404);
  }

  if (!isAdmin && review.userId !== userId) {
    throw new AppError("No tienes permiso para eliminar esta reseña", 403);
  }

  await prisma.review.delete({ where: { id: reviewId } });
}

/**
 * Reseñas del usuario actual
 */
export async function getUserReviews(userId: string) {
  return prisma.review.findMany({
    where: { userId },
    include: {
      product: { select: { id: true, name: true, slug: true, images: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}
