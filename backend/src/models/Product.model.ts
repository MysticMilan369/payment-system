import mongoose, { Schema, Document } from "mongoose";
import { PRODUCT_TYPE } from "../config/constants";

export interface IProductDocument extends Document {
  name: string;
  description: string;
  price: number;
  type: string;
  stock?: number;
  active: boolean;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    type: { type: String, enum: Object.values(PRODUCT_TYPE), required: true },
    stock: { type: Number, default: null },
    active: { type: Boolean, default: true },
    imageUrl: String,
  },
  { timestamps: true }
);

export const Product = mongoose.model("Product", ProductSchema);
