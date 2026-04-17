import { Response, NextFunction } from "express";
import { OrderStatus } from "@prisma/client";
import * as orderService from "../services/order.service";
import { AuthRequest } from "../types";

export async function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Autenticación requerida" });
      return;
    }
    const order = await orderService.createOrder({
      userId: req.user.id,
      addressId: req.body.addressId,
      paymentMethod: req.body.paymentMethod,
      couponCode: req.body.couponCode,
      notes: req.body.notes,
    });
    res.status(201).json({ success: true, data: order });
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
    const result = await orderService.getUserOrders(
      req.user.id,
      req.query.page as string | undefined,
      req.query.limit as string | undefined
    );
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

export async function getById(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.role === "ADMIN" ? undefined : req.user?.id;
    const order = await orderService.getOrderById(req.params.id, userId);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

export async function listAll(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await orderService.getAllOrders(
      req.query.page as string | undefined,
      req.query.limit as string | undefined,
      req.query.status as string | undefined
    );
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

export async function updateStatus(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const order = await orderService.updateOrderStatus(
      req.params.id,
      req.body.status as OrderStatus,
      req.body.trackingCode
    );
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}
