import { Response, NextFunction, Request } from "express";
import * as reviewService from "../services/review.service";
import { AuthRequest } from "../types";
import { uploadMultipleToCloudinary } from "../middlewares/upload";

export async function getByProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await reviewService.getProductReviews(
      req.params.id,
      req.query.page as string | undefined,
      req.query.limit as string | undefined
    );
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

export async function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Autenticación requerida" });
      return;
    }

    let images: string[] = req.body.images || [];
    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      const uploaded = await uploadMultipleToCloudinary(req.files as Express.Multer.File[], "reviews");
      images = [...images, ...uploaded.map((u) => u.url)];
    }

    const review = await reviewService.createReview({
      productId: req.params.id,
      userId: req.user.id,
      rating: Number(req.body.rating),
      comment: req.body.comment,
      images,
    });
    res.status(201).json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Autenticación requerida" });
      return;
    }
    await reviewService.deleteReview(
      req.params.id,
      req.user.id,
      req.user.role === "ADMIN"
    );
    res.json({ success: true, message: "Reseña eliminada" });
  } catch (err) {
    next(err);
  }
}

export async function listMine(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Autenticación requerida" });
      return;
    }
    const reviews = await reviewService.getUserReviews(req.user.id);
    res.json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
}
