import { Router } from "express";
import * as ctrl from "../controllers/order.controller";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { createOrderSchema, idParamSchema } from "../utils/validators";

const router = Router();

router.use(requireAuth);

router.post("/", validate({ body: createOrderSchema }), ctrl.create);
router.get("/", ctrl.listMine);
router.get("/:id", validate({ params: idParamSchema }), ctrl.getById);

export default router;
