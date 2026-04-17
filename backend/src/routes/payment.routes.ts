import { Router, raw } from "express";
import * as ctrl from "../controllers/payment.controller";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import {
  createPaymentIntentSchema,
  createMPPreferenceSchema,
  generateQRSchema,
  idParamSchema,
} from "../utils/validators";

const router = Router();

router.post(
  "/stripe/create-intent",
  requireAuth,
  validate({ body: createPaymentIntentSchema }),
  ctrl.createStripeIntent
);

// Webhook debe usar raw body parser
router.post("/stripe/webhook", raw({ type: "application/json" }), ctrl.stripeWebhook);

router.post(
  "/mercadopago/create-preference",
  requireAuth,
  validate({ body: createMPPreferenceSchema }),
  ctrl.createMPPreference
);

router.post(
  "/qr/generate",
  requireAuth,
  validate({ body: generateQRSchema }),
  ctrl.generateQR
);

router.get(
  "/status/:orderId",
  requireAuth,
  ctrl.checkStatus
);

export default router;
