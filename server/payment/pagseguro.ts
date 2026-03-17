/**
 * PagSeguro Payment Gateway Integration
 * 
 * Handles payment processing through PagSeguro API
 */

import axios from "axios";
import { getPagSeguroUrl, paymentConfig } from "./config";

interface PagSeguroPaymentRequest {
  email: string;
  token: string;
  itemId: string;
  itemDescription: string;
  itemAmount: string;
  itemQuantity: number;
  reference: string;
  senderName: string;
  senderEmail: string;
  senderPhone?: string;
  redirectURL?: string;
  notificationURL?: string;
}

interface PagSeguroPaymentResponse {
  code: string;
  status: number;
}

/**
 * Create a payment request to PagSeguro
 * This would typically redirect the user to PagSeguro's payment page
 */
export async function createPagSeguroPayment(
  request: PagSeguroPaymentRequest
): Promise<string> {
  try {
    const baseUrl = getPagSeguroUrl();
    const params = new URLSearchParams({
      email: request.email,
      token: request.token,
      itemId1: request.itemId,
      itemDescription1: request.itemDescription,
      itemAmount1: request.itemAmount,
      itemQuantity1: request.itemQuantity.toString(),
      reference: request.reference,
      senderName: request.senderName,
      senderEmail: request.senderEmail,
      ...(request.senderPhone && { senderPhone: request.senderPhone }),
      ...(request.redirectURL && { redirectURL: request.redirectURL }),
      ...(request.notificationURL && { notificationURL: request.notificationURL }),
    });

    const response = await axios.post<PagSeguroPaymentResponse>(
      `${baseUrl}/checkout`,
      params,
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    if (response.data.code) {
      // Return the checkout URL
      return `${baseUrl}/checkout/payment.html?code=${response.data.code}`;
    }

    throw new Error("Failed to create PagSeguro payment");
  } catch (error) {
    console.error("PagSeguro payment error:", error);
    throw error;
  }
}

/**
 * Verify a PagSeguro payment notification
 * This is called by the webhook when payment status changes
 */
export async function verifyPagSeguroNotification(
  notificationCode: string
): Promise<{
  status: string;
  transactionId: string;
  reference: string;
  grossAmount: string;
}> {
  try {
    const baseUrl = getPagSeguroUrl();
    const response = await axios.get(
      `${baseUrl}/transactions/notifications/${notificationCode}`,
      {
        params: {
          email: paymentConfig.pagseguro.email,
          token: paymentConfig.pagseguro.token,
        },
      }
    );

    return {
      status: response.data.status,
      transactionId: response.data.code,
      reference: response.data.reference,
      grossAmount: response.data.grossAmount,
    };
  } catch (error) {
    console.error("PagSeguro verification error:", error);
    throw error;
  }
}

/**
 * Map PagSeguro status codes to our internal status
 */
export function mapPagSeguroStatus(
  pagseguroStatus: string
): "pending" | "completed" | "failed" | "refunded" {
  switch (pagseguroStatus) {
    case "1": // Pending
      return "pending";
    case "2": // Paid
    case "3": // Available
      return "completed";
    case "4": // Dispute
    case "5": // Returned
    case "6": // Cancelled
      return "failed";
    case "7": // Refunded
      return "refunded";
    default:
      return "pending";
  }
}
