import { Response, NextFunction } from "express";
import * as cartService from "../services/cart.service";
import { AuthRequest } from "../types";

function getSessionId(req: AuthRequest): string | undefined {
  return (req.headers["x-session-id"] as string) || undefined;
}

export async function getCart(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.getCart(req.user?.id, getSessionId(req));
    res.json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
}

export async function addToCart(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { productId, variantId, quantity } = req.body;
    const cart = await cartService.addToCart(
      req.user?.id,
      getSessionId(req),
      productId,
      variantId,
      quantity || 1
    );
    res.json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
}

export async function updateCartItem(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.updateCartItem(
      req.user?.id,
      getSessionId(req),
      req.params.id,
      req.body.quantity
    );
    res.json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
}

export async function removeFromCart(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.removeFromCart(
      req.user?.id,
      getSessionId(req),
      req.params.id
    );
    res.json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
}

export async function clearCart(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.clearCart(req.user?.id, getSessionId(req));
    res.json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
}
