import { Router } from "express";
import * as ctrl from "../controllers/review.controller";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { idParamSchema } from "../utils/validators";

const router = Router();

router.get("/mine", requireAuth, ctrl.listMine);
router.delete("/:id", requireAuth, validate({ params: idParamSchema }), ctrl.remove);

export default router;
