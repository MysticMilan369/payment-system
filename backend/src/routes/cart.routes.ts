import { Router } from "express";
import { cartController } from "../controllers/cart.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

// All cart routes require authentication
router.use(authenticate);

// Define cart routes (example, adjust as needed)
router.get("/", cartController.getCart);
router.post("/add", cartController.addToCart);
router.post("/remove", cartController.removeFromCart);
router.post("/clear", cartController.clearCart);

export default router;
