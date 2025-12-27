import { Router } from "express";
import { paymentController } from "../controllers/payment.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { checkIdempotency } from "../middlewares/idempotency.middleware";

const router = Router();

// Initiate payment (requires auth and idempotency check)
router.post(
  "/initiate",
  authenticate,
  checkIdempotency,
  paymentController.initiatePayment
);

// Gateway callbacks (no auth required - called by payment gateways)
router.get("/esewa/success", paymentController.esewaSuccess);
router.post("/esewa/success", paymentController.esewaSuccess);
router.get("/esewa/failure", paymentController.esewaFailure);
router.post("/esewa/failure", paymentController.esewaFailure);
router.get("/khalti/callback", paymentController.khaltiCallback);

// Payment queries (require auth)
router.get("/:paymentId", authenticate, paymentController.getPaymentById);
router.get(
  "/order/:orderId",
  authenticate,
  paymentController.getPaymentsByOrder
);
router.get("/user/all", authenticate, paymentController.getUserPayments);
router.get("/:paymentId/verify", authenticate, paymentController.verifyPayment);

export default router;
