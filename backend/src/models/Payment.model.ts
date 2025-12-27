import mongoose, { Schema, Document } from "mongoose";
import { PAYMENT_STATUS, PAYMENT_PROVIDER } from "../config/constants";

export interface IPaymentDocument extends Document {
  paymentId: string;
  orderId: string;
  userId: string;
  provider: string;
  amount: number;
  status: string;
  idempotencyKey: string;
  __v: number;
  providerResponse?: any;
  refId?: string;
  attempts: number;
  lastPolledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema(
  {
    paymentId: { type: String, required: true, unique: true, index: true },
    orderId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    provider: {
      type: String,
      enum: Object.values(PAYMENT_PROVIDER),
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
      index: true,
    },
    idempotencyKey: { type: String, required: true, unique: true, index: true },
    providerResponse: { type: Schema.Types.Mixed, default: {} },
    refId: String,
    attempts: { type: Number, default: 0 },
    lastPolledAt: Date,
  },
  {
    timestamps: true,
    versionKey: "__v",
  }
);

export const Payment = mongoose.model("Payment", PaymentSchema);
