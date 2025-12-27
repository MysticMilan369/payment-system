import mongoose, { Schema, Document } from "mongoose";
import { ORDER_STATUS } from "../config/constants";

export interface IOrderDocument extends Document {
  orderId: string;
  userId: string;
  totalAmount: number;
  status: string;
  __v: number;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.PENDING,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: "__v", // Explicitly use __v for versioning
  }
);

export const Order = mongoose.model("Order", OrderSchema);
