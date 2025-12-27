import axios from "axios";
import { env } from "../config/environment";
import {
  generateEsewaSignature,
  verifyEsewaSignature,
} from "../utils/crypto.util";

export class EsewaService {
  generatePaymentData(transactionUuid: string, amount: number) {
    const taxAmount = "0";
    const serviceCharge = "0";
    const deliveryCharge = "0";
    const totalAmount = amount.toString();

    const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${env.ESEWA_MERCHANT_CODE}`;
    const signature = generateEsewaSignature(message, env.ESEWA_SECRET_KEY);

    return {
      amount: (amount - parseFloat(taxAmount)).toString(),
      tax_amount: taxAmount,
      total_amount: totalAmount,
      transaction_uuid: transactionUuid,
      product_code: env.ESEWA_MERCHANT_CODE,
      product_service_charge: serviceCharge,
      product_delivery_charge: deliveryCharge,
      success_url: env.ESEWA_SUCCESS_URL,
      failure_url: env.ESEWA_FAILURE_URL,
      signed_field_names: "total_amount,transaction_uuid,product_code",
      signature,
    };
  }

  async checkPaymentStatus(transactionUuid: string, totalAmount: number) {
    try {
      const url = `${env.ESEWA_STATUS_URL}?product_code=${env.ESEWA_MERCHANT_CODE}&total_amount=${totalAmount}&transaction_uuid=${transactionUuid}`;

      const response = await axios.get(url);
      return response.data;
    } catch (error: any) {
      console.error(
        "eSewa status check error:",
        error.response?.data || error.message
      );
      throw new Error("Failed to check payment status");
    }
  }

  verifyCallback(data: any): boolean {
    return verifyEsewaSignature(data, data.signature, env.ESEWA_SECRET_KEY);
  }

  decodeResponse(encodedData: string): any {
    try {
      const decoded = Buffer.from(encodedData, "base64").toString("utf-8");
      return JSON.parse(decoded);
    } catch (error) {
      throw new Error("Failed to decode eSewa response");
    }
  }

  mapStatus(esewaStatus: string): string {
    const statusMap: Record<string, string> = {
      COMPLETE: "COMPLETED",
      PENDING: "PENDING",
      NOT_FOUND: "FAILED",
      CANCELED: "FAILED",
      AMBIGUOUS: "PENDING",
      EXPIRED: "EXPIRED",
    };
    return statusMap[esewaStatus] || "PENDING";
  }
}

export const esewaService = new EsewaService();
