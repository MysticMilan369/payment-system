import { Router } from "express";
import { orderController } from "../controllers/order.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

// All order routes require authentication
router.use(authenticate);

router.post("/", orderController.createOrder);
router.get("/", orderController.getUserOrders);
router.get("/:orderId", orderController.getOrderById);

export default router;
