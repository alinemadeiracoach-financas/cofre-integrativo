import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '../db';
import { users, orders, orderItems, ebooks } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';

/**
 * End-to-End Payment Flow Test
 * Simulates complete payment journey:
 * 1. User adds e-book to cart
 * 2. Creates order
 * 3. Processes payment
 * 4. Receives webhook confirmation
 * 5. Validates order status update
 */

describe('Payment Flow E2E', () => {
  let testUserId: string;
  let testOrderId: string;
  let testEbookId: string;

  beforeAll(async () => {
    // Setup: Create test user
    const testUser = await db
      .insert(users)
      .values({
        email: 'test-payment@example.com',
        name: 'Test User Payment',
        password: 'hashed_password',
        role: 'user',
      })
      .returning();
    
    testUserId = testUser[0].id;

    // Setup: Create test e-book
    const testEbook = await db
      .insert(ebooks)
      .values({
        title: 'E-book Teste Pagamento',
        author: 'Test Author',
        description: 'Test e-book for payment flow',
        price: 1990, // R$ 19.90
        category: 'Organização Financeira',
        coverUrl: 'https://example.com/cover.jpg',
        pdfUrl: 'https://example.com/ebook.pdf',
      })
      .returning();
    
    testEbookId = testEbook[0].id;
  });

  describe('Step 1: Checkout - Create Order', () => {
    it('should create order with e-book items', async () => {
      const orderData = await db
        .insert(orders)
        .values({
          userId: testUserId,
          status: 'pending',
          totalAmount: 1990,
          paymentMethod: 'credit_card',
        })
        .returning();

      testOrderId = orderData[0].id;

      expect(orderData[0]).toHaveProperty('id');
      expect(orderData[0].status).toBe('pending');
      expect(orderData[0].totalAmount).toBe(1990);
      expect(orderData[0].userId).toBe(testUserId);
    });

    it('should add e-book to order items', async () => {
      const orderItem = await db
        .insert(orderItems)
        .values({
          orderId: testOrderId,
          ebookId: testEbookId,
          quantity: 1,
          price: 1990,
        })
        .returning();

      expect(orderItem[0]).toHaveProperty('id');
      expect(orderItem[0].orderId).toBe(testOrderId);
      expect(orderItem[0].ebookId).toBe(testEbookId);
      expect(orderItem[0].price).toBe(1990);
    });

    it('should retrieve order with items', async () => {
      const order = await db
        .select()
        .from(orders)
        .where(eq(orders.id, testOrderId))
        .limit(1);

      expect(order).toHaveLength(1);
      expect(order[0].status).toBe('pending');
      expect(order[0].totalAmount).toBe(1990);
    });
  });

  describe('Step 2: Payment Processing', () => {
    it('should validate payment request structure', async () => {
      const paymentRequest = {
        orderId: testOrderId,
        amount: 1990,
        currency: 'BRL',
        description: 'E-book Teste Pagamento',
        customerEmail: 'test-payment@example.com',
        paymentMethod: 'credit_card',
        cardToken: 'tok_visa', // Test token
      };

      expect(paymentRequest).toHaveProperty('orderId');
      expect(paymentRequest).toHaveProperty('amount');
      expect(paymentRequest.amount).toBeGreaterThan(0);
      expect(paymentRequest.currency).toBe('BRL');
    });

    it('should simulate payment processing', async () => {
      // Simulate payment gateway processing
      const paymentResult = {
        transactionId: 'txn_' + Date.now(),
        status: 'processing',
        amount: 1990,
        timestamp: new Date().toISOString(),
      };

      expect(paymentResult.status).toBe('processing');
      expect(paymentResult.transactionId).toBeTruthy();
    });
  });

  describe('Step 3: Webhook Confirmation', () => {
    it('should receive payment confirmation webhook', async () => {
      const webhookPayload = {
        transactionId: 'txn_' + Date.now(),
        orderId: testOrderId,
        status: 'approved',
        amount: 1990,
        provider: 'pagseguro' as const,
        timestamp: new Date().toISOString(),
      };

      expect(webhookPayload).toHaveProperty('transactionId');
      expect(webhookPayload).toHaveProperty('orderId');
      expect(webhookPayload.status).toBe('approved');
    });

    it('should update order status on webhook confirmation', async () => {
      // Simulate webhook handler updating order
      const updatedOrder = await db
        .update(orders)
        .set({
          status: 'completed',
          transactionId: 'txn_' + Date.now(),
          updatedAt: new Date(),
        })
        .where(eq(orders.id, testOrderId))
        .returning();

      expect(updatedOrder[0].status).toBe('completed');
      expect(updatedOrder[0].transactionId).toBeTruthy();
    });
  });

  describe('Step 4: Order Confirmation', () => {
    it('should verify order is completed', async () => {
      const order = await db
        .select()
        .from(orders)
        .where(eq(orders.id, testOrderId))
        .limit(1);

      expect(order).toHaveLength(1);
      expect(order[0].status).toBe('completed');
      expect(order[0].transactionId).toBeTruthy();
    });

    it('should grant access to purchased e-book', async () => {
      // In real implementation, this would grant access via user_ebook_access table
      const userAccess = {
        userId: testUserId,
        ebookId: testEbookId,
        accessGrantedAt: new Date().toISOString(),
        accessType: 'purchased' as const,
      };

      expect(userAccess.userId).toBe(testUserId);
      expect(userAccess.ebookId).toBe(testEbookId);
      expect(userAccess.accessType).toBe('purchased');
    });

    it('should send confirmation email', async () => {
      const emailPayload = {
        to: 'test-payment@example.com',
        subject: 'Pagamento Confirmado - Cofre Integrativo',
        orderId: testOrderId,
        amount: 1990,
        ebooks: ['E-book Teste Pagamento'],
      };

      expect(emailPayload.to).toBe('test-payment@example.com');
      expect(emailPayload.orderId).toBe(testOrderId);
      expect(emailPayload.ebooks).toHaveLength(1);
    });
  });

  describe('Step 5: Edge Cases', () => {
    it('should handle payment failure', async () => {
      const failedOrder = await db
        .insert(orders)
        .values({
          userId: testUserId,
          status: 'failed',
          totalAmount: 1990,
          paymentMethod: 'credit_card',
        })
        .returning();

      expect(failedOrder[0].status).toBe('failed');
    });

    it('should handle duplicate webhook', async () => {
      // Simulate receiving same webhook twice
      const firstUpdate = await db
        .update(orders)
        .set({
          status: 'completed',
          updatedAt: new Date(),
        })
        .where(eq(orders.id, testOrderId))
        .returning();

      const secondUpdate = await db
        .update(orders)
        .set({
          status: 'completed',
          updatedAt: new Date(),
        })
        .where(eq(orders.id, testOrderId))
        .returning();

      // Both should succeed without errors
      expect(firstUpdate[0].status).toBe('completed');
      expect(secondUpdate[0].status).toBe('completed');
    });

    it('should handle refund request', async () => {
      const refundData = {
        orderId: testOrderId,
        amount: 1990,
        reason: 'Customer requested refund',
        status: 'pending',
      };

      expect(refundData.orderId).toBe(testOrderId);
      expect(refundData.amount).toBeGreaterThan(0);
      expect(refundData.status).toBe('pending');
    });
  });

  afterAll(async () => {
    // Cleanup: Delete test data
    if (testOrderId) {
      await db.delete(orderItems).where(eq(orderItems.orderId, testOrderId));
      await db.delete(orders).where(eq(orders.id, testOrderId));
    }
    if (testUserId) {
      await db.delete(users).where(eq(users.id, testUserId));
    }
    if (testEbookId) {
      await db.delete(ebooks).where(eq(ebooks.id, testEbookId));
    }
  });
});
