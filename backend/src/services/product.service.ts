import { Prisma, ProductStatus } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../middlewares/errorHandler";
import { ProductFilters } from "../types";
import { generateSlug } from "../utils/helpers";
import { paginationHelper, buildPaginatedResponse } from "../utils/helpers";

interface CreateProductInput {
  name: string;
  description: string;
  price: number;
  comparePrice?: number | null;
  images?: string[];
  stock?: number;
  sku?: string | null;
  brand?: string | null;
  categoryId: string;
  tags?: string[];
  status?: ProductStatus;
  featured?: boolean;
}

/**
 * Obtener productos con filtros, búsqueda y paginación
 */
export async function getProducts(
  filters: ProductFilters,
  page?: string,
  limit?: string
) {
  const pagination = paginationHelper(page, limit);

  const where: Prisma.ProductWhereInput = {};

  // Filtro por categoría (ID o slug)
  if (filters.categoryId) {
    where.categoryId = filters.categoryId;
  }
  if (filters.categorySlug) {
    const category = await prisma.category.findUnique({
      where: { slug: filters.categorySlug },
      include: { children: { select: { id: true } } },
    });
    if (category) {
      // Incluir la categoría y sus hijos
      const categoryIds = [category.id, ...category.children.map((c) => c.id)];
      where.categoryId = { in: categoryIds };
    }
  }

  // Rango de precios
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    where.price = {};
    if (filters.minPrice !== undefined) where.price.gte = filters.minPrice;
    if (filters.maxPrice !== undefined) where.price.lte = filters.maxPrice;
  }

  // Marca
  if (filters.brand) {
    where.brand = { equals: filters.brand, mode: "insensitive" };
  }

  // Estado
  if (filters.status) {
    where.status = filters.status as ProductStatus;
  } else {
    // Por defecto solo productos activos
    where.status = ProductStatus.ACTIVE;
  }

  // Destacados
  if (filters.featured !== undefined) {
    where.featured = filters.featured;
  }

  // Tags
  if (filters.tags && filters.tags.length > 0) {
    where.tags = { hasSome: filters.tags };
  }

  // Búsqueda por texto
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { description: { contains: filters.search, mode: "insensitive" } },
      { brand: { contains: filters.search, mode: "insensitive" } },
      { tags: { hasSome: [filters.search.toLowerCase()] } },
    ];
  }

  // Ordenamiento
  const orderBy: Prisma.ProductOrderByWithRelationInput = {};
  const sortBy = filters.sortBy || "createdAt";
  const sortOrder = filters.sortOrder || "desc";

  if (sortBy === "rating") {
    // Para rating se ordena por reviews (requiere subquery)
    orderBy.reviews = { _count: sortOrder };
  } else {
    (orderBy as Record<string, string>)[sortBy] = sortOrder;
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        reviews: { select: { rating: true } },
        _count: { select: { reviews: true, wishlist: true } },
      },
      orderBy,
      skip: pagination.skip,
      take: pagination.limit,
    }),
    prisma.product.count({ where }),
  ]);

  // Agregar promedio de rating a cada producto
  const productsWithRating = products.map((product) => {
    const avgRating =
      product.reviews.length > 0
        ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
        : 0;
    const { reviews, ...rest } = product;
    return {
      ...rest,
      avgRating: Math.round(avgRating * 10) / 10,
      reviewCount: reviews.length,
    };
  });

  return buildPaginatedResponse(productsWithRating, total, pagination);
}

/**
 * Obtener un producto por ID
 */
export async function getProductById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      variants: true,
      reviews: {
        include: { user: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      _count: { select: { reviews: true, wishlist: true } },
    },
  });

  if (!product) {
    throw new AppError("Producto no encontrado", 404);
  }

  const avgRating =
    product.reviews.length > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
      : 0;

  return {
    ...product,
    avgRating: Math.round(avgRating * 10) / 10,
    reviewCount: product._count.reviews,
  };
}

/**
 * Obtener un producto por slug
 */
export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      variants: true,
      reviews: {
        include: { user: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      _count: { select: { reviews: true, wishlist: true } },
    },
  });

  if (!product) {
    throw new AppError("Producto no encontrado", 404);
  }

  const avgRating =
    product.reviews.length > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
      : 0;

  return {
    ...product,
    avgRating: Math.round(avgRating * 10) / 10,
    reviewCount: product._count.reviews,
  };
}

/**
 * Crear un producto (admin)
 */
export async function createProduct(input: CreateProductInput) {
  // Verificar que la categoría existe
  const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
  if (!category) {
    throw new AppError("Categoría no encontrada", 404);
  }

  // Generar slug único
  let slug = generateSlug(input.name);
  const existingSlug = await prisma.product.findUnique({ where: { slug } });
  if (existingSlug) {
    slug = `${slug}-${Date.now()}`;
  }

  // Verificar SKU único si se proporciona
  if (input.sku) {
    const existingSku = await prisma.product.findUnique({ where: { sku: input.sku } });
    if (existingSku) {
      throw new AppError("Ya existe un producto con ese SKU", 409);
    }
  }

  const product = await prisma.product.create({
    data: {
      name: input.name,
      slug,
      description: input.description,
      price: input.price,
      comparePrice: input.comparePrice ?? null,
      images: input.images || [],
      stock: input.stock || 0,
      sku: input.sku ?? null,
      brand: input.brand ?? null,
      categoryId: input.categoryId,
      tags: input.tags || [],
      status: input.status || ProductStatus.ACTIVE,
      featured: input.featured || false,
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });

  return product;
}

/**
 * Actualizar un producto (admin)
 */
export async function updateProduct(id: string, input: Partial<CreateProductInput>) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Producto no encontrado", 404);
  }

  // Si se cambia el nombre, regenerar slug
  let slug = existing.slug;
  if (input.name && input.name !== existing.name) {
    slug = generateSlug(input.name);
    const existingSlug = await prisma.product.findFirst({
      where: { slug, id: { not: id } },
    });
    if (existingSlug) {
      slug = `${slug}-${Date.now()}`;
    }
  }

  // Verificar categoría si se cambia
  if (input.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!category) {
      throw new AppError("Categoría no encontrada", 404);
    }
  }

  // Verificar SKU único
  if (input.sku && input.sku !== existing.sku) {
    const existingSku = await prisma.product.findFirst({
      where: { sku: input.sku, id: { not: id } },
    });
    if (existingSku) {
      throw new AppError("Ya existe un producto con ese SKU", 409);
    }
  }

  const product = await prisma.product.update({
    where: { id },
    data: {
      ...input,
      slug,
      comparePrice: input.comparePrice !== undefined ? input.comparePrice : undefined,
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      variants: true,
    },
  });

  return product;
}

/**
 * Eliminar un producto (admin)
 */
export async function deleteProduct(id: string): Promise<void> {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Producto no encontrado", 404);
  }

  await prisma.product.delete({ where: { id } });
}

/**
 * Obtener productos destacados
 */
export async function getFeaturedProducts(limitCount: number = 12) {
  const products = await prisma.product.findMany({
    where: { featured: true, status: ProductStatus.ACTIVE },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      reviews: { select: { rating: true } },
    },
    orderBy: { sold: "desc" },
    take: limitCount,
  });

  return products.map((product) => {
    const avgRating =
      product.reviews.length > 0
        ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
        : 0;
    const { reviews, ...rest } = product;
    return { ...rest, avgRating: Math.round(avgRating * 10) / 10, reviewCount: reviews.length };
  });
}

/**
 * Obtener productos relacionados (misma categoría)
 */
export async function getRelatedProducts(productId: string, limitCount: number = 8) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { categoryId: true, tags: true },
  });

  if (!product) {
    throw new AppError("Producto no encontrado", 404);
  }

  const related = await prisma.product.findMany({
    where: {
      id: { not: productId },
      status: ProductStatus.ACTIVE,
      OR: [
        { categoryId: product.categoryId },
        { tags: { hasSome: product.tags } },
      ],
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      reviews: { select: { rating: true } },
    },
    orderBy: { sold: "desc" },
    take: limitCount,
  });

  return related.map((p) => {
    const avgRating =
      p.reviews.length > 0
        ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length
        : 0;
    const { reviews, ...rest } = p;
    return { ...rest, avgRating: Math.round(avgRating * 10) / 10, reviewCount: reviews.length };
  });
}

// ==================== VARIANTES ====================

export async function createVariant(
  productId: string,
  input: { name: string; options: object; price?: number | null; stock?: number; sku?: string | null }
) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new AppError("Producto no encontrado", 404);
  }

  const variant = await prisma.productVariant.create({
    data: {
      productId,
      name: input.name,
      options: input.options as Prisma.JsonObject,
      price: input.price ?? null,
      stock: input.stock || 0,
      sku: input.sku ?? null,
    },
  });

  return variant;
}

export async function updateVariant(
  variantId: string,
  input: { name?: string; options?: object; price?: number | null; stock?: number; sku?: string | null }
) {
  const existing = await prisma.productVariant.findUnique({ where: { id: variantId } });
  if (!existing) {
    throw new AppError("Variante no encontrada", 404);
  }

  const variant = await prisma.productVariant.update({
    where: { id: variantId },
    data: {
      name: input.name,
      options: input.options ? (input.options as Prisma.JsonObject) : undefined,
      price: input.price !== undefined ? input.price : undefined,
      stock: input.stock,
      sku: input.sku !== undefined ? input.sku : undefined,
    },
  });

  return variant;
}

export async function deleteVariant(variantId: string): Promise<void> {
  const existing = await prisma.productVariant.findUnique({ where: { id: variantId } });
  if (!existing) {
    throw new AppError("Variante no encontrada", 404);
  }

  await prisma.productVariant.delete({ where: { id: variantId } });
}
