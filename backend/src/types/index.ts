import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  PAYMENT_PROVIDER,
  PRODUCT_TYPE,
} from "../config/constants";

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];
export type PaymentStatus =
  (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS];
export type PaymentProvider =
  (typeof PAYMENT_PROVIDER)[keyof typeof PAYMENT_PROVIDER];
export type ProductType = (typeof PRODUCT_TYPE)[keyof typeof PRODUCT_TYPE];

export interface IUser {
  _id: string;
  username: string;
  password: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  type: ProductType;
  stock?: number;
  active: boolean;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICartItem {
  _id: string;
  userId: string;
  productId: string;
  quantity: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IOrder {
  _id: string;
  orderId: string;
  userId: string;
  totalAmount: number;
  status: OrderStatus;
  __v: number; // Mongoose version key for optimistic locking
  createdAt: Date;
  updatedAt: Date;
}

export interface IOrderItem {
  _id: string;
  orderId: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPayment {
  _id: string;
  paymentId: string;
  orderId: string;
  userId: string;
  provider: PaymentProvider;
  amount: number;
  status: PaymentStatus;
  idempotencyKey: string;
  __v: number;
  providerResponse?: any;
  refId?: string;
  attempts: number;
  lastPolledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
