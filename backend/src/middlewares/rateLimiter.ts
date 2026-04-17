import rateLimit from "express-rate-limit";
import { config } from "../config";

/**
 * Rate limiter general para toda la API
 */
export const globalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Demasiadas solicitudes. Intente de nuevo más tarde.",
  },
});

/**
 * Rate limiter estricto para rutas de autenticación
 * Máximo 10 intentos por ventana de 15 minutos
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Demasiados intentos de autenticación. Intente de nuevo en 15 minutos.",
  },
  skipSuccessfulRequests: false,
});

/**
 * Rate limiter para creación de recursos (registros, ordenes, etc.)
 * Máximo 30 por ventana de 15 minutos
 */
export const createLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Demasiadas solicitudes de creación. Intente de nuevo más tarde.",
  },
});

/**
 * Rate limiter para subida de archivos
 * Máximo 20 por ventana de 15 minutos
 */
export const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Demasiadas subidas de archivos. Intente de nuevo más tarde.",
  },
});
