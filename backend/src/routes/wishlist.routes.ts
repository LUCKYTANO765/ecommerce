import { Router } from "express";
import * as ctrl from "../controllers/wishlist.controller";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { addToWishlistSchema, idParamSchema } from "../utils/validators";

const router = Router();

router.use(requireAuth);

router.get("/", ctrl.list);
router.post("/", validate({ body: addToWishlistSchema }), ctrl.add);
router.delete("/:productId", ctrl.remove);

export default router;
