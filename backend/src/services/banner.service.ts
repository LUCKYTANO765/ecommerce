import { prisma } from "../config/prisma";
import { AppError } from "../middlewares/errorHandler";

interface BannerInput {
  image: string;
  link?: string | null;
  title?: string | null;
  subtitle?: string | null;
  position?: number;
  active?: boolean;
}

/**
 * Obtener banners activos para el sitio público
 */
export async function getActiveBanners() {
  return prisma.banner.findMany({
    where: { active: true },
    orderBy: { position: "asc" },
  });
}

/**
 * Listar todos los banners (admin)
 */
export async function listBanners() {
  return prisma.banner.findMany({ orderBy: { position: "asc" } });
}

/**
 * Crear banner (admin)
 */
export async function createBanner(input: BannerInput) {
  return prisma.banner.create({
    data: {
      image: input.image,
      link: input.link ?? null,
      title: input.title ?? null,
      subtitle: input.subtitle ?? null,
      position: input.position ?? 0,
      active: input.active ?? true,
    },
  });
}

/**
 * Actualizar banner (admin)
 */
export async function updateBanner(id: string, input: Partial<BannerInput>) {
  const existing = await prisma.banner.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Banner no encontrado", 404);
  }

  return prisma.banner.update({
    where: { id },
    data: {
      image: input.image,
      link: input.link !== undefined ? input.link : undefined,
      title: input.title !== undefined ? input.title : undefined,
      subtitle: input.subtitle !== undefined ? input.subtitle : undefined,
      position: input.position,
      active: input.active,
    },
  });
}

/**
 * Eliminar banner (admin)
 */
export async function deleteBanner(id: string): Promise<void> {
  const existing = await prisma.banner.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Banner no encontrado", 404);
  }
  await prisma.banner.delete({ where: { id } });
}
