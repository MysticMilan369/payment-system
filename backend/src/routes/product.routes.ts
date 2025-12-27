import { Router } from "express";
import { productController } from "../controllers/product.controller";

const router = Router();

router.get("/", productController.getAllProducts);
router.get("/:id", productController.getProductById);
router.post("/", productController.createProduct); // Admin only in production

// Add DELETE /products/:id for product deletion (if needed by frontend)
router.put("/:id", productController.updateProduct); // Admin only in production

export default router;
