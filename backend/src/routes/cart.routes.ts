import { Router } from "express";
import * as ctrl from "../controllers/cart.controller";
import { extractUser } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { addToCartSchema, updateCartItemSchema, idParamSchema } from "../utils/validators";

const router = Router();

// extractUser permite usuarios logueados y sessionId para invitados
router.use(extractUser);

router.get("/", ctrl.getCart);
router.post("/add", validate({ body: addToCartSchema }), ctrl.addToCart);
router.put(
  "/update/:id",
  validate({ params: idParamSchema, body: updateCartItemSchema }),
  ctrl.updateCartItem
);
router.delete("/remove/:id", validate({ params: idParamSchema }), ctrl.removeFromCart);
router.delete("/clear", ctrl.clearCart);

export default router;
