/**
 * Payment Gateway Configuration
 * 
 * This file contains the configuration for PagSeguro and Mercado Pago integrations.
 * Add your API credentials to environment variables before using.
 */

export const paymentConfig = {
  pagseguro: {
    // PagSeguro API endpoints
    sandboxUrl: "https://sandbox.pagseguro.uol.com.br/v2",
    productionUrl: "https://ws.pagseguro.uol.com.br/v2",
    
    // Get from environment variables
    email: process.env.PAGSEGURO_EMAIL || "",
    token: process.env.PAGSEGURO_TOKEN || "",
    
    // Webhook configuration
    notificationUrl: process.env.PAGSEGURO_WEBHOOK_URL || "",
    
    // Use sandbox for development
    isDevelopment: process.env.NODE_ENV === "development",
  },
  
  mercadopago: {
    // Mercado Pago API endpoints
    sandboxUrl: "https://api.sandbox.mercadopago.com",
    productionUrl: "https://api.mercadopago.com",
    
    // Get from environment variables
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || "",
    publicKey: process.env.MERCADOPAGO_PUBLIC_KEY || "",
    
    // Webhook configuration
    webhookUrl: process.env.MERCADOPAGO_WEBHOOK_URL || "",
    
    // Use sandbox for development
    isDevelopment: process.env.NODE_ENV === "development",
  },
};

/**
 * Get the appropriate API URL based on environment
 */
export function getPagSeguroUrl(): string {
  return paymentConfig.pagseguro.isDevelopment
    ? paymentConfig.pagseguro.sandboxUrl
    : paymentConfig.pagseguro.productionUrl;
}

export function getMercadoPagoUrl(): string {
  return paymentConfig.mercadopago.isDevelopment
    ? paymentConfig.mercadopago.sandboxUrl
    : paymentConfig.mercadopago.productionUrl;
}

/**
 * Validate payment configuration
 */
export function validatePaymentConfig(): {
  pagseguro: boolean;
  mercadopago: boolean;
} {
  return {
    pagseguro: !!(paymentConfig.pagseguro.email && paymentConfig.pagseguro.token),
    mercadopago: !!paymentConfig.mercadopago.accessToken,
  };
}
