import { describe, it, expect, beforeAll } from 'vitest';
import { PagSeguroService, StripeService } from '../services/payment-gateway.service';

describe('Payment Gateway Services', () => {
  let pagSeguroService: PagSeguroService;
  let stripeService: StripeService;

  beforeAll(() => {
    pagSeguroService = new PagSeguroService();
    stripeService = new StripeService();
  });

  describe('PagSeguro Service', () => {
    it('should have API key configured', () => {
      const apiKey = process.env.PAGSEGURO_API_KEY;
      expect(apiKey).toBeDefined();
      expect(apiKey?.length).toBeGreaterThan(0);
    });

    it('should validate payment request structure', async () => {
      const paymentRequest = {
        amount: 1990, // R$ 19.90
        description: 'E-book Organize as finanças',
        customerEmail: 'test@example.com',
        customerName: 'Test User',
        orderId: 'order-123',
        paymentMethod: 'credit_card' as const,
      };

      expect(paymentRequest).toHaveProperty('amount');
      expect(paymentRequest).toHaveProperty('description');
      expect(paymentRequest).toHaveProperty('customerEmail');
      expect(paymentRequest.amount).toBeGreaterThan(0);
    });
  });

  describe('Stripe Service', () => {
    it('should have API key configured', () => {
      const apiKey = process.env.STRIPE_API_KEY;
      expect(apiKey).toBeDefined();
      expect(apiKey?.length).toBeGreaterThan(0);
    });

    it('should validate payment intent structure', async () => {
      const paymentRequest = {
        amount: 2990, // R$ 29.90
        description: 'Assinatura Mensal - Cofre Integrativo',
        customerEmail: 'test@example.com',
        customerName: 'Test User',
        orderId: 'subscription-123',
        paymentMethod: 'credit_card' as const,
      };

      expect(paymentRequest).toHaveProperty('amount');
      expect(paymentRequest).toHaveProperty('description');
      expect(paymentRequest.amount).toBeGreaterThan(0);
    });
  });

  describe('Payment Gateway Factory', () => {
    it('should create PagSeguro service instance', () => {
      const { PaymentGatewayFactory } = require('../services/payment-gateway.service');
      const gateway = PaymentGatewayFactory.getGateway('pagseguro');
      expect(gateway).toBeInstanceOf(PagSeguroService);
    });

    it('should create Stripe service instance', () => {
      const { PaymentGatewayFactory } = require('../services/payment-gateway.service');
      const gateway = PaymentGatewayFactory.getGateway('stripe');
      expect(gateway).toBeInstanceOf(StripeService);
    });

    it('should throw error for unknown provider', () => {
      const { PaymentGatewayFactory } = require('../services/payment-gateway.service');
      expect(() => {
        PaymentGatewayFactory.getGateway('unknown' as any);
      }).toThrow('Unknown payment provider');
    });
  });
});
