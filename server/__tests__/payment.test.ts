import { describe, it, expect, beforeAll } from "vitest";
import { validatePaymentConfig } from "../payment/config";
import { paymentConfig } from "../payment/config";

describe("Payment Configuration", () => {
  it("should validate payment credentials are configured", () => {
    const validation = validatePaymentConfig();
    
    // At least one payment method should be configured
    const hasPaymentMethod = validation.pagseguro || validation.mercadopago;
    expect(hasPaymentMethod).toBe(true);
  });

  it("should have PagSeguro credentials if configured", () => {
    if (paymentConfig.pagseguro.email && paymentConfig.pagseguro.token) {
      expect(paymentConfig.pagseguro.email).toBeTruthy();
      expect(paymentConfig.pagseguro.token).toBeTruthy();
      expect(paymentConfig.pagseguro.email).toMatch(/.+@.+\..+/); // Basic email validation
    }
  });

  it("should have Mercado Pago credentials if configured", () => {
    if (paymentConfig.mercadopago.accessToken) {
      expect(paymentConfig.mercadopago.accessToken).toBeTruthy();
      expect(paymentConfig.mercadopago.accessToken.length).toBeGreaterThan(10);
    }
  });

  it("should have correct API URLs", () => {
    expect(paymentConfig.pagseguro.sandboxUrl).toContain("sandbox.pagseguro");
    expect(paymentConfig.pagseguro.productionUrl).toContain("ws.pagseguro");
    expect(paymentConfig.mercadopago.sandboxUrl).toContain("sandbox.mercadopago");
    expect(paymentConfig.mercadopago.productionUrl).toContain("api.mercadopago");
  });
});
