import { Router } from "express";
import * as ctrl from "../controllers/product.controller";
import * as reviewCtrl from "../controllers/review.controller";
import { requireAuth, requireAdmin } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { uploadMultiple } from "../middlewares/upload";
import {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
  idParamSchema,
  slugParamSchema,
  createVariantSchema,
  updateVariantSchema,
  createReviewSchema,
} from "../utils/validators";

const router = Router();

// Rutas publicas
router.get("/", validate({ query: productQuerySchema }), ctrl.list);
router.get("/featured", ctrl.featured);
router.get("/slug/:slug", validate({ params: slugParamSchema }), ctrl.getBySlug);
router.get("/:id", validate({ params: idParamSchema }), ctrl.getById);
router.get("/:id/related", validate({ params: idParamSchema }), ctrl.related);

// Reseñas anidadas en productos
router.get("/:id/reviews", validate({ params: idParamSchema }), reviewCtrl.getByProduct);
router.post(
  "/:id/reviews",
  requireAuth,
  uploadMultiple,
  validate({ params: idParamSchema }),
  reviewCtrl.create
);

// Rutas admin
router.post(
  "/",
  requireAuth,
  requireAdmin,
  uploadMultiple,
  ctrl.create
);
router.put(
  "/:id",
  requireAuth,
  requireAdmin,
  uploadMultiple,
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

// Variantes de producto (admin)
router.post(
  "/:id/variants",
  requireAuth,
  requireAdmin,
  validate({ params: idParamSchema, body: createVariantSchema }),
  ctrl.createVariant
);
router.put(
  "/:id/variants/:variantId",
  requireAuth,
  requireAdmin,
  validate({ body: updateVariantSchema }),
  ctrl.updateVariant
);
router.delete(
  "/:id/variants/:variantId",
  requireAuth,
  requireAdmin,
  ctrl.deleteVariant
);

export default router;
