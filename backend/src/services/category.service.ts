import { prisma } from "../config/prisma";
import { AppError } from "../middlewares/errorHandler";
import { generateSlug } from "../utils/helpers";

interface CreateCategoryInput {
  name: string;
  slug?: string;
  image?: string | null;
  icon?: string | null;
  parentId?: string | null;
  order?: number;
}

/**
 * Obtener todas las categorías en estructura jerárquica
 */
export async function getCategories() {
  const categories = await prisma.category.findMany({
    where: { parentId: null },
    include: {
      children: {
        include: {
          _count: { select: { products: true } },
        },
        orderBy: { order: "asc" },
      },
      _count: { select: { products: true } },
    },
    orderBy: { order: "asc" },
  });

  return categories;
}

/**
 * Obtener todas las categorías planas (sin jerarquía)
 */
export async function getAllCategoriesFlat() {
  return prisma.category.findMany({
    include: {
      _count: { select: { products: true } },
      parent: { select: { id: true, name: true, slug: true } },
    },
    orderBy: { order: "asc" },
  });
}

/**
 * Obtener una categoría por ID
 */
export async function getCategoryById(id: string) {
  const category = await prisma.category.findUnique({
    where: { id },
    include: {
      children: {
        include: { _count: { select: { products: true } } },
        orderBy: { order: "asc" },
      },
      parent: { select: { id: true, name: true, slug: true } },
      _count: { select: { products: true } },
    },
  });

  if (!category) {
    throw new AppError("Categoría no encontrada", 404);
  }

  return category;
}

/**
 * Obtener una categoría por slug
 */
export async function getCategoryBySlug(slug: string) {
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      children: {
        include: { _count: { select: { products: true } } },
        orderBy: { order: "asc" },
      },
      parent: { select: { id: true, name: true, slug: true } },
      _count: { select: { products: true } },
    },
  });

  if (!category) {
    throw new AppError("Categoría no encontrada", 404);
  }

  return category;
}

/**
 * Crear una categoría (admin)
 */
export async function createCategory(input: CreateCategoryInput) {
  // Generar slug si no se proporciona
  const slug = input.slug || generateSlug(input.name);

  // Verificar slug único
  const existingSlug = await prisma.category.findUnique({ where: { slug } });
  if (existingSlug) {
    throw new AppError("Ya existe una categoría con ese slug", 409);
  }

  // Verificar que el parent existe si se proporciona
  if (input.parentId) {
    const parent = await prisma.category.findUnique({ where: { id: input.parentId } });
    if (!parent) {
      throw new AppError("Categoría padre no encontrada", 404);
    }
  }

  const category = await prisma.category.create({
    data: {
      name: input.name,
      slug,
      image: input.image ?? null,
      icon: input.icon ?? null,
      parentId: input.parentId ?? null,
      order: input.order ?? 0,
    },
    include: {
      parent: { select: { id: true, name: true, slug: true } },
      _count: { select: { products: true } },
    },
  });

  return category;
}

/**
 * Actualizar una categoría (admin)
 */
export async function updateCategory(id: string, input: Partial<CreateCategoryInput>) {
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Categoría no encontrada", 404);
  }

  // Si se cambia el nombre y no se proporciona slug, regenerar
  let slug = existing.slug;
  if (input.name && input.name !== existing.name && !input.slug) {
    slug = generateSlug(input.name);
    const existingSlug = await prisma.category.findFirst({
      where: { slug, id: { not: id } },
    });
    if (existingSlug) {
      slug = `${slug}-${Date.now()}`;
    }
  } else if (input.slug) {
    slug = input.slug;
  }

  // Evitar que una categoría sea padre de sí misma
  if (input.parentId === id) {
    throw new AppError("Una categoría no puede ser padre de sí misma", 400);
  }

  const category = await prisma.category.update({
    where: { id },
    data: {
      name: input.name,
      slug,
      image: input.image !== undefined ? input.image : undefined,
      icon: input.icon !== undefined ? input.icon : undefined,
      parentId: input.parentId !== undefined ? input.parentId : undefined,
      order: input.order,
    },
    include: {
      parent: { select: { id: true, name: true, slug: true } },
      children: { select: { id: true, name: true, slug: true } },
      _count: { select: { products: true } },
    },
  });

  return category;
}

/**
 * Eliminar una categoría (admin)
 */
export async function deleteCategory(id: string): Promise<void> {
  const existing = await prisma.category.findUnique({
    where: { id },
    include: {
      _count: { select: { products: true, children: true } },
    },
  });

  if (!existing) {
    throw new AppError("Categoría no encontrada", 404);
  }

  if (existing._count.products > 0) {
    throw new AppError("No se puede eliminar una categoría con productos asociados", 400);
  }

  if (existing._count.children > 0) {
    throw new AppError("No se puede eliminar una categoría con subcategorías", 400);
  }

  await prisma.category.delete({ where: { id } });
}
