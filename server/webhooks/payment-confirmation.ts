import { Router, Request, Response } from 'express';
import { db } from '../db';
import { orders, orderItems, users } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';

const router = Router();

/**
 * Payment Confirmation Webhook
 * Handles payment status updates from PagSeguro and Stripe
 */

interface PaymentConfirmationPayload {
  transactionId: string;
  orderId: string;
  status: 'approved' | 'pending' | 'failed' | 'refunded';
  amount: number;
  provider: 'pagseguro' | 'stripe';
  timestamp: string;
}

/**
 * PagSeguro Webhook Handler
 * POST /webhooks/pagseguro/payment-confirmation
 */
router.post('/pagseguro/payment-confirmation', async (req: Request, res: Response) => {
  try {
    const { reference_id, status, gross_amount, id } = req.body;

    // Map PagSeguro status to our status
    const statusMap: Record<string, string> = {
      APPROVED: 'approved',
      PENDING: 'pending',
      DECLINED: 'failed',
      REFUNDED: 'refunded',
    };

    const payload: PaymentConfirmationPayload = {
      transactionId: id,
      orderId: reference_id,
      status: statusMap[status] as any,
      amount: gross_amount,
      provider: 'pagseguro',
      timestamp: new Date().toISOString(),
    };

    await handlePaymentConfirmation(payload);
    res.json({ success: true });
  } catch (error) {
    console.error('PagSeguro webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

/**
 * Stripe Webhook Handler
 * POST /webhooks/stripe/payment-confirmation
 */
router.post('/stripe/payment-confirmation', async (req: Request, res: Response) => {
  try {
    const { data } = req.body;
    const { object } = data;

    if (object.object === 'payment_intent') {
      const statusMap: Record<string, string> = {
        succeeded: 'approved',
        processing: 'pending',
        requires_payment_method: 'pending',
        requires_action: 'pending',
        requires_confirmation: 'pending',
        canceled: 'failed',
      };

      const payload: PaymentConfirmationPayload = {
        transactionId: object.id,
        orderId: object.metadata.order_id,
        status: statusMap[object.status] as any,
        amount: object.amount,
        provider: 'stripe',
        timestamp: new Date().toISOString(),
      };

      await handlePaymentConfirmation(payload);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Stripe webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

/**
 * Main payment confirmation handler
 */
async function handlePaymentConfirmation(payload: PaymentConfirmationPayload) {
  try {
    // Update order status
    const order = await db
      .select()
      .from(orders)
      .where(eq(orders.id, payload.orderId))
      .limit(1);

    if (!order || order.length === 0) {
      console.error(`Order not found: ${payload.orderId}`);
      return;
    }

    // Update order with payment status
    await db
      .update(orders)
      .set({
        status: payload.status === 'approved' ? 'completed' : 'pending',
        transactionId: payload.transactionId,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, payload.orderId));

    // If payment approved, grant access to e-books
    if (payload.status === 'approved') {
      const orderData = order[0];
      
      // Get user info
      const user = await db
        .select()
        .from(users)
        .where(eq(users.id, orderData.userId))
        .limit(1);

      if (user && user.length > 0) {
        // Send confirmation email
        await sendPaymentConfirmationEmail(
          user[0].email,
          user[0].name,
          orderData.id,
          payload.amount
        );

        // Log successful payment
        console.log(`Payment confirmed for order ${orderData.id}`);
      }
    }

    // If payment failed, notify user
    if (payload.status === 'failed') {
      const orderData = order[0];
      const user = await db
        .select()
        .from(users)
        .where(eq(users.id, orderData.userId))
        .limit(1);

      if (user && user.length > 0) {
        await sendPaymentFailedEmail(
          user[0].email,
          user[0].name,
          orderData.id
        );
      }
    }
  } catch (error) {
    console.error('Error handling payment confirmation:', error);
  }
}

/**
 * Send payment confirmation email
 */
async function sendPaymentConfirmationEmail(
  email: string,
  name: string,
  orderId: string,
  amount: number
) {
  try {
    // TODO: Integrate with email service
    console.log(`Sending confirmation email to ${email} for order ${orderId}`);
    
    // Email template
    const emailContent = `
      <h1>Pagamento Confirmado! ✅</h1>
      <p>Olá ${name},</p>
      <p>Seu pagamento foi confirmado com sucesso!</p>
      <p>Número do Pedido: ${orderId}</p>
      <p>Valor: R$ ${(amount / 100).toFixed(2)}</p>
      <p>Você já pode acessar seus e-books na biblioteca.</p>
    `;

    // Send email via configured service
    // await emailService.send(email, 'Pagamento Confirmado', emailContent);
  } catch (error) {
    console.error('Error sending confirmation email:', error);
  }
}

/**
 * Send payment failed email
 */
async function sendPaymentFailedEmail(
  email: string,
  name: string,
  orderId: string
) {
  try {
    // TODO: Integrate with email service
    console.log(`Sending failed payment email to ${email} for order ${orderId}`);
    
    // Email template
    const emailContent = `
      <h1>Pagamento Não Aprovado ❌</h1>
      <p>Olá ${name},</p>
      <p>Infelizmente seu pagamento não foi aprovado.</p>
      <p>Número do Pedido: ${orderId}</p>
      <p>Por favor, tente novamente ou entre em contato com nosso suporte.</p>
    `;

    // Send email via configured service
    // await emailService.send(email, 'Pagamento Não Aprovado', emailContent);
  } catch (error) {
    console.error('Error sending failed payment email:', error);
  }
}

export default router;
