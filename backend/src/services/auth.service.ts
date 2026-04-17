import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma";
import { AppError } from "../middlewares/errorHandler";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  generatePasswordResetToken,
} from "../utils/jwt";
import { sendWelcomeEmail, sendPasswordReset } from "../utils/email";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

/**
 * Registra un nuevo usuario
 */
export async function register(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError("Ya existe una cuenta con ese email", 409);
  }

  const hashedPassword = await bcrypt.hash(input.password, 12);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      password: hashedPassword,
      phone: input.phone,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      avatar: true,
      createdAt: true,
    },
  });

  const tokenPayload = { id: user.id, email: user.email, role: user.role, name: user.name };
  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  // Enviar email de bienvenida (no bloquea la respuesta)
  sendWelcomeEmail(user.name, user.email).catch((err) =>
    console.error("Error enviando email de bienvenida:", err)
  );

  return { user, tokens: { accessToken, refreshToken } };
}

/**
 * Inicia sesión
 */
export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) {
    throw new AppError("Credenciales inválidas", 401);
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.password);
  if (!isPasswordValid) {
    throw new AppError("Credenciales inválidas", 401);
  }

  const tokenPayload = { id: user.id, email: user.email, role: user.role, name: user.name };
  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  const { password: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    tokens: { accessToken, refreshToken },
  };
}

/**
 * Refresca los tokens usando un refresh token válido
 */
export async function refreshTokens(token: string): Promise<AuthTokens> {
  const payload = verifyToken(token, "refresh");
  if (!payload) {
    throw new AppError("Refresh token inválido o expirado", 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.id },
    select: { id: true, email: true, role: true, name: true },
  });

  if (!user) {
    throw new AppError("Usuario no encontrado", 401);
  }

  const tokenPayload = { id: user.id, email: user.email, role: user.role, name: user.name };
  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  return { accessToken, refreshToken };
}

/**
 * Solicitar restablecimiento de contraseña
 */
export async function forgotPassword(email: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { email } });

  // No revelar si el email existe o no (seguridad)
  if (!user) {
    return;
  }

  const resetToken = generatePasswordResetToken(user.id, user.email);

  await sendPasswordReset(user.email, user.name, resetToken);
}

/**
 * Restablecer la contraseña con token
 */
export async function resetPassword(token: string, newPassword: string): Promise<void> {
  const payload = verifyToken(token, "access");
  if (!payload) {
    throw new AppError("Token inválido o expirado", 400);
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  await prisma.user.update({
    where: { id: payload.id },
    data: { password: hashedPassword },
  });
}
