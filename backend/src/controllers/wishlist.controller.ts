import { Response, NextFunction } from "express";
import * as wishlistService from "../services/wishlist.service";
import { AuthRequest } from "../types";

export async function list(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Autenticación requerida" });
      return;
    }
    const data = await wishlistService.getWishlist(req.user.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function add(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Autenticación requerida" });
      return;
    }
    const data = await wishlistService.addToWishlist(req.user.id, req.body.productId);
    res.status(201).json({ success: true, data });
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
    await wishlistService.removeFromWishlist(req.user.id, req.params.productId);
    res.json({ success: true, message: "Eliminado de wishlist" });
  } catch (err) {
    next(err);
  }
}
