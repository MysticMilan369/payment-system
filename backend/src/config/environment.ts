import dotenv from "dotenv";
dotenv.config();

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: parseInt(process.env.PORT || "5000"),
  MONGODB_URI:
    process.env.MONGODB_URI || "mongodb://localhost:27017/payment_system",
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5173",

  ESEWA_MERCHANT_CODE: process.env.ESEWA_MERCHANT_CODE || "",
  ESEWA_SECRET_KEY: process.env.ESEWA_SECRET_KEY || "",
  ESEWA_GATEWAY_URL: process.env.ESEWA_GATEWAY_URL || "",
  ESEWA_STATUS_URL: process.env.ESEWA_STATUS_URL || "",
  ESEWA_SUCCESS_URL: process.env.ESEWA_SUCCESS_URL || "",
  ESEWA_FAILURE_URL: process.env.ESEWA_FAILURE_URL || "",

  KHALTI_SECRET_KEY: process.env.KHALTI_SECRET_KEY || "",
  KHALTI_PUBLIC_KEY: process.env.KHALTI_PUBLIC_KEY || "",
  KHALTI_GATEWAY_URL: process.env.KHALTI_GATEWAY_URL || "",
  KHALTI_RETURN_URL: process.env.KHALTI_RETURN_URL || "",
  KHALTI_WEBSITE_URL: process.env.KHALTI_WEBSITE_URL || "",

  POLLING_INTERVAL_SECONDS: parseInt(
    process.env.POLLING_INTERVAL_SECONDS || "20"
  ),
  MAX_POLLING_ATTEMPTS: parseInt(process.env.MAX_POLLING_ATTEMPTS || "30"),
};
