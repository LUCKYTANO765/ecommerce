import { Router } from "express";
import authRoutes from "./auth.routes";
import productRoutes from "./product.routes";
import categoryRoutes from "./category.routes";
import cartRoutes from "./cart.routes";
import orderRoutes from "./order.routes";
import userRoutes from "./user.routes";
import reviewRoutes from "./review.routes";
import couponRoutes from "./coupon.routes";
import paymentRoutes from "./payment.routes";
import adminRoutes from "./admin.routes";
import wishlistRoutes from "./wishlist.routes";
import bannerRoutes from "./banner.routes";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ success: true, status: "ok", timestamp: new Date().toISOString() });
});

router.use("/auth", authRoutes);
router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/cart", cartRoutes);
router.use("/orders", orderRoutes);
router.use("/users", userRoutes);
router.use("/reviews", reviewRoutes);
router.use("/coupons", couponRoutes);
router.use("/payments", paymentRoutes);
router.use("/admin", adminRoutes);
router.use("/wishlist", wishlistRoutes);
router.use("/banners", bannerRoutes);

export default router;
