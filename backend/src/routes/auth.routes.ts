import { Router } from "express";
import * as ctrl from "../controllers/auth.controller";
import { validate } from "../middlewares/validate";
import { requireAuth } from "../middlewares/auth";
import { authLimiter } from "../middlewares/rateLimiter";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  refreshTokenSchema,
} from "../utils/validators";

const router = Router();

router.post("/register", authLimiter, validate({ body: registerSchema }), ctrl.register);
router.post("/login", authLimiter, validate({ body: loginSchema }), ctrl.login);
router.post("/logout", ctrl.logout);
router.post("/refresh-token", validate({ body: refreshTokenSchema }), ctrl.refreshToken);
router.post("/forgot-password", authLimiter, validate({ body: forgotPasswordSchema }), ctrl.forgotPassword);
router.post("/reset-password", authLimiter, validate({ body: resetPasswordSchema }), ctrl.resetPassword);
router.get("/me", requireAuth, ctrl.me);

export default router;
