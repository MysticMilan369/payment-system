import { Request, Response } from "express";
import { paymentService } from "../services/payment.service";
import { esewaService } from "../services/esewa.service";
import { khaltiService } from "../services/khalti.service";
import { asyncHandler, AppError } from "../utils/helpers";
import { env } from "../config/environment";

export class PaymentController {
  /**
   * INITIATE PAYMENT
   * This implements the atomic locking with row versioning
   */
  initiatePayment = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).userId;
    const { orderId, provider, version } = req.body;

    // Validate inputs
    if (!orderId || !provider || version === undefined) {
      throw new AppError(
        "Missing required fields: orderId, provider, version",
        400
      );
    }

    if (provider !== "esewa" && provider !== "khalti") {
      throw new AppError("Invalid payment provider", 400);
    }

    // Initiate payment with atomic locking
    const result = await paymentService.initiatePayment(
      orderId,
      userId,
      provider,
      version
    );

    res.json({
      success: true,
      message: "Payment initiated successfully",
      data: result,
    });
  });

  /**
   * ESEWA SUCCESS CALLBACK
   */
  esewaSuccess = asyncHandler(async (req: Request, res: Response) => {
    const encodedData = req.query.data as string;

    if (!encodedData) {
      return res.redirect(`${env.FRONTEND_URL}/payment/failure?error=no_data`);
    }

    // Decode response
    const decodedData = esewaService.decodeResponse(encodedData);

    // Verify signature
    const isValid = esewaService.verifyCallback(decodedData);

    if (!isValid) {
      return res.redirect(
        `${env.FRONTEND_URL}/payment/failure?error=invalid_signature`
      );
    }

    const { transaction_uuid, status, ref_id } = decodedData;
    const paymentId = transaction_uuid;

    try {
      // Complete payment
      const mappedStatus = esewaService.mapStatus(status);
      await paymentService.completePayment(
        paymentId,
        mappedStatus as any,
        ref_id,
        decodedData
      );

      // Redirect to frontend
      if (mappedStatus === "COMPLETED") {
        return res.redirect(
          `${env.FRONTEND_URL}/payment/success?paymentId=${paymentId}&refId=${ref_id}`
        );
      } else {
        return res.redirect(
          `${env.FRONTEND_URL}/payment/failure?paymentId=${paymentId}`
        );
      }
    } catch (error: any) {
      console.error("eSewa callback error:", error);
      return res.redirect(
        `${env.FRONTEND_URL}/payment/failure?error=processing_error`
      );
    }
  });

  /**
   * ESEWA FAILURE CALLBACK
   */
  esewaFailure = asyncHandler(async (req: Request, res: Response) => {
    const encodedData = req.query.data as string;

    if (encodedData) {
      try {
        const decodedData = esewaService.decodeResponse(encodedData);
        const paymentId = decodedData.transaction_uuid;

        await paymentService.completePayment(
          paymentId,
          "FAILED",
          undefined,
          decodedData
        );

        return res.redirect(
          `${env.FRONTEND_URL}/payment/failure?paymentId=${paymentId}`
        );
      } catch (error) {
        console.error("eSewa failure callback error:", error);
      }
    }

    return res.redirect(`${env.FRONTEND_URL}/payment/failure`);
  });

  /**
   * KHALTI CALLBACK
   */
  khaltiCallback = asyncHandler(async (req: Request, res: Response) => {
    const {
      pidx,
      txnId,
      amount,
      mobile,
      purchase_order_id,
      purchase_order_name,
      transaction_id,
    } = req.query;

    if (!pidx || !purchase_order_id) {
      return res.redirect(
        `${env.FRONTEND_URL}/payment/failure?error=invalid_callback`
      );
    }

    const paymentId = purchase_order_id as string;

    try {
      // Verify with Khalti
      const verifyResponse = await khaltiService.verifyPayment(pidx as string);

      const mappedStatus = khaltiService.mapStatus(verifyResponse.status);

      await paymentService.completePayment(
        paymentId,
        mappedStatus as any,
        verifyResponse.transaction_id,
        verifyResponse
      );

      if (mappedStatus === "COMPLETED") {
        return res.redirect(
          `${env.FRONTEND_URL}/payment/success?paymentId=${paymentId}&refId=${verifyResponse.transaction_id}`
        );
      } else {
        return res.redirect(
          `${env.FRONTEND_URL}/payment/failure?paymentId=${paymentId}`
        );
      }
    } catch (error: any) {
      console.error("Khalti callback error:", error);
      return res.redirect(
        `${env.FRONTEND_URL}/payment/failure?error=processing_error`
      );
    }
  });

  /**
   * GET PAYMENT BY ID
   */
  getPaymentById = asyncHandler(async (req: Request, res: Response) => {
    const { paymentId } = req.params;

    const payment = await paymentService.getPaymentById(paymentId);

    res.json({
      success: true,
      data: payment,
    });
  });

  /**
   * GET PAYMENTS BY ORDER
   */
  getPaymentsByOrder = asyncHandler(async (req: Request, res: Response) => {
    const { orderId } = req.params;

    const payments = await paymentService.getPaymentsByOrder(orderId);

    res.json({
      success: true,
      data: payments,
    });
  });

  /**
   * GET USER PAYMENTS
   */
  getUserPayments = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).userId;

    const payments = await paymentService.getUserPayments(userId);

    res.json({
      success: true,
      data: payments,
    });
  });

  /**
   * VERIFY PAYMENT
   */
  verifyPayment = asyncHandler(async (req: Request, res: Response) => {
    const { paymentId } = req.params;

    const result = await paymentService.verifyPayment(paymentId);

    res.json({
      success: true,
      data: result,
    });
  });
}

export const paymentController = new PaymentController();
