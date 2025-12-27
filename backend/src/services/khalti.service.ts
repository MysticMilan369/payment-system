import axios from "axios";
import { env } from "../config/environment";

export class KhaltiService {
  private readonly headers = {
    Authorization: `Key ${env.KHALTI_SECRET_KEY}`,
    "Content-Type": "application/json",
  };

  async initiatePayment(
    purchaseOrderId: string,
    amount: number,
    productName: string,
    customerInfo?: { name?: string; email?: string; phone?: string }
  ) {
    try {
      const payload = {
        return_url: env.KHALTI_RETURN_URL,
        website_url: env.KHALTI_WEBSITE_URL,
        amount: amount * 100, // Convert to paisa
        purchase_order_id: purchaseOrderId,
        purchase_order_name: productName,
        customer_info: {
          name: customerInfo?.name || "Guest",
          email: customerInfo?.email || "",
          phone: customerInfo?.phone || "",
        },
      };

      const response = await axios.post(
        `${env.KHALTI_GATEWAY_URL}/epayment/initiate/`,
        payload,
        { headers: this.headers }
      );

      return response.data;
    } catch (error: any) {
      console.error(
        "Khalti initiate error:",
        error.response?.data || error.message
      );
      throw new Error(
        error.response?.data?.detail || "Failed to initiate Khalti payment"
      );
    }
  }

  async verifyPayment(pidx: string) {
    try {
      const response = await axios.post(
        `${env.KHALTI_GATEWAY_URL}/epayment/lookup/`,
        { pidx },
        { headers: this.headers }
      );

      return response.data;
    } catch (error: any) {
      console.error(
        "Khalti verify error:",
        error.response?.data || error.message
      );
      throw new Error("Failed to verify Khalti payment");
    }
  }

  mapStatus(khaltiStatus: string): string {
    const statusMap: Record<string, string> = {
      Completed: "COMPLETED",
      Pending: "PENDING",
      Expired: "EXPIRED",
      "User canceled": "FAILED",
      Initiated: "PENDING",
      Refunded: "REFUNDED",
    };
    return statusMap[khaltiStatus] || "PENDING";
  }
}

export const khaltiService = new KhaltiService();
