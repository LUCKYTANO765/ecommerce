import { Router } from "express";
import * as ctrl from "../controllers/banner.controller";
import { requireAuth, requireAdmin } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { uploadSingle } from "../middlewares/upload";
import {
  createBannerSchema,
  updateBannerSchema,
  idParamSchema,
} from "../utils/validators";

const router = Router();

router.get("/", ctrl.listActive);

// Admin
router.get("/admin", requireAuth, requireAdmin, ctrl.list);
router.post("/", requireAuth, requireAdmin, uploadSingle, ctrl.create);
router.put(
  "/:id",
  requireAuth,
  requireAdmin,
  uploadSingle,
  validate({ params: idParamSchema }),
  ctrl.update
);
router.delete(
  "/:id",
  requireAuth,
  requireAdmin,
  validate({ params: idParamSchema }),
  ctrl.remove
);

export default router;
