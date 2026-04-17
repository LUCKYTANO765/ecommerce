import { Request, Response, NextFunction } from "express";
import * as couponService from "../services/coupon.service";

export async function validate(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await couponService.validateCoupon(req.body.code, req.body.subtotal);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await couponService.listCoupons();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await couponService.createCoupon(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await couponService.updateCoupon(req.params.id, req.body);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await couponService.deleteCoupon(req.params.id);
    res.json({ success: true, message: "Cupón eliminado" });
  } catch (err) {
    next(err);
  }
}
