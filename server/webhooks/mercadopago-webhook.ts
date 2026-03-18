/**
 * Mercado Pago Webhook Handler
 * 
 * Handles payment notifications from Mercado Pago
 * Updates purchase status based on payment events
 */

import { Request, Response } from "express";
import * as db from "../db";
import { verifyMercadoPagoPayment, mapMercadoPagoStatus } from "../payment/mercadopago";

/**
 * Handle Mercado Pago webhook notifications
 * Called when payment status changes
 */
export async function handleMercadoPagoWebhook(req: Request, res: Response) {
  try {
    const { data, type } = req.body;

    // Only handle payment notifications
    if (type !== "payment") {
      return res.status(200).json({ received: true });
    }

    if (!data || !data.id) {
      return res.status(400).json({ error: "Missing payment ID" });
    }

    // Verify the payment with Mercado Pago
    const payment = await verifyMercadoPagoPayment(data.id.toString());

    // Extract purchase ID from external_reference (format: "PURCHASE-{id}")
    const purchaseId = parseInt(payment.externalReference.split("-")[1], 10);

    if (!purchaseId) {
      console.error("Invalid purchase reference:", payment.externalReference);
      return res.status(400).json({ error: "Invalid purchase reference" });
    }

    // Map Mercado Pago status to our internal status
    const status = mapMercadoPagoStatus(payment.status);

    // Get purchase details
    const purchase = await db.getPurchaseById(purchaseId);
    if (!purchase) {
      console.error("Purchase not found:", purchaseId);
      return res.status(400).json({ error: "Purchase not found" });
    }

    // Update purchase status in database
    await db.updatePurchase(purchaseId, {
      status,
      transactionId: payment.transactionId.toString(),
    });

    // Create notification for admin and user based on status
    if (status === "completed") {
      // Notify admin about new sale
      const ebook = await db.getEbookById(purchase.ebookId);
      const user = await db.getUserById(purchase.userId);
      
      // Admin notification
      await db.createNotification({
        userId: 1, // Admin user ID (adjust as needed)
        type: "sale",
        title: "Nova Venda",
        message: `${user?.name || "Usuário"} comprou "${ebook?.title || "E-book"}"`
      });

      // User notification
      await db.createNotification({
        userId: purchase.userId,
        type: "payment",
        title: "Pagamento Confirmado",
        message: `Sua compra de "${ebook?.title || "E-book"}" foi confirmada com sucesso!`
      });
    } else if (status === "failed") {
      // Notify user about failed payment
      const ebook = await db.getEbookById(purchase.ebookId);
      await db.createNotification({
        userId: purchase.userId,
        type: "payment",
        title: "Pagamento Falhou",
        message: `O pagamento para "${ebook?.title || "E-book"}" não foi processado. Tente novamente.`
      });
    }

    console.log(`[Mercado Pago] Updated purchase ${purchaseId} to status: ${status}`);

    // Return success response
    res.status(200).json({ received: true, status });
  } catch (error) {
    console.error("[Mercado Pago Webhook] Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

/**
 * Validate Mercado Pago webhook signature
 * Ensures the webhook came from Mercado Pago
 */
export function validateMercadoPagoSignature(req: Request): boolean {
  // Mercado Pago sends an X-Signature header
  // In production, you should validate this signature
  const signature = req.headers["x-signature"];
  const requestId = req.headers["x-request-id"];

  console.log(`[Mercado Pago] Webhook signature: ${signature}, request ID: ${requestId}`);

  return true; // In production, validate the signature
}
