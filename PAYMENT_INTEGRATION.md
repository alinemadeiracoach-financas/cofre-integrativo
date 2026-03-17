# Integração de Pagamento - E-book Reader

Este documento descreve como integrar os gateways de pagamento PagSeguro e Mercado Pago no aplicativo E-book Reader.

## Visão Geral

O aplicativo suporta dois gateways de pagamento:

1. **PagSeguro** - Cartão de crédito, débito, boleto e mais
2. **Mercado Pago** - Cartão, Pix, boleto e carteira digital

## Arquitetura

```
app/checkout/[id].tsx          ← Tela de checkout do usuário
    ↓
server/routers.ts             ← API tRPC para criar compras
    ↓
server/payment/config.ts      ← Configuração dos gateways
server/payment/pagseguro.ts   ← Integração PagSeguro
server/payment/mercadopago.ts ← Integração Mercado Pago
    ↓
drizzle/schema.ts             ← Tabela de purchases
```

## Configuração

### 1. Obter Credenciais

#### PagSeguro

1. Acesse https://pagseguro.uol.com.br (produção) ou https://sandbox.pagseguro.uol.com.br (testes)
2. Faça login ou crie uma conta
3. Vá para **Configurações** → **Integração**
4. Copie seu **Email** e **Token**

#### Mercado Pago

1. Acesse https://www.mercadopago.com.br/developers/pt-BR
2. Faça login ou crie uma conta
3. Vá para **Credenciais** na seção de Aplicações
4. Copie seu **Access Token** e **Public Key**

### 2. Adicionar Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```bash
# PagSeguro
PAGSEGURO_EMAIL=seu_email@exemplo.com
PAGSEGURO_TOKEN=seu_token_pagseguro
PAGSEGURO_WEBHOOK_URL=https://seu-dominio.com/webhooks/pagseguro

# Mercado Pago
MERCADOPAGO_ACCESS_TOKEN=APP_seu_access_token
MERCADOPAGO_PUBLIC_KEY=sua_public_key
MERCADOPAGO_WEBHOOK_URL=https://seu-dominio.com/webhooks/mercadopago
```

### 3. Validar Configuração

Execute este comando para verificar se as credenciais estão corretas:

```bash
npm run check-payment-config
```

## Fluxo de Pagamento

### Usuário

1. Usuário clica em "Comprar Agora" na tela de detalhes do e-book
2. É redirecionado para `/checkout/[id]`
3. Seleciona o método de pagamento (PagSeguro ou Mercado Pago)
4. Clica em "Pagar"
5. É redirecionado para o gateway de pagamento
6. Completa o pagamento
7. É redirecionado de volta para o app
8. Compra é registrada no banco de dados
9. Usuário pode acessar o e-book imediatamente

### Backend

1. Usuário clica em "Pagar" no checkout
2. App chama `purchases.create` mutation
3. Backend cria um registro de compra com status "pending"
4. Gateway de pagamento processa o pagamento
5. Gateway envia notificação (webhook) para o backend
6. Backend verifica o pagamento e atualiza o status para "completed"
7. Usuário recebe acesso ao e-book

## Webhooks

Os webhooks permitem que os gateways de pagamento notifiquem o backend sobre mudanças de status.

### PagSeguro Webhook

Endpoint: `POST /api/webhooks/pagseguro`

Recebe notificações de:
- Pagamento aprovado
- Pagamento pendente
- Pagamento devolvido
- Pagamento cancelado

### Mercado Pago Webhook

Endpoint: `POST /api/webhooks/mercadopago`

Recebe notificações de:
- Pagamento aprovado
- Pagamento rejeitado
- Pagamento pendente
- Reembolso processado

## Testes

### Ambiente de Sandbox

Para testar sem usar dinheiro real, use as credenciais de sandbox:

**PagSeguro Sandbox:**
- Email: seu_email_sandbox@sandbox.pagseguro.com.br
- URL: https://sandbox.pagseguro.uol.com.br

**Mercado Pago Sandbox:**
- Access Token: TEST_seu_access_token
- URL: https://api.sandbox.mercadopago.com

### Números de Teste

#### PagSeguro
- Cartão de crédito: 4111111111111111
- Validade: 12/2025
- CVV: 123

#### Mercado Pago
- Cartão de crédito: 4111111111111111
- Validade: 12/2025
- CVV: 123

## Implementação Futura

As seguintes funcionalidades podem ser adicionadas:

1. **Múltiplas Moedas** - Suporte a USD, EUR, etc.
2. **Parcelamento** - Permitir pagamentos em parcelas
3. **Carteira Digital** - Integração com Apple Pay e Google Pay
4. **Reembolsos** - Interface para processar reembolsos
5. **Relatórios** - Dashboard com estatísticas de vendas
6. **Webhooks Avançados** - Notificações por email, SMS, push

## Troubleshooting

### Erro: "Invalid payment method"

Verifique se o método de pagamento está configurado corretamente em `app.config.ts`.

### Erro: "Webhook not verified"

Certifique-se de que a URL do webhook está acessível publicamente e que o certificado SSL é válido.

### Erro: "Payment not found"

O pagamento pode não ter sido processado. Verifique o status no painel do gateway.

## Referências

- [Documentação PagSeguro](https://dev.pagseguro.uol.com.br/docs)
- [Documentação Mercado Pago](https://www.mercadopago.com.br/developers/pt-BR/docs)
- [Código de Integração](./server/payment/)
