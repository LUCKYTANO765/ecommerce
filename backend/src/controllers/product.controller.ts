import { Request, Response, NextFunction } from "express";
import * as productService from "../services/product.service";
import { uploadMultipleToCloudinary } from "../middlewares/upload";
import { ProductFilters } from "../types";

function parseFilters(query: Record<string, unknown>): ProductFilters {
  const f: ProductFilters = {};
  if (query.categoryId) f.categoryId = String(query.categoryId);
  if (query.categorySlug) f.categorySlug = String(query.categorySlug);
  if (query.minPrice) f.minPrice = Number(query.minPrice);
  if (query.maxPrice) f.maxPrice = Number(query.maxPrice);
  if (query.brand) f.brand = String(query.brand);
  if (query.status) f.status = String(query.status);
  if (query.featured) f.featured = query.featured === "true";
  if (query.search) f.search = String(query.search);
  if (query.tags) f.tags = String(query.tags).split(",").filter(Boolean);
  if (query.sortBy) f.sortBy = query.sortBy as ProductFilters["sortBy"];
  if (query.sortOrder) f.sortOrder = query.sortOrder as "asc" | "desc";
  return f;
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const filters = parseFilters(req.query);
    const result = await productService.getProducts(
      filters,
      req.query.page as string | undefined,
      req.query.limit as string | undefined
    );
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

export async function getBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await productService.getProductBySlug(req.params.slug);
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await productService.getProductById(req.params.id);
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    let images: string[] = req.body.images || [];
    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      const uploaded = await uploadMultipleToCloudinary(req.files as Express.Multer.File[], "products");
      images = [...images, ...uploaded.map((u) => u.url)];
    }
    const product = await productService.createProduct({ ...req.body, images });
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    let images: string[] | undefined = req.body.images;
    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      const uploaded = await uploadMultipleToCloudinary(req.files as Express.Multer.File[], "products");
      images = [...(images || []), ...uploaded.map((u) => u.url)];
    }
    const product = await productService.updateProduct(req.params.id, { ...req.body, images });
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await productService.deleteProduct(req.params.id);
    res.json({ success: true, message: "Producto eliminado" });
  } catch (err) {
    next(err);
  }
}

export async function featured(req: Request, res: Response, next: NextFunction) {
  try {
    const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 12;
    const products = await productService.getFeaturedProducts(limit);
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
}

export async function related(req: Request, res: Response, next: NextFunction) {
  try {
    const products = await productService.getRelatedProducts(req.params.id, 8);
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
}

export async function createVariant(req: Request, res: Response, next: NextFunction) {
  try {
    const variant = await productService.createVariant(req.params.id, req.body);
    res.status(201).json({ success: true, data: variant });
  } catch (err) {
    next(err);
  }
}

export async function updateVariant(req: Request, res: Response, next: NextFunction) {
  try {
    const variant = await productService.updateVariant(req.params.variantId, req.body);
    res.json({ success: true, data: variant });
  } catch (err) {
    next(err);
  }
}

export async function deleteVariant(req: Request, res: Response, next: NextFunction) {
  try {
    await productService.deleteVariant(req.params.variantId);
    res.json({ success: true, message: "Variante eliminada" });
  } catch (err) {
    next(err);
  }
}
