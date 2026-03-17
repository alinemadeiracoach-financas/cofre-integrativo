/**
 * Webhook Configuration
 * 
 * Configure webhook URLs and settings for payment gateways
 */

export const webhookConfig = {
  pagseguro: {
    // Webhook endpoint: POST /api/webhooks/pagseguro
    // Configure this URL in your PagSeguro account settings
    endpoint: process.env.PAGSEGURO_WEBHOOK_URL || "/api/webhooks/pagseguro",
    
    // Events to listen for
    events: ["transaction"],
  },
  
  mercadopago: {
    // Webhook endpoint: POST /api/webhooks/mercadopago
    // Configure this URL in your Mercado Pago account settings
    endpoint: process.env.MERCADOPAGO_WEBHOOK_URL || "/api/webhooks/mercadopago",
    
    // Events to listen for
    events: ["payment"],
  },
};

/**
 * Get the full webhook URL for a gateway
 */
export function getWebhookUrl(gateway: "pagseguro" | "mercadopago"): string {
  const baseUrl = process.env.WEBHOOK_BASE_URL || "https://your-domain.com";
  const endpoint = webhookConfig[gateway].endpoint;
  return `${baseUrl}${endpoint}`;
}

/**
 * Webhook setup instructions
 */
export const webhookSetupInstructions = {
  pagseguro: `
1. Go to https://pagseguro.uol.com.br/
2. Login to your account
3. Go to Settings > Notifications > Preferences
4. Set the notification URL to: ${getWebhookUrl("pagseguro")}
5. Select "Transaction" as the notification type
6. Save the configuration
  `,
  
  mercadopago: `
1. Go to https://www.mercadopago.com.br/
2. Login to your account
3. Go to Settings > Webhooks
4. Add a new webhook with URL: ${getWebhookUrl("mercadopago")}
5. Select "Payment" as the event type
6. Save the configuration
  `,
};
