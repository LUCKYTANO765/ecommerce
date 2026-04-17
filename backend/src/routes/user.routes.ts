import { Router } from "express";
import * as ctrl from "../controllers/user.controller";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { uploadSingle } from "../middlewares/upload";
import {
  updateProfileSchema,
  changePasswordSchema,
  addressSchema,
  idParamSchema,
} from "../utils/validators";

const router = Router();

router.use(requireAuth);

router.get("/profile", ctrl.getProfile);
router.put(
  "/profile",
  uploadSingle,
  ctrl.updateProfile
);
router.post("/change-password", validate({ body: changePasswordSchema }), ctrl.changePassword);

router.get("/addresses", ctrl.getAddresses);
router.post("/addresses", validate({ body: addressSchema }), ctrl.createAddress);
router.put(
  "/addresses/:id",
  validate({ params: idParamSchema, body: addressSchema.partial() }),
  ctrl.updateAddress
);
router.delete("/addresses/:id", validate({ params: idParamSchema }), ctrl.deleteAddress);

export default router;
