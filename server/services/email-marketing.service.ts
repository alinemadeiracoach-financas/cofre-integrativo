import nodemailer from 'nodemailer';

/**
 * Email Marketing Service
 * Handles automated email campaigns
 */

interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

interface EmailCampaign {
  id: string;
  name: string;
  type: 'welcome' | 'reminder' | 'promotion' | 'abandoned_cart' | 'birthday';
  recipients: string[];
  template: EmailTemplate;
  scheduledAt?: Date;
  status: 'draft' | 'scheduled' | 'sent' | 'failed';
}

export class EmailMarketingService {
  private transporter: nodemailer.Transporter;
  private fromEmail = process.env.EMAIL_FROM || 'noreply@cofreintegrativo.com';

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }

  /**
   * Welcome email template
   */
  getWelcomeTemplate(userName: string, couponCode: string): EmailTemplate {
    return {
      subject: 'Bem-vinda ao Cofre Integrativo! 💎',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #0B0B0B 0%, #1a1a1a 100%); padding: 40px; text-align: center; color: #C6A756;">
            <h1 style="margin: 0; font-size: 32px;">Bem-vinda, ${userName}!</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Sua jornada de transformação financeira começa agora</p>
          </div>
          
          <div style="padding: 40px; background: #F3E8E2;">
            <h2 style="color: #0B0B0B; margin-top: 0;">Você recebeu um presente especial 🎁</h2>
            <p style="color: #333; line-height: 1.6;">
              Como boas-vindas, use o cupom <strong style="color: #C6A756;">${couponCode}</strong> para 
              ganhar <strong>20% de desconto</strong> em sua primeira compra!
            </p>
            
            <div style="background: #0B0B0B; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
              <p style="color: #C6A756; font-size: 24px; margin: 0; font-weight: bold;">${couponCode}</p>
            </div>
            
            <h3 style="color: #0B0B0B; margin-top: 30px;">O que você pode acessar:</h3>
            <ul style="color: #333; line-height: 1.8;">
              <li>📚 5 e-books sobre finanças integrativas</li>
              <li>🎯 3 jornadas guiadas de transformação</li>
              <li>💎 Conteúdos exclusivos e atualizações</li>
              <li>👥 Comunidade de mulheres empreendedoras</li>
            </ul>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="https://cofreintegrativo.com/app" style="background: #C6A756; color: #0B0B0B; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                Explorar Biblioteca
              </a>
            </div>
          </div>
          
          <div style="background: #0B0B0B; padding: 20px; text-align: center; color: #C6A756; font-size: 12px;">
            <p style="margin: 0;">© 2026 Cofre Integrativo. Todos os direitos reservados.</p>
          </div>
        </div>
      `,
      text: `Bem-vinda ao Cofre Integrativo!\n\nUse o cupom ${couponCode} para ganhar 20% de desconto em sua primeira compra.\n\nExplore nossa biblioteca de e-books sobre finanças integrativas.`,
    };
  }

  /**
   * Reminder email template
   */
  getReminderTemplate(userName: string, ebookTitle: string): EmailTemplate {
    return {
      subject: `Você começou a ler "${ebookTitle}" 📖`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #F3E8E2; padding: 40px; border-left: 4px solid #C6A756;">
            <h2 style="color: #0B0B0B; margin-top: 0;">Olá ${userName}!</h2>
            <p style="color: #333; line-height: 1.6;">
              Notamos que você começou a ler <strong>"${ebookTitle}"</strong> mas ainda não terminou. 
              Que tal continuar sua jornada de transformação?
            </p>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="https://cofreintegrativo.com/app/reader" style="background: #C6A756; color: #0B0B0B; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                Continuar Lendo
              </a>
            </div>
          </div>
        </div>
      `,
      text: `Olá ${userName}!\n\nVocê começou a ler "${ebookTitle}" mas ainda não terminou. Que tal continuar sua jornada?`,
    };
  }

  /**
   * Promotion email template
   */
  getPromotionTemplate(userName: string, discount: number, endDate: string): EmailTemplate {
    return {
      subject: `🎉 Promoção Especial: ${discount}% de Desconto!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #8B1E2D 0%, #C6A756 100%); padding: 40px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 36px;">🎉 ${discount}% OFF!</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Oferta limitada até ${endDate}</p>
          </div>
          
          <div style="padding: 40px; background: #F3E8E2;">
            <p style="color: #333; line-height: 1.6;">
              Olá ${userName}, temos uma oferta especial para você! 
              Aproveite <strong>${discount}% de desconto</strong> em todos os e-books e planos de assinatura.
            </p>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="https://cofreintegrativo.com/app/pricing" style="background: #8B1E2D; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                Ver Promoção
              </a>
            </div>
            
            <p style="color: #666; font-size: 12px; margin-top: 20px; text-align: center;">
              Válido até ${endDate}. Não perca!
            </p>
          </div>
        </div>
      `,
      text: `${discount}% OFF em todos os e-books e planos!\n\nOferta válida até ${endDate}.\n\nAproveite agora!`,
    };
  }

  /**
   * Send email
   */
  async sendEmail(to: string, template: EmailTemplate): Promise<boolean> {
    try {
      await this.transporter.sendMail({
        from: this.fromEmail,
        to,
        subject: template.subject,
        html: template.html,
        text: template.text,
      });
      return true;
    } catch (error) {
      console.error('Error sending email:', error);
      return false;
    }
  }

  /**
   * Send bulk emails
   */
  async sendBulkEmails(recipients: string[], template: EmailTemplate): Promise<number> {
    let successCount = 0;
    for (const recipient of recipients) {
      const success = await this.sendEmail(recipient, template);
      if (success) successCount++;
    }
    return successCount;
  }

  /**
   * Send welcome email with coupon
   */
  async sendWelcomeEmail(email: string, name: string, couponCode: string): Promise<boolean> {
    const template = this.getWelcomeTemplate(name, couponCode);
    return this.sendEmail(email, template);
  }

  /**
   * Send reading reminder
   */
  async sendReadingReminder(email: string, name: string, ebookTitle: string): Promise<boolean> {
    const template = this.getReminderTemplate(name, ebookTitle);
    return this.sendEmail(email, template);
  }

  /**
   * Send promotion email
   */
  async sendPromotionEmail(
    email: string,
    name: string,
    discount: number,
    endDate: string
  ): Promise<boolean> {
    const template = this.getPromotionTemplate(name, discount, endDate);
    return this.sendEmail(email, template);
  }

  /**
   * Schedule campaign
   */
  async scheduleCampaign(campaign: EmailCampaign): Promise<boolean> {
    try {
      if (campaign.scheduledAt && campaign.scheduledAt > new Date()) {
        // Schedule for later
        const delayMs = campaign.scheduledAt.getTime() - Date.now();
        setTimeout(() => {
          this.sendBulkEmails(campaign.recipients, campaign.template);
        }, delayMs);
        return true;
      } else {
        // Send immediately
        await this.sendBulkEmails(campaign.recipients, campaign.template);
        return true;
      }
    } catch (error) {
      console.error('Error scheduling campaign:', error);
      return false;
    }
  }
}

// Export singleton instance
export const emailMarketingService = new EmailMarketingService();
