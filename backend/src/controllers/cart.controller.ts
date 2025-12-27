import { Request, Response } from "express";
import { cartService } from "../services/cart.service";
import { asyncHandler } from "../utils/helpers";

export class CartController {
  getCart = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).userId;

    const cart = await cartService.getCart(userId);

    res.json({
      success: true,
      data: cart,
    });
  });

  addToCart = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).userId;
    const { productId, quantity } = req.body;

    const cartItem = await cartService.addToCart(
      userId,
      productId,
      quantity || 1
    );

    res.json({
      success: true,
      message: "Product added to cart",
      data: cartItem,
    });
  });

  updateCartItem = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).userId;
    const { productId, quantity } = req.body;

    const cartItem = await cartService.updateCartItem(
      userId,
      productId,
      quantity
    );

    res.json({
      success: true,
      message: "Cart updated",
      data: cartItem,
    });
  });

  removeFromCart = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).userId;
    const { productId } = req.body;

    await cartService.removeFromCart(userId, productId);

    res.json({
      success: true,
      message: "Product removed from cart",
    });
  });

  clearCart = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).userId;

    await cartService.clearCart(userId);

    res.json({
      success: true,
      message: "Cart cleared",
    });
  });
}

export const cartController = new CartController();
