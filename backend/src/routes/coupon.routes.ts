import { Router } from "express";
import * as ctrl from "../controllers/coupon.controller";
import { requireAuth, requireAdmin } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import {
  validateCouponSchema,
  idParamSchema,
} from "../utils/validators";

const router = Router();

router.post("/validate", requireAuth, validate({ body: validateCouponSchema }), ctrl.validate);

export default router;
