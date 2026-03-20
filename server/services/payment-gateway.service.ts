import axios from 'axios';

/**
 * Payment Gateway Service
 * Handles integration with PagSeguro and Stripe
 */

interface PaymentRequest {
  amount: number; // in cents
  description: string;
  customerEmail: string;
  customerName: string;
  orderId: string;
  paymentMethod: 'credit_card' | 'pix' | 'boleto';
}

interface PaymentResponse {
  success: boolean;
  transactionId: string;
  status: 'pending' | 'approved' | 'failed';
  message: string;
}

// PagSeguro Integration
export class PagSeguroService {
  private apiKey = process.env.PAGSEGURO_API_KEY;
  private baseUrl = 'https://api.pagseguro.com/charges';

  async processPayment(payment: PaymentRequest): Promise<PaymentResponse> {
    try {
      const response = await axios.post(
        `${this.baseUrl}`,
        {
          reference_id: payment.orderId,
          amount: payment.amount,
          description: payment.description,
          customer: {
            name: payment.customerName,
            email: payment.customerEmail,
          },
          payment_method: {
            type: payment.paymentMethod === 'credit_card' ? 'CREDIT_CARD' : payment.paymentMethod.toUpperCase(),
          },
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: response.data.status === 'APPROVED',
        transactionId: response.data.id,
        status: response.data.status === 'APPROVED' ? 'approved' : 'pending',
        message: response.data.status,
      };
    } catch (error) {
      console.error('PagSeguro payment error:', error);
      return {
        success: false,
        transactionId: '',
        status: 'failed',
        message: 'Erro ao processar pagamento',
      };
    }
  }

  async getTransactionStatus(transactionId: string): Promise<string> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/${transactionId}`,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
          },
        }
      );
      return response.data.status;
    } catch (error) {
      console.error('Error fetching transaction status:', error);
      return 'UNKNOWN';
    }
  }
}

// Stripe Integration
export class StripeService {
  private apiKey = process.env.STRIPE_API_KEY;
  private baseUrl = 'https://api.stripe.com/v1';

  async processPayment(payment: PaymentRequest): Promise<PaymentResponse> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/payment_intents`,
        {
          amount: payment.amount,
          currency: 'brl',
          description: payment.description,
          metadata: {
            order_id: payment.orderId,
            customer_name: payment.customerName,
            customer_email: payment.customerEmail,
          },
          payment_method_types: ['card', 'boleto'],
        },
        {
          auth: {
            username: this.apiKey,
            password: '',
          },
        }
      );

      return {
        success: response.data.status === 'succeeded',
        transactionId: response.data.id,
        status: response.data.status === 'succeeded' ? 'approved' : 'pending',
        message: response.data.status,
      };
    } catch (error) {
      console.error('Stripe payment error:', error);
      return {
        success: false,
        transactionId: '',
        status: 'failed',
        message: 'Erro ao processar pagamento',
      };
    }
  }

  async getPaymentIntentStatus(paymentIntentId: string): Promise<string> {
    try {
      const response = await axios.get(
        `${this.baseUrl}/payment_intents/${paymentIntentId}`,
        {
          auth: {
            username: this.apiKey,
            password: '',
          },
        }
      );
      return response.data.status;
    } catch (error) {
      console.error('Error fetching payment intent status:', error);
      return 'unknown';
    }
  }
}

// Factory for payment gateway selection
export class PaymentGatewayFactory {
  static getGateway(provider: 'pagseguro' | 'stripe') {
    if (provider === 'pagseguro') {
      return new PagSeguroService();
    } else if (provider === 'stripe') {
      return new StripeService();
    }
    throw new Error('Unknown payment provider');
  }
}
