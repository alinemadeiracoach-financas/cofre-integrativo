/**
 * Mercado Pago Payment Gateway Integration
 * 
 * Handles payment processing through Mercado Pago API
 */

import axios from "axios";
import { getMercadoPagoUrl, paymentConfig } from "./config";

interface MercadoPagoItem {
  id: string;
  title: string;
  description?: string;
  quantity: number;
  unit_price: number;
}

interface MercadoPagoPayerInfo {
  name: string;
  email: string;
  phone?: string;
}

interface MercadoPagoPaymentRequest {
  items: MercadoPagoItem[];
  payer: MercadoPagoPayerInfo;
  external_reference: string;
  notification_url?: string;
  back_urls?: {
    success: string;
    failure: string;
    pending: string;
  };
}

interface MercadoPagoPaymentResponse {
  id: number;
  init_point: string;
  sandbox_init_point: string;
}

/**
 * Create a payment preference in Mercado Pago
 * Returns the checkout URL
 */
export async function createMercadoPagoPayment(
  request: MercadoPagoPaymentRequest
): Promise<string> {
  try {
    const baseUrl = getMercadoPagoUrl();
    const response = await axios.post<MercadoPagoPaymentResponse>(
      `${baseUrl}/checkout/preferences`,
      {
        items: request.items,
        payer: request.payer,
        external_reference: request.external_reference,
        notification_url: request.notification_url,
        back_urls: request.back_urls,
        auto_return: "approved",
      },
      {
        headers: {
          Authorization: `Bearer ${paymentConfig.mercadopago.accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    // Return the appropriate init point based on environment
    if (paymentConfig.mercadopago.isDevelopment) {
      return response.data.sandbox_init_point;
    }
    return response.data.init_point;
  } catch (error) {
    console.error("Mercado Pago payment error:", error);
    throw error;
  }
}

/**
 * Verify a Mercado Pago payment notification
 * This is called by the webhook when payment status changes
 */
export async function verifyMercadoPagoPayment(
  paymentId: string
): Promise<{
  status: string;
  transactionId: string;
  externalReference: string;
  transactionAmount: number;
}> {
  try {
    const baseUrl = getMercadoPagoUrl();
    const response = await axios.get(`${baseUrl}/v1/payments/${paymentId}`, {
      headers: {
        Authorization: `Bearer ${paymentConfig.mercadopago.accessToken}`,
      },
    });

    return {
      status: response.data.status,
      transactionId: response.data.id,
      externalReference: response.data.external_reference,
      transactionAmount: response.data.transaction_amount,
    };
  } catch (error) {
    console.error("Mercado Pago verification error:", error);
    throw error;
  }
}

/**
 * Map Mercado Pago status codes to our internal status
 */
export function mapMercadoPagoStatus(
  mercadopagoStatus: string
): "pending" | "completed" | "failed" | "refunded" {
  switch (mercadopagoStatus) {
    case "pending":
      return "pending";
    case "approved":
    case "authorized":
      return "completed";
    case "rejected":
    case "cancelled":
    case "in_process":
    case "in_mediation":
      return "failed";
    case "refunded":
      return "refunded";
    default:
      return "pending";
  }
}

/**
 * Create a refund in Mercado Pago
 */
export async function createMercadoPagoRefund(
  paymentId: string,
  amount?: number
): Promise<{
  id: number;
  status: string;
}> {
  try {
    const baseUrl = getMercadoPagoUrl();
    const response = await axios.post(
      `${baseUrl}/v1/payments/${paymentId}/refunds`,
      amount ? { amount } : {},
      {
        headers: {
          Authorization: `Bearer ${paymentConfig.mercadopago.accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    return {
      id: response.data.id,
      status: response.data.status,
    };
  } catch (error) {
    console.error("Mercado Pago refund error:", error);
    throw error;
  }
}
