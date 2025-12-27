import { Request, Response } from "express";
import { orderService } from "../services/order.service";
import { cartService } from "../services/cart.service";
import { asyncHandler } from "../utils/helpers";

export class OrderController {
  createOrder = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).userId;
    const { items, fromCart } = req.body;

    let orderItems = items;

    // If creating from cart, get cart items
    if (fromCart) {
      const cartItems = await cartService.getCart(userId);
      orderItems = cartItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      }));
    }

    const order = await orderService.createOrder(userId, orderItems);

    // Clear cart if order created from cart
    if (fromCart) {
      await cartService.clearCart(userId);
    }

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
    });
  });

  getOrderById = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).userId;
    const { orderId } = req.params;

    const order = await orderService.getOrderById(orderId, userId);

    res.json({
      success: true,
      data: order,
    });
  });

  getUserOrders = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).userId;

    const orders = await orderService.getUserOrders(userId);

    res.json({
      success: true,
      data: orders,
    });
  });
}

export const orderController = new OrderController();
