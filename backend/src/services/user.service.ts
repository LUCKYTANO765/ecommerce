import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma";
import { AppError } from "../middlewares/errorHandler";

/**
 * Obtener el perfil del usuario
 */
export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      avatar: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: { orders: true, reviews: true, wishlist: true },
      },
    },
  });

  if (!user) {
    throw new AppError("Usuario no encontrado", 404);
  }

  return user;
}

/**
 * Actualizar el perfil del usuario
 */
export async function updateProfile(
  userId: string,
  input: { name?: string; phone?: string; avatar?: string }
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError("Usuario no encontrado", 404);
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      name: input.name,
      phone: input.phone,
      avatar: input.avatar,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      avatar: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return updated;
}

/**
 * Cambiar contraseña
 */
export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError("Usuario no encontrado", 404);
  }

  const isValid = await bcrypt.compare(currentPassword, user.password);
  if (!isValid) {
    throw new AppError("La contraseña actual es incorrecta", 400);
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });
}

// ==================== DIRECCIONES ====================

/**
 * Obtener las direcciones del usuario
 */
export async function getAddresses(userId: string) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { id: "asc" }],
  });
}

/**
 * Crear una dirección
 */
export async function createAddress(
  userId: string,
  input: {
    name: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    phone?: string;
    isDefault?: boolean;
  }
) {
  // Si es default, quitar default de las demás
  if (input.isDefault) {
    await prisma.address.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });
  }

  // Si es la primera dirección, hacerla default
  const addressCount = await prisma.address.count({ where: { userId } });
  const isDefault = addressCount === 0 ? true : input.isDefault || false;

  const address = await prisma.address.create({
    data: {
      userId,
      name: input.name,
      street: input.street,
      city: input.city,
      state: input.state,
      zip: input.zip,
      country: input.country,
      phone: input.phone,
      isDefault,
    },
  });

  return address;
}

/**
 * Actualizar una dirección
 */
export async function updateAddress(
  userId: string,
  addressId: string,
  input: Partial<{
    name: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    phone: string;
    isDefault: boolean;
  }>
) {
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });

  if (!address) {
    throw new AppError("Dirección no encontrada", 404);
  }

  // Si se marca como default, quitar default de las demás
  if (input.isDefault) {
    await prisma.address.updateMany({
      where: { userId, isDefault: true, id: { not: addressId } },
      data: { isDefault: false },
    });
  }

  const updated = await prisma.address.update({
    where: { id: addressId },
    data: input,
  });

  return updated;
}

/**
 * Eliminar una dirección
 */
export async function deleteAddress(userId: string, addressId: string): Promise<void> {
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });

  if (!address) {
    throw new AppError("Dirección no encontrada", 404);
  }

  // Verificar que no haya órdenes asociadas
  const ordersCount = await prisma.order.count({ where: { addressId } });
  if (ordersCount > 0) {
    throw new AppError("No se puede eliminar una dirección con órdenes asociadas", 400);
  }

  await prisma.address.delete({ where: { id: addressId } });

  // Si era la default, poner otra como default
  if (address.isDefault) {
    const firstAddress = await prisma.address.findFirst({
      where: { userId },
      orderBy: { id: "asc" },
    });
    if (firstAddress) {
      await prisma.address.update({
        where: { id: firstAddress.id },
        data: { isDefault: true },
      });
    }
  }
}
