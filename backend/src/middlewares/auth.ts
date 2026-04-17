import { Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";
import { AppError } from "./errorHandler";
import { AuthRequest, AuthUser } from "../types";
import { prisma } from "../config/prisma";

/**
 * Middleware que extrae el usuario del token JWT (si existe).
 * No bloquea la petición si no hay token.
 */
export async function extractUser(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) {
      next();
      return;
    }

    const payload = verifyToken(token, "access");
    if (!payload) {
      next();
      return;
    }

    // Verificar que el usuario aún existe en la base de datos
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, email: true, role: true, name: true },
    });

    if (user) {
      req.user = user as AuthUser;
    }

    next();
  } catch {
    // Si el token es inválido, simplemente no se asigna el usuario
    next();
  }
}

/**
 * Middleware que requiere autenticación.
 * Responde 401 si no hay token válido.
 */
export async function requireAuth(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) {
      throw new AppError("Token de autenticación requerido", 401);
    }

    const payload = verifyToken(token, "access");
    if (!payload) {
      throw new AppError("Token inválido o expirado", 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, email: true, role: true, name: true },
    });

    if (!user) {
      throw new AppError("Usuario no encontrado", 401);
    }

    req.user = user as AuthUser;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
    } else {
      next(new AppError("Token inválido o expirado", 401));
    }
  }
}

/**
 * Middleware que requiere rol de administrador.
 * Debe usarse después de requireAuth.
 */
export function requireAdmin(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    next(new AppError("Autenticación requerida", 401));
    return;
  }

  if (req.user.role !== "ADMIN") {
    next(new AppError("Se requieren permisos de administrador", 403));
    return;
  }

  next();
}

/**
 * Extrae el token del header Authorization o de las cookies
 */
function extractTokenFromRequest(req: AuthRequest): string | null {
  // Primero intentar con header Authorization: Bearer <token>
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7);
  }

  // Luego intentar con cookie
  const cookieToken = req.cookies?.accessToken;
  if (cookieToken) {
    return cookieToken as string;
  }

  return null;
}
