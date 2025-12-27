import { Payment } from "../models/Payment.model";
import { Order } from "../models/Order.model";
import { AppError } from "../utils/helpers";
import {
  generatePaymentId,
  generateIdempotencyKey,
} from "../utils/crypto.util";
import { ORDER_STATUS, PAYMENT_STATUS } from "../config/constants";
import { esewaService } from "./esewa.service";
import { khaltiService } from "./khalti.service";
import { pollingService } from "./polling.service";
import { env } from "../config/environment";

export class PaymentService {
  /**
   * CRITICAL: Initiate payment with atomic row versioning
   * This is the MAIN function that implements your locking strategy
   */
  async initiatePayment(
    orderId: string,
    userId: string,
    provider: "esewa" | "khalti",
    versionFromClient: number
  ) {
    // STEP 1: ATOMIC GUARD - Lock the order
    // Only update if status is PENDING AND version matches exactly
    const order = await Order.findOneAndUpdate(
      {
        orderId: orderId,
        userId: userId, // Security: Ensure user owns this order
        status: ORDER_STATUS.PENDING,
        __v: versionFromClient,
      },
      {
        $set: { status: ORDER_STATUS.PROCESSING },
        $inc: { __v: 1 }, // Increment version to block others
      },
      { new: true }
    );

    // STEP 2: CHECK THE LOCK
    if (!order) {
      throw new AppError(
        "Order version conflict or status changed. Please refresh and try again.",
        409
      );
    }

    try {
      // STEP 3: Generate idempotency key
      const idempotencyKey = generateIdempotencyKey(orderId);
      const paymentId = generatePaymentId(provider);

      // Check for duplicate idempotency key (shouldn't happen, but safety check)
      const existingPayment = await Payment.findOne({ idempotencyKey });
      if (existingPayment) {
        throw new AppError("Duplicate payment request detected", 409);
      }

      // STEP 4: Create payment record
      const payment = await Payment.create({
        paymentId,
        orderId: order.orderId,
        userId,
        provider,
        amount: order.totalAmount,
        status: PAYMENT_STATUS.PENDING,
        idempotencyKey,
        attempts: 0,
      });

      // STEP 5: Initiate with payment gateway
      let gatewayResponse;

      if (provider === "esewa") {
        gatewayResponse = {
          paymentData: esewaService.generatePaymentData(
            paymentId,
            order.totalAmount
          ),
          gatewayUrl: env.ESEWA_GATEWAY_URL,
        };
      } else if (provider === "khalti") {
        const khaltiResponse = await khaltiService.initiatePayment(
          paymentId,
          order.totalAmount,
          `Order ${orderId}`,
          { name: "Customer" }
        );

        // Save Khalti pidx in payment record
        payment.providerResponse = { pidx: khaltiResponse.pidx };
        await payment.save();

        gatewayResponse = {
          pidx: khaltiResponse.pidx,
          payment_url: khaltiResponse.payment_url,
          expires_in: khaltiResponse.expires_in,
        };
      }

      // STEP 6: Start background polling
      pollingService.startPolling(
        paymentId,
        provider,
        payment.providerResponse
      );

      return {
        payment: {
          paymentId: payment.paymentId,
          orderId: payment.orderId,
          amount: payment.amount,
          status: payment.status,
          provider: payment.provider,
        },
        gateway: gatewayResponse,
      };
    } catch (error: any) {
      // ROLLBACK: If payment initiation fails, unlock the order
      await Order.findOneAndUpdate(
        { orderId: order.orderId, __v: order.__v },
        {
          $set: { status: ORDER_STATUS.PENDING },
          $inc: { __v: 1 },
        }
      );

      throw error;
    }
  }

  /**
   * Complete payment after verification
   */
  async completePayment(
    paymentId: string,
    status: "COMPLETED" | "FAILED",
    refId?: string,
    providerResponse?: any
  ) {
    const payment = await Payment.findOne({ paymentId });

    if (!payment) {
      throw new AppError("Payment not found", 404);
    }

    // Update payment with version check
    const updatedPayment = await Payment.findOneAndUpdate(
      { paymentId, __v: payment.__v },
      {
        $set: {
          status,
          refId,
          providerResponse,
        },
        $inc: { __v: 1 },
      },
      { new: true }
    );

    if (!updatedPayment) {
      throw new AppError("Payment version conflict", 409);
    }

    // Update order status
    const order = await Order.findOne({ orderId: payment.orderId });

    if (order) {
      const newOrderStatus =
        status === "COMPLETED" ? ORDER_STATUS.COMPLETED : ORDER_STATUS.FAILED;

      await Order.findOneAndUpdate(
        { orderId: order.orderId, __v: order.__v },
        {
          $set: { status: newOrderStatus },
          $inc: { __v: 1 },
        }
      );
    }

    // Stop polling
    pollingService.stopPolling(paymentId);

    return updatedPayment;
  }

  /**
   * Get payment by ID
   */
  async getPaymentById(paymentId: string) {
    const payment = await Payment.findOne({ paymentId });

    if (!payment) {
      throw new AppError("Payment not found", 404);
    }

    return payment;
  }

  /**
   * Get payments by order
   */
  async getPaymentsByOrder(orderId: string) {
    return await Payment.find({ orderId }).sort({ createdAt: -1 });
  }

  /**
   * Get user payments
   */
  async getUserPayments(userId: string) {
    return await Payment.find({ userId }).sort({ createdAt: -1 });
  }

  /**
   * Verify payment with gateway
   */
  async verifyPayment(paymentId: string) {
    const payment = await Payment.findOne({ paymentId });

    if (!payment) {
      throw new AppError("Payment not found", 404);
    }

    let gatewayStatus;

    if (payment.provider === "esewa") {
      gatewayStatus = await esewaService.checkPaymentStatus(
        paymentId,
        payment.amount
      );
    } else if (payment.provider === "khalti") {
      const pidx = payment.providerResponse?.pidx;
      if (!pidx) {
        throw new AppError("Khalti pidx not found", 400);
      }
      gatewayStatus = await khaltiService.verifyPayment(pidx);
    }

    return {
      payment,
      gatewayStatus,
    };
  }
}

export const paymentService = new PaymentService();
