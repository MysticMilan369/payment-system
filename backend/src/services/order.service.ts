import { Order } from "../models/Order.model";
import { OrderItem } from "../models/OrderItem.model";
import { Product } from "../models/Product.model";
import { AppError } from "../utils/helpers";
import { generateOrderId } from "../utils/crypto.util";
import { ORDER_STATUS } from "../config/constants";

export class OrderService {
  async createOrder(
    userId: string,
    items: Array<{ productId: string; quantity: number }>
  ) {
    if (!items || items.length === 0) {
      throw new AppError("Order must contain at least one item", 400);
    }

    // Validate products and calculate total
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);

      if (!product) {
        throw new AppError(`Product ${item.productId} not found`, 404);
      }

      if (!product.active) {
        throw new AppError(`Product ${product.name} is not available`, 400);
      }

      // Check stock
      if (product.stock !== null && product.stock !== undefined) {
        if (product.stock < item.quantity) {
          throw new AppError(`Insufficient stock for ${product.name}`, 400);
        }
      }

      const subtotal = product.price * item.quantity;
      totalAmount += subtotal;

      orderItems.push({
        productId: product._id.toString(),
        productName: product.name,
        quantity: item.quantity,
        price: product.price,
        subtotal,
      });
    }

    // Generate unique order ID
    const orderId = generateOrderId();

    // Create order with version 0
    const order = await Order.create({
      orderId,
      userId,
      totalAmount,
      status: ORDER_STATUS.PENDING,
    });

    // Create order items
    const itemsWithOrderId = orderItems.map((item) => ({
      ...item,
      orderId: order.orderId,
    }));

    await OrderItem.insertMany(itemsWithOrderId);

    return {
      ...order.toObject(),
      items: itemsWithOrderId,
    };
  }

  async getOrderById(orderId: string, userId?: string) {
    const query: any = { orderId };
    if (userId) query.userId = userId;

    const order = await Order.findOne(query);

    if (!order) {
      throw new AppError("Order not found", 404);
    }

    const items = await OrderItem.find({ orderId: order.orderId });

    return {
      ...order.toObject(),
      items,
    };
  }

  async getUserOrders(userId: string) {
    const orders = await Order.find({ userId }).sort({ createdAt: -1 });

    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await OrderItem.find({ orderId: order.orderId });
        return {
          ...order.toObject(),
          items,
        };
      })
    );

    return ordersWithItems;
  }

  async updateOrderStatus(
    orderId: string,
    status: string,
    currentVersion: number
  ) {
    const order = await Order.findOneAndUpdate(
      { orderId, __v: currentVersion },
      { $set: { status }, $inc: { __v: 1 } },
      { new: true }
    );

    if (!order) {
      throw new AppError("Version conflict or order not found", 409);
    }

    return order;
  }
}

export const orderService = new OrderService();
