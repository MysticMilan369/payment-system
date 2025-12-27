import CryptoJS from "crypto-js";
import { v4 as uuidv4 } from "uuid";

export const generateEsewaSignature = (
  message: string,
  secret: string
): string => {
  const hash = CryptoJS.HmacSHA256(message, secret);
  return CryptoJS.enc.Base64.stringify(hash);
};

export const verifyEsewaSignature = (
  data: any,
  receivedSignature: string,
  secret: string
): boolean => {
  const signedFieldNames = data.signed_field_names.split(",");
  const message = signedFieldNames
    .map((field: string) => `${field}=${data[field]}`)
    .join(",");

  const calculatedSignature = generateEsewaSignature(message, secret);
  return calculatedSignature === receivedSignature;
};

export const generateOrderId = (): string => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const random = Math.floor(10000 + Math.random() * 90000);
  return `ORD-${year}${month}${day}-${random}`;
};

export const generatePaymentId = (provider: string): string => {
  const timestamp = Date.now();
  const uuid = uuidv4().split("-")[0];
  return `PAY-${provider.toUpperCase()}-${timestamp}-${uuid}`;
};

export const generateIdempotencyKey = (orderId: string): string => {
  const timestamp = Date.now();
  const uuid = uuidv4().split("-")[0];
  return `${orderId}-${timestamp}-${uuid}`;
};
