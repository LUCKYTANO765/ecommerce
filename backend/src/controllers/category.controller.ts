import { Request, Response, NextFunction } from "express";
import * as categoryService from "../services/category.service";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const flat = req.query.flat === "true";
    const data = flat
      ? await categoryService.getAllCategoriesFlat()
      : await categoryService.getCategories();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await categoryService.getCategoryById(req.params.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await categoryService.getCategoryBySlug(req.params.slug);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await categoryService.createCategory(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await categoryService.updateCategory(req.params.id, req.body);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await categoryService.deleteCategory(req.params.id);
    res.json({ success: true, message: "Categoría eliminada" });
  } catch (err) {
    next(err);
  }
}
