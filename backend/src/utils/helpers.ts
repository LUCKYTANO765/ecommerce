import slugifyLib from "slugify";
import { PaginationParams } from "../types";

/**
 * Genera un slug URL-friendly a partir de un texto
 */
export function generateSlug(text: string): string {
  return slugifyLib(text, {
    lower: true,
    strict: true,
    locale: "es",
    trim: true,
  });
}

/**
 * Formatea un precio en formato argentino
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
}

/**
 * Calcula los parámetros de paginación a partir de query params
 */
export function paginationHelper(
  page?: string | number,
  limit?: string | number
): PaginationParams {
  const parsedPage = Math.max(1, parseInt(String(page || "1"), 10) || 1);
  const parsedLimit = Math.min(100, Math.max(1, parseInt(String(limit || "20"), 10) || 20));
  const skip = (parsedPage - 1) * parsedLimit;

  return {
    page: parsedPage,
    limit: parsedLimit,
    skip,
  };
}

/**
 * Construye la respuesta paginada estándar
 */
export function buildPaginatedResponse<T>(
  data: T[],
  total: number,
  pagination: PaginationParams
) {
  const totalPages = Math.ceil(total / pagination.limit);

  return {
    data,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages,
      hasNext: pagination.page < totalPages,
      hasPrev: pagination.page > 1,
    },
  };
}

/**
 * Genera un código de tracking aleatorio
 */
export function generateTrackingCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "TRK-";
  for (let i = 0; i < 10; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * Genera un SKU basado en nombre y un identificador
 */
export function generateSku(name: string, identifier?: string): string {
  const prefix = name
    .substring(0, 3)
    .toUpperCase()
    .replace(/[^A-Z]/g, "X");
  const suffix = identifier || Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${suffix}`;
}

/**
 * Convierte centavos a unidad monetaria
 */
export function centsToCurrency(cents: number): number {
  return cents / 100;
}

/**
 * Convierte unidad monetaria a centavos (para Stripe)
 */
export function currencyToCents(amount: number): number {
  return Math.round(amount * 100);
}

/**
 * Limpia y normaliza un string de búsqueda
 */
export function sanitizeSearchQuery(query: string): string {
  return query
    .trim()
    .replace(/[^\w\sáéíóúñü-]/gi, "")
    .substring(0, 100);
}
