import { Router } from "express";
import * as ctrl from "../controllers/category.controller";
import { requireAuth, requireAdmin } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import {
  createCategorySchema,
  updateCategorySchema,
  idParamSchema,
  slugParamSchema,
} from "../utils/validators";

const router = Router();

router.get("/", ctrl.list);
router.get("/slug/:slug", validate({ params: slugParamSchema }), ctrl.getBySlug);
router.get("/:id", validate({ params: idParamSchema }), ctrl.getById);

router.post(
  "/",
  requireAuth,
  requireAdmin,
  validate({ body: createCategorySchema }),
  ctrl.create
);
router.put(
  "/:id",
  requireAuth,
  requireAdmin,
  validate({ params: idParamSchema, body: updateCategorySchema }),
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
