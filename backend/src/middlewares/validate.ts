import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";

/**
 * Middleware de validación con Zod.
 * Valida body, query y/o params según los schemas proporcionados.
 */
export function validate(schemas: {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query) as typeof req.query;
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          success: false,
          error: "Error de validación",
          details: error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        });
        return;
      }
      next(error);
    }
  };
}

/**
 * Shorthand: valida solo el body
 */
export function validateBody(schema: ZodSchema) {
  return validate({ body: schema });
}

/**
 * Shorthand: valida solo los query params
 */
export function validateQuery(schema: ZodSchema) {
  return validate({ query: schema });
}

/**
 * Shorthand: valida solo los path params
 */
export function validateParams(schema: ZodSchema) {
  return validate({ params: schema });
}
