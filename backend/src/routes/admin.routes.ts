import { Router } from "express";
import * as adminCtrl from "../controllers/admin.controller";
import * as orderCtrl from "../controllers/order.controller";
import * as couponCtrl from "../controllers/coupon.controller";
import * as reviewCtrl from "../controllers/review.controller";
import { requireAuth, requireAdmin } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import {
  createCouponSchema,
  updateCouponSchema,
  updateOrderStatusSchema,
  adminUpdateUserSchema,
  idParamSchema,
  dateRangeSchema,
} from "../utils/validators";

const router = Router();

router.use(requireAuth);
router.use(requireAdmin);

// Dashboard
router.get("/dashboard", adminCtrl.dashboard);
router.get("/reports/sales", validate({ query: dateRangeSchema }), adminCtrl.salesReport);

// Users
router.get("/users", adminCtrl.listUsers);
router.put(
  "/users/:id",
  validate({ params: idParamSchema, body: adminUpdateUserSchema }),
  adminCtrl.updateUser
);

// Orders
router.get("/orders", orderCtrl.listAll);
router.put(
  "/orders/:id/status",
  validate({ params: idParamSchema, body: updateOrderStatusSchema }),
  orderCtrl.updateStatus
);

// Coupons
router.get("/coupons", couponCtrl.list);
router.post("/coupons", validate({ body: createCouponSchema }), couponCtrl.create);
router.put(
  "/coupons/:id",
  validate({ params: idParamSchema, body: updateCouponSchema }),
  couponCtrl.update
);
router.delete("/coupons/:id", validate({ params: idParamSchema }), couponCtrl.remove);

// Reviews admin
router.delete("/reviews/:id", validate({ params: idParamSchema }), reviewCtrl.remove);

export default router;
