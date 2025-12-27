import { Product } from "../models/Product.model";
import { AppError } from "../utils/helpers";

export class ProductService {
  async getAllProducts(activeOnly: boolean = true) {
    const query = activeOnly ? { active: true } : {};
    return await Product.find(query).sort({ createdAt: -1 });
  }

  async getProductById(productId: string) {
    const product = await Product.findById(productId);

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    return product;
  }

  async createProduct(data: any) {
    return await Product.create(data);
  }

  async updateProduct(productId: string, data: any) {
    const product = await Product.findByIdAndUpdate(productId, data, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    return product;
  }

  async checkStock(productId: string, quantity: number): Promise<boolean> {
    const product = await this.getProductById(productId);

    // Services and subscriptions have unlimited stock
    if (product.type === "service" || product.type === "subscription") {
      return true;
    }

    // Check physical product stock
    if (product.stock === null || product.stock === undefined) {
      return true; // No stock tracking
    }

    return product.stock >= quantity;
  }

  async reduceStock(productId: string, quantity: number) {
    const product = await Product.findById(productId);

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    if (product.stock !== null && product.stock !== undefined) {
      if (product.stock < quantity) {
        throw new AppError("Insufficient stock", 400);
      }

      product.stock -= quantity;
      await product.save();
    }
  }
}

export const productService = new ProductService();
