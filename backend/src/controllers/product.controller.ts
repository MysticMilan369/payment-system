import { Request, Response } from "express";
import { productService } from "../services/product.service";
import { asyncHandler } from "../utils/helpers";

export class ProductController {
  getAllProducts = asyncHandler(async (req: Request, res: Response) => {
    const activeOnly = req.query.active !== "false";

    const products = await productService.getAllProducts(activeOnly);

    res.json({
      success: true,
      data: products,
    });
  });

  getProductById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const product = await productService.getProductById(id);

    res.json({
      success: true,
      data: product,
    });
  });

  createProduct = asyncHandler(async (req: Request, res: Response) => {
    const product = await productService.createProduct(req.body);

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  });

  updateProduct = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const product = await productService.updateProduct(id, req.body);

    res.json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  });
}

export const productController = new ProductController();
