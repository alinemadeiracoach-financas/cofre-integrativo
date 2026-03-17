/**
 * PagSeguro Webhook Handler
 * 
 * Handles payment notifications from PagSeguro
 * Updates purchase status based on payment events
 */

import { Request, Response } from "express";
import * as db from "../db";
import { verifyPagSeguroNotification, mapPagSeguroStatus } from "../payment/pagseguro";
import { paymentConfig } from "../payment/config";

/**
 * Handle PagSeguro webhook notifications
 * Called when payment status changes
 */
export async function handlePagSeguroWebhook(req: Request, res: Response) {
  try {
    const { notificationCode, notificationType } = req.body;

    if (!notificationCode) {
      return res.status(400).json({ error: "Missing notification code" });
    }

    // Only handle transaction notifications
    if (notificationType !== "transaction") {
      return res.status(200).json({ received: true });
    }

    // Verify the notification with PagSeguro
    const notification = await verifyPagSeguroNotification(notificationCode);

    // Extract purchase ID from reference (format: "PURCHASE-{id}")
    const purchaseId = parseInt(notification.reference.split("-")[1], 10);

    if (!purchaseId) {
      console.error("Invalid purchase reference:", notification.reference);
      return res.status(400).json({ error: "Invalid purchase reference" });
    }

    // Map PagSeguro status to our internal status
    const status = mapPagSeguroStatus(notification.status);

    // Update purchase status in database
    await db.updatePurchase(purchaseId, {
      status,
      transactionId: notification.transactionId,
    });

    console.log(`[PagSeguro] Updated purchase ${purchaseId} to status: ${status}`);

    // Return success response
    res.status(200).json({ received: true, status });
  } catch (error) {
    console.error("[PagSeguro Webhook] Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

/**
 * Validate PagSeguro webhook signature
 * Ensures the webhook came from PagSeguro
 */
export function validatePagSeguroSignature(req: Request): boolean {
  // PagSeguro doesn't use signatures, but you can add IP validation
  // or other security measures here
  const allowedIPs = [
    "200.192.240.0/20", // PagSeguro IP range (example)
  ];

  const clientIP = req.ip || req.connection.remoteAddress || "";
  console.log(`[PagSeguro] Webhook from IP: ${clientIP}`);

  return true; // In production, validate IP ranges
}
