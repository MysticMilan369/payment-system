import { Payment } from "../models/Payment.model";
import { Order } from "../models/Order.model";
import { esewaService } from "./esewa.service";
import { khaltiService } from "./khalti.service";
import { PAYMENT_STATUS, ORDER_STATUS } from "../config/constants";
import { env } from "../config/environment";

/**
 * POLLING SERVICE
 *
 * This service polls payment gateway every 10-20 seconds to check payment status.
 * It's critical for handling cases where callback is lost (network issues, user closes browser, etc.)
 *
 * FLOW:
 * 1. Payment initiated → Start polling
 * 2. Every 20 seconds → Check status with gateway
 * 3. If COMPLETED/FAILED/EXPIRED → Update DB and stop polling
 * 4. If still PENDING → Continue polling (max 30 attempts = 10 minutes)
 * 5. After max attempts → Mark as EXPIRED
 */
export class PollingService {
  private pollingIntervals: Map<string, NodeJS.Timeout> = new Map();

  /**
   * Start polling for a payment
   */
  startPolling(
    paymentId: string,
    provider: "esewa" | "khalti",
    providerData?: any
  ): void {
    // Prevent duplicate polling
    if (this.pollingIntervals.has(paymentId)) {
      console.log(`Polling already active for ${paymentId}`);
      return;
    }

    console.log(`Starting polling for payment: ${paymentId} (${provider})`);

    let pollCount = 0;
    const maxPolls = env.MAX_POLLING_ATTEMPTS; // 30 attempts
    const interval = env.POLLING_INTERVAL_SECONDS * 1000; // 20 seconds

    const intervalId = setInterval(async () => {
      pollCount++;
      console.log(`Poll #${pollCount}/${maxPolls} for ${paymentId}`);

      try {
        const payment = await Payment.findOne({ paymentId });

        if (!payment) {
          console.log(`Payment not found: ${paymentId}`);
          this.stopPolling(paymentId);
          return;
        }

        // If payment already completed/failed, stop polling
        if (
          [
            PAYMENT_STATUS.COMPLETED,
            PAYMENT_STATUS.FAILED,
            PAYMENT_STATUS.EXPIRED,
          ].includes(payment.status as any)
        ) {
          console.log(
            `Payment ${paymentId} already ${payment.status}, stopping poll`
          );
          this.stopPolling(paymentId);
          return;
        }

        // Check status with payment gateway
        let gatewayStatus;

        if (provider === "esewa") {
          gatewayStatus = await esewaService.checkPaymentStatus(
            paymentId,
            payment.amount
          );
        } else if (provider === "khalti") {
          const pidx = providerData?.pidx || payment.providerResponse?.pidx;
          gatewayStatus = await khaltiService.verifyPayment(pidx);
        }

        console.log(
          `Gateway status for ${paymentId}:`,
          gatewayStatus?.status
        );

        // Map gateway status to our status
        let newStatus: string;

        if (provider === "esewa") {
          newStatus = esewaService.mapStatus(gatewayStatus.status);
        } else {
          newStatus = khaltiService.mapStatus(gatewayStatus.status);
        }

        // Update if status changed
        if (newStatus !== payment.status && newStatus !== "PENDING") {
          console.log(
            `Updating payment ${paymentId}: ${payment.status} → ${newStatus}`
          );

          // Update payment with version check
          const updatedPayment = await Payment.findOneAndUpdate(
            { paymentId, __v: payment.__v },
            {
              $set: {
                status: newStatus,
                refId: gatewayStatus.ref_id || gatewayStatus.transaction_id,
                providerResponse: gatewayStatus,
                lastPolledAt: new Date(),
              },
              $inc: {
                __v: 1,
                attempts: 1,
              },
            },
            { new: true }
          );

          if (!updatedPayment) {
            console.log(`Version conflict for payment ${paymentId}`);
          } else {
            // Update order status
            const order = await Order.findOne({ orderId: payment.orderId });

            if (order) {
              const newOrderStatus =
                newStatus === PAYMENT_STATUS.COMPLETED
                  ? ORDER_STATUS.COMPLETED
                  : newStatus === PAYMENT_STATUS.FAILED
                  ? ORDER_STATUS.FAILED
                  : ORDER_STATUS.SUSPENDED;

              await Order.findOneAndUpdate(
                { orderId: order.orderId, __v: order.__v },
                {
                  $set: { status: newOrderStatus },
                  $inc: { __v: 1 },
                }
              );
            }

            // Stop polling if terminal status
            if (
              [
                PAYMENT_STATUS.COMPLETED,
                PAYMENT_STATUS.FAILED,
                PAYMENT_STATUS.EXPIRED,
              ].includes(newStatus as any)
            ) {
              this.stopPolling(paymentId);
            }
          }
        } else {
          // Update last polled time
          await Payment.findOneAndUpdate(
            { paymentId },
            {
              $set: { lastPolledAt: new Date() },
              $inc: { attempts: 1 },
            }
          );
        }

        // Stop after max attempts
        if (pollCount >= maxPolls) {
          console.log(`Max polling attempts reached for ${paymentId}`);

          // Mark as expired
          await Payment.findOneAndUpdate(
            { paymentId, __v: payment.__v },
            {
              $set: { status: PAYMENT_STATUS.EXPIRED },
              $inc: { __v: 1 },
            }
          );

          const order = await Order.findOne({ orderId: payment.orderId });
          if (order) {
            await Order.findOneAndUpdate(
              { orderId: order.orderId, __v: order.__v },
              {
                $set: { status: ORDER_STATUS.FAILED },
                $inc: { __v: 1 },
              }
            );
          }

          this.stopPolling(paymentId);
        }
      } catch (error: any) {
        console.error(`Error polling ${paymentId}:`, error.message);

        // Stop polling on repeated errors
        if (pollCount > 5) {
          this.stopPolling(paymentId);
        }
      }
    }, interval);

    this.pollingIntervals.set(paymentId, intervalId);
  }

  /**
   * Stop polling for a payment
   */
  stopPolling(paymentId: string): void {
    const intervalId = this.pollingIntervals.get(paymentId);

    if (intervalId) {
      clearInterval(intervalId);
      this.pollingIntervals.delete(paymentId);
      console.log(`Stopped polling for ${paymentId}`);
    }
  }

  /**
   * Get active polling count (for monitoring)
   */
  getActivePollingCount(): number {
    return this.pollingIntervals.size;
  }

  /**
   * Stop all polling (for graceful shutdown)
   */
  stopAllPolling(): void {
    console.log(
      `Stopping all polling (${this.pollingIntervals.size} active)`
    );

    for (const [paymentId, intervalId] of this.pollingIntervals) {
      clearInterval(intervalId);
    }

    this.pollingIntervals.clear();
  }
}

export const pollingService = new PollingService();

// Graceful shutdown
process.on("SIGINT", () => {
  pollingService.stopAllPolling();
  process.exit(0);
});

process.on("SIGTERM", () => {
  pollingService.stopAllPolling();
  process.exit(0);
});
