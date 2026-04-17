import { Request, Response, NextFunction } from "express";
import * as paymentService from "../services/payment.service";
import { AuthRequest } from "../types";

export async function createStripeIntent(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Autenticación requerida" });
      return;
    }
    const data = await paymentService.createStripePaymentIntent(req.body.orderId, req.user.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function stripeWebhook(req: Request, res: Response, next: NextFunction) {
  try {
    const signature = req.headers["stripe-signature"] as string;
    const result = await paymentService.handleStripeWebhook(req.body as Buffer, signature);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function createMPPreference(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Autenticación requerida" });
      return;
    }
    const data = await paymentService.createMercadoPagoPreference(req.body.orderId, req.user.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function generateQR(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Autenticación requerida" });
      return;
    }
    const data = await paymentService.generateQRPayment(
      {
        amount: req.body.amount,
        description: req.body.description,
        orderId: req.body.orderId,
        productId: req.body.productId,
      },
      req.user.id
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function checkStatus(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Autenticación requerida" });
      return;
    }
    const data = await paymentService.checkPaymentStatus(req.params.orderId, req.user.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}
