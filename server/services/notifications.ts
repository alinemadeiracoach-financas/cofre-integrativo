/**
 * Push Notifications Service
 * 
 * Handles sending push notifications to users and admins
 * Integrates with Expo Notifications
 */

import * as db from "../db";

export interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
}

/**
 * Send notification to a specific user
 */
export async function sendUserNotification(
  userId: number,
  payload: NotificationPayload
): Promise<void> {
  try {
    // In production, query user's push token from database
    // For now, we log the notification
    console.log(`[Notification] Sending to user ${userId}:`, payload);

    // TODO: Integrate with Expo Notifications API
    // await fetch("https://exp.host/--/api/v2/push/send", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify({
    //     to: user.pushToken,
    //     title: payload.title,
    //     body: payload.body,
    //     data: payload.data,
    //   }),
    // });
  } catch (error) {
    console.error("Error sending user notification:", error);
  }
}

/**
 * Send notification to all users
 */
export async function broadcastNotification(
  payload: NotificationPayload
): Promise<void> {
  try {
    // In production, query all users from database
    // For now, log the broadcast
    console.log(`[Notification] Broadcast notification:`, payload);
  } catch (error) {
    console.error("Error broadcasting notification:", error);
  }
}

/**
 * Send notification to admin
 */
export async function sendAdminNotification(
  payload: NotificationPayload
): Promise<void> {
  try {
    // In production, query admin users from database
    // For now, log the admin notification
    console.log(`[Notification] Admin notification:`, payload);
  } catch (error) {
    console.error("Error sending admin notification:", error);
  }
}

/**
 * Notify about new e-book
 */
export async function notifyNewEbook(ebookId: number): Promise<void> {
  try {
    const ebook = await db.getEbookById(ebookId);
    if (!ebook) return;

    await broadcastNotification({
      title: "📚 Novo E-book Disponível!",
      body: `"${ebook.title}" por ${ebook.author} já está disponível na loja.`,
      data: {
        type: "new_ebook",
        ebookId: ebookId.toString(),
      },
    });
  } catch (error) {
    console.error("Error notifying new ebook:", error);
  }
}

/**
 * Notify about payment confirmation
 */
export async function notifyPaymentConfirmed(purchaseId: number): Promise<void> {
  try {
    const purchase = await db.getPurchaseById(purchaseId);
    if (!purchase) return;

    const ebook = await db.getEbookById(purchase.ebookId);
    if (!ebook) return;

    await sendUserNotification(purchase.userId, {
      title: "✅ Pagamento Confirmado!",
      body: `Seu pagamento por "${ebook.title}" foi confirmado. Aproveite a leitura!`,
      data: {
        type: "payment_confirmed",
        purchaseId: purchaseId.toString(),
        ebookId: purchase.ebookId.toString(),
      },
    });
  } catch (error) {
    console.error("Error notifying payment confirmation:", error);
  }
}

/**
 * Notify admin about new sale
 */
export async function notifyAdminNewSale(purchaseId: number): Promise<void> {
  try {
    const purchase = await db.getPurchaseById(purchaseId);
    if (!purchase) return;

    const ebook = await db.getEbookById(purchase.ebookId);
    if (!ebook) return;

    await sendAdminNotification({
      title: "💰 Nova Venda!",
      body: `Novo e-book "${ebook.title}" vendido por R$ ${(purchase.price / 100).toFixed(2)}`,
      data: {
        type: "new_sale",
        purchaseId: purchaseId.toString(),
        ebookId: purchase.ebookId.toString(),
      },
    });
  } catch (error) {
    console.error("Error notifying admin of new sale:", error);
  }
}

/**
 * Notify user about abandoned cart
 */
export async function notifyAbandonedCart(userId: number, ebookId: number): Promise<void> {
  try {
    const ebook = await db.getEbookById(ebookId);
    if (!ebook) return;

    await sendUserNotification(userId, {
      title: "🛒 Você deixou um e-book no carrinho",
      body: `Não perca "${ebook.title}"! Complete sua compra agora.`,
      data: {
        type: "abandoned_cart",
        ebookId: ebookId.toString(),
      },
    });
  } catch (error) {
    console.error("Error notifying abandoned cart:", error);
  }
}

/**
 * Notify admin about payment received
 */
export async function notifyAdminPaymentReceived(purchaseId: number): Promise<void> {
  try {
    const purchase = await db.getPurchaseById(purchaseId);
    if (!purchase) return;

    const ebook = await db.getEbookById(purchase.ebookId);
    if (!ebook) return;

    await sendAdminNotification({
      title: "💳 Pagamento Recebido!",
      body: `Pagamento de R$ ${(purchase.price / 100).toFixed(2)} recebido por "${ebook.title}"`,
      data: {
        type: "payment_received",
        purchaseId: purchaseId.toString(),
        paymentMethod: purchase.paymentMethod,
      },
    });
  } catch (error) {
    console.error("Error notifying admin of payment received:", error);
  }
}
