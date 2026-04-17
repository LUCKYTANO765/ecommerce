import { Request, Response, NextFunction } from "express";
import { config } from "../config";

/**
 * Clase de error personalizada para la aplicación
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Errores comunes reutilizables
 */
export const Errors = {
  notFound: (resource: string = "Recurso") => new AppError(`${resource} no encontrado`, 404),
  unauthorized: (message: string = "No autorizado") => new AppError(message, 401),
  forbidden: (message: string = "Acceso denegado") => new AppError(message, 403),
  badRequest: (message: string = "Solicitud inválida") => new AppError(message, 400),
  conflict: (message: string = "Conflicto") => new AppError(message, 409),
  tooMany: (message: string = "Demasiadas solicitudes") => new AppError(message, 429),
  internal: (message: string = "Error interno del servidor") => new AppError(message, 500, false),
};

/**
 * Middleware global de manejo de errores
 */
export function errorHandler(
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log del error
  if (err instanceof AppError) {
    if (!err.isOperational) {
      console.error("ERROR NO OPERACIONAL:", err);
    }
  } else {
    console.error("ERROR NO CONTROLADO:", err);
  }

  // Errores de Prisma
  if (err.constructor.name === "PrismaClientKnownRequestError") {
    const prismaErr = err as { code: string; meta?: { target?: string[] } };
    if (prismaErr.code === "P2002") {
      const target = prismaErr.meta?.target?.join(", ") || "campo";
      res.status(409).json({
        success: false,
        error: `Ya existe un registro con ese ${target}`,
      });
      return;
    }
    if (prismaErr.code === "P2025") {
      res.status(404).json({
        success: false,
        error: "Registro no encontrado",
      });
      return;
    }
  }

  // Errores de validación de Zod
  if (err.name === "ZodError") {
    const zodErr = err as { issues: Array<{ path: (string | number)[]; message: string }> };
    res.status(400).json({
      success: false,
      error: "Error de validación",
      details: zodErr.issues.map((i) => ({
        field: i.path.join("."),
        message: i.message,
      })),
    });
    return;
  }

  // Errores JWT
  if (err.name === "JsonWebTokenError") {
    res.status(401).json({
      success: false,
      error: "Token inválido",
    });
    return;
  }
  if (err.name === "TokenExpiredError") {
    res.status(401).json({
      success: false,
      error: "Token expirado",
    });
    return;
  }

  // Errores de Multer
  if (err.name === "MulterError") {
    const multerErr = err as { code: string };
    const messages: Record<string, string> = {
      LIMIT_FILE_SIZE: "El archivo es demasiado grande (máximo 5MB)",
      LIMIT_FILE_COUNT: "Demasiados archivos",
      LIMIT_UNEXPECTED_FILE: "Campo de archivo inesperado",
    };
    res.status(400).json({
      success: false,
      error: messages[multerErr.code] || "Error al subir archivo",
    });
    return;
  }

  // AppError conocido
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message,
      ...(config.isProduction ? {} : { stack: err.stack }),
    });
    return;
  }

  // Error genérico no controlado
  res.status(500).json({
    success: false,
    error: config.isProduction ? "Error interno del servidor" : err.message,
    ...(config.isProduction ? {} : { stack: err.stack }),
  });
}

/**
 * Middleware para rutas no encontradas
 */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(`Ruta no encontrada: ${req.method} ${req.originalUrl}`, 404));
}
