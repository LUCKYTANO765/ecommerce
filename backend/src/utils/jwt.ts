import jwt from "jsonwebtoken";
import { config } from "../config";
import { TokenPayload } from "../types";

/**
 * Genera un access token JWT (corta duración)
 */
export function generateAccessToken(payload: Omit<TokenPayload, "type">): string {
  return jwt.sign(
    { ...payload, type: "access" },
    config.jwt.accessSecret,
    { expiresIn: config.jwt.accessExpiresIn as string }
  );
}

/**
 * Genera un refresh token JWT (larga duración)
 */
export function generateRefreshToken(payload: Omit<TokenPayload, "type">): string {
  return jwt.sign(
    { ...payload, type: "refresh" },
    config.jwt.refreshSecret,
    { expiresIn: config.jwt.refreshExpiresIn as string }
  );
}

/**
 * Verifica y decodifica un token JWT
 */
export function verifyToken(
  token: string,
  type: "access" | "refresh"
): TokenPayload | null {
  try {
    const secret = type === "access" ? config.jwt.accessSecret : config.jwt.refreshSecret;
    const decoded = jwt.verify(token, secret) as TokenPayload;

    if (decoded.type !== type) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}

/**
 * Genera un token temporal para reset de contraseña (1 hora)
 */
export function generatePasswordResetToken(userId: string, email: string): string {
  return jwt.sign(
    { id: userId, email, type: "password-reset" },
    config.jwt.accessSecret,
    { expiresIn: "1h" }
  );
}

/**
 * Verifica un token de reset de contraseña
 */
export function verifyPasswordResetToken(token: string): { id: string; email: string } | null {
  try {
    const decoded = jwt.verify(token, config.jwt.accessSecret) as {
      id: string;
      email: string;
      type: string;
    };
    if (decoded.type !== "password-reset") {
      return null;
    }
    return { id: decoded.id, email: decoded.email };
  } catch {
    return null;
  }
}
