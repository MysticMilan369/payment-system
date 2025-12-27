import { Request, Response, NextFunction } from "express";
import { Payment } from "../models/Payment.model";
import { AppError } from "../utils/helpers";

/**
 * Idempotency middleware
 * Checks if idempotency key already exists
 */
export const checkIdempotency = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const idempotencyKey = req.headers["idempotency-key"] as string;

  if (!idempotencyKey) {
    return next();
  }

  try {
    const existingPayment = await Payment.findOne({ idempotencyKey });

    if (existingPayment) {
      // Return cached response
      return res.json({
        success: true,
        message: "Duplicate request detected - returning cached response",
        data: existingPayment,
        cached: true,
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};
