export const ORDER_STATUS = {
  PENDING: "PENDING",
  PROCESSING: "PROCESSING",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  FAILED: "FAILED",
  SUSPENDED: "SUSPENDED",
} as const;

export const PAYMENT_STATUS = {
  PENDING: "PENDING",
  PROCESSING: "PROCESSING",
  COMPLETED: "COMPLETED",
  FAILED: "FAILED",
  EXPIRED: "EXPIRED",
  REFUNDED: "REFUNDED",
} as const;

export const PAYMENT_PROVIDER = {
  ESEWA: "esewa",
  KHALTI: "khalti",
} as const;

export const PRODUCT_TYPE = {
  PRODUCT: "product",
  SERVICE: "service",
  SUBSCRIPTION: "subscription",
} as const;
