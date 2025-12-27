import { Cart } from "../models/Cart.model";
import { Product } from "../models/Product.model";
import { AppError } from "../utils/helpers";

export class CartService {
  async getCart(userId: string) {
    const cartItems = await Cart.find({ userId });

    // Populate with product details
    const itemsWithProducts = await Promise.all(
      cartItems.map(async (item) => {
        const product = await Product.findById(item.productId);
        return {
          _id: item._id,
          productId: item.productId,
          quantity: item.quantity,
          product: product
            ? {
                _id: product._id,
                name: product.name,
                price: product.price,
                imageUrl: product.imageUrl,
                stock: product.stock,
              }
            : null,
        };
      })
    );

    return itemsWithProducts.filter((item) => item.product !== null);
  }

  async addToCart(userId: string, productId: string, quantity: number = 1) {
    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      throw new AppError("Product not found", 404);
    }

    if (!product.active) {
      throw new AppError("Product is not available", 400);
    }

    // Check if item already in cart
    const existingItem = await Cart.findOne({ userId, productId });

    if (existingItem) {
      existingItem.quantity += quantity;
      await existingItem.save();
      return existingItem;
    }

    // Add new item
    return await Cart.create({ userId, productId, quantity });
  }

  async updateCartItem(userId: string, productId: string, quantity: number) {
    if (quantity <= 0) {
      return await this.removeFromCart(userId, productId);
    }

    const item = await Cart.findOneAndUpdate(
      { userId, productId },
      { quantity },
      { new: true }
    );

    if (!item) {
      throw new AppError("Cart item not found", 404);
    }

    return item;
  }

  async removeFromCart(userId: string, productId: string) {
    const result = await Cart.deleteOne({ userId, productId });

    if (result.deletedCount === 0) {
      throw new AppError("Cart item not found", 404);
    }

    return { success: true };
  }

  async clearCart(userId: string) {
    await Cart.deleteMany({ userId });
    return { success: true };
  }
}

export const cartService = new CartService();
