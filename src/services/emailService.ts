import { Resend } from "resend";
import { logger } from "@/lib/logger";

// Configuración de Resend con validación
const getResendConfig = () => {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    logger.warn({}, "RESEND_API_KEY not found in environment variables");
    return null;
  }

  if (!apiKey.startsWith("re_")) {
    logger.warn({}, 'RESEND_API_KEY has invalid format (must start with "re_")');
    return null;
  }

  return new Resend(apiKey);
};

const resend = getResendConfig();

export interface EmailTemplate {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  customId: string;
}

export interface Quotation {
  id: string;
  consecutiveNumber: string;
  clientName: string;
  clientEmail: string;
  finalTotal: number;
  status: string;
  createdAt: Date;
}

export class EmailService {
  // Usar noreply@updates.amaxoft.com - dominio verificado en Resend
  // NOTA: Para usar noreply@amaxoft.com, primero verifica el dominio raíz amaxoft.com en Resend
  // Alternativa rápida: usar noreply@updates.amaxoft.com (ya verificado)
  private static readonly FROM_EMAIL =
    process.env.RESEND_FROM_EMAIL || "noreply@updates.amaxoft.com";
  private static readonly FROM_NAME = process.env.RESEND_FROM_NAME || "Amaxoft";

  /**
   * Enviar email de confirmación de cuenta
   */
  static async sendAccountConfirmation(user: User, confirmationToken: string): Promise<boolean> {
    if (!resend) {
      logger.error({}, "Resend not configured. Verify RESEND_API_KEY in environment variables");
      return false;
    }

    try {
      const confirmationUrl = `${process.env.NEXTAUTH_URL}/auth/confirm?token=${confirmationToken}`;

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Confirma tu cuenta - Amaxoft</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">¡Bienvenido a Amaxoft!</h1>
            <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Confirma tu cuenta para comenzar</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-top: 0;">Hola ${user.name},</h2>
            
            <p>Gracias por registrarte en Amaxoft. Para completar tu registro y acceder a todas las funcionalidades, necesitas confirmar tu cuenta.</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${confirmationUrl}" 
                 style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                        color: white; 
                        padding: 15px 30px; 
                        text-decoration: none; 
                        border-radius: 5px; 
                        font-weight: bold; 
                        display: inline-block;">
                Confirmar Cuenta
              </a>
            </div>
            
            <p style="color: #666; font-size: 14px;">
              <strong>Este enlace expira en 24 horas.</strong><br>
              Si no puedes hacer clic en el botón, copia y pega este enlace en tu navegador:<br>
              <a href="${confirmationUrl}" style="color: #667eea; word-break: break-all;">${confirmationUrl}</a>
            </p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            
            <p style="color: #666; font-size: 12px; text-align: center;">
              Este mensaje fue enviado por Amaxoft. Si no solicitaste esta cuenta, puedes ignorar este email.<br>
              <a href="https://amaxoft.com" style="color: #667eea;">Amaxoft IT Solutions</a>
            </p>
          </div>
        </body>
        </html>
      `;

      const result = await resend.emails.send({
        from: `${this.FROM_NAME} <${this.FROM_EMAIL}>`,
        to: user.email,
        subject: "Confirma tu cuenta - Amaxoft",
        html: html,
      });

      logger.info({ email: user.email, userId: user.id }, "Account confirmation email sent");
      return true;
    } catch (error) {
      logger.error(
        {
          email: user.email,
          userId: user.id,
          error: error instanceof Error ? error.message : String(error),
        },
        "Error sending account confirmation email"
      );
      return false;
    }
  }

  /**
   * Enviar notificación de cotización creada
   */
  static async sendQuotationCreated(quotation: Quotation): Promise<boolean> {
    if (!resend) {
      logger.error({}, "Resend not configured. Verify RESEND_API_KEY in environment variables");
      return false;
    }

    try {
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Cotización Creada - Amaxoft</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">¡Cotización Creada!</h1>
            <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Tu solicitud está siendo procesada</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-top: 0;">Hola ${quotation.clientName},</h2>
            
            <p>Tu cotización ha sido creada exitosamente y está siendo procesada por nuestro equipo.</p>
            
            <div style="background: white; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #667eea;">
              <h3 style="margin-top: 0; color: #333;">Detalles de la Cotización</h3>
              <p><strong>Número:</strong> ${quotation.consecutiveNumber}</p>
              <p><strong>Estado:</strong> ${quotation.status}</p>
              <p><strong>Total:</strong> $${quotation.finalTotal.toLocaleString("es-CO")}</p>
              <p><strong>Fecha:</strong> ${new Date(quotation.createdAt).toLocaleDateString("es-CO")}</p>
            </div>
            
            <p>Un asesor se pondrá en contacto contigo en las próximas 24 horas para revisar tu cotización.</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.NEXTAUTH_URL}/pago-en-linea" 
                 style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                        color: white; 
                        padding: 15px 30px; 
                        text-decoration: none; 
                        border-radius: 5px; 
                        font-weight: bold; 
                        display: inline-block;">
                Ver Mis Cotizaciones
              </a>
            </div>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            
            <p style="color: #666; font-size: 12px; text-align: center;">
              Este mensaje fue enviado por Amaxoft.<br>
              <a href="https://amaxoft.com" style="color: #667eea;">Amaxoft IT Solutions</a>
            </p>
          </div>
        </body>
        </html>
      `;

      const result = await resend.emails.send({
        from: `${this.FROM_NAME} <${this.FROM_EMAIL}>`,
        to: quotation.clientEmail,
        subject: `Cotización ${quotation.consecutiveNumber} - Amaxoft`,
        html: html,
      });

      logger.info(
        { email: quotation.clientEmail, quotationId: quotation.id },
        "Quotation notification email sent"
      );
      return true;
    } catch (error) {
      logger.error(
        {
          email: quotation.clientEmail,
          quotationId: quotation.id,
          error: error instanceof Error ? error.message : String(error),
        },
        "Error sending quotation notification email"
      );
      return false;
    }
  }

  /**
   * Enviar PIN de autorización
   */
  static async sendAuthorizationPin(
    user: User,
    quotation: Quotation,
    pin: string
  ): Promise<boolean> {
    if (!resend) {
      logger.error({}, "Resend not configured. Verify RESEND_API_KEY in environment variables");
      return false;
    }

    try {
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>PIN de Autorización - Amaxoft</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">PIN de Autorización</h1>
            <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Confirma tu cotización</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-top: 0;">Hola ${user.name},</h2>
            
            <p>Tu cotización ha sido aprobada y está lista para ser autorizada. Usa el siguiente PIN para confirmar:</p>
            
            <div style="background: white; padding: 30px; border-radius: 10px; margin: 20px 0; text-align: center; border: 2px solid #667eea;">
              <h1 style="color: #667eea; font-size: 48px; margin: 0; letter-spacing: 8px; font-family: monospace;">${pin}</h1>
              <p style="color: #666; margin: 10px 0 0 0; font-size: 14px;">Este PIN expira en 15 minutos</p>
            </div>
            
            <div style="background: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #ffc107;">
              <p style="margin: 0; color: #856404; font-size: 14px;">
                <strong>⚠️ Importante:</strong> Este PIN es personal y confidencial. No lo compartas con nadie.
              </p>
            </div>
            
            <p>Si no solicitaste esta autorización, puedes ignorar este email.</p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            
            <p style="color: #666; font-size: 12px; text-align: center;">
              Este mensaje fue enviado por Amaxoft.<br>
              <a href="https://amaxoft.com" style="color: #667eea;">Amaxoft IT Solutions</a>
            </p>
          </div>
        </body>
        </html>
      `;

      const result = await resend.emails.send({
        from: `${this.FROM_NAME} <${this.FROM_EMAIL}>`,
        to: user.email,
        subject: `PIN de Autorización - ${quotation.consecutiveNumber}`,
        html: html,
      });

      logger.info({ email: user.email, userId: user.id }, "PIN email sent");
      return true;
    } catch (error) {
      logger.error(
        {
          email: user.email,
          userId: user.id,
          error: error instanceof Error ? error.message : String(error),
        },
        "Error sending PIN email"
      );
      return false;
    }
  }

  /**
   * Enviar alerta de escalamiento
   */
  static async sendEscalationAlert(
    quotation: Quotation,
    level: "YELLOW" | "RED" | "CRITICAL"
  ): Promise<boolean> {
    if (!resend) {
      logger.error({}, "Resend not configured. Verify RESEND_API_KEY in environment variables");
      return false;
    }

    try {
      const levelConfig = {
        YELLOW: {
          title: "Atención Requerida",
          color: "#ffc107",
          message: "La cotización requiere atención",
        },
        RED: {
          title: "Urgente",
          color: "#dc3545",
          message: "La cotización está próxima a expirar",
        },
        CRITICAL: {
          title: "CRÍTICO",
          color: "#dc3545",
          message: "La cotización ha expirado y requiere intervención inmediata",
        },
      };

      const config = levelConfig[level];

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Alerta de Escalamiento - Amaxoft</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: ${config.color}; padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">${config.title}</h1>
            <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">${config.message}</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-top: 0;">Alerta de Escalamiento</h2>
            
            <p>La siguiente cotización requiere atención inmediata:</p>
            
            <div style="background: white; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid ${config.color};">
              <h3 style="margin-top: 0; color: #333;">Detalles de la Cotización</h3>
              <p><strong>Número:</strong> ${quotation.consecutiveNumber}</p>
              <p><strong>Cliente:</strong> ${quotation.clientName}</p>
              <p><strong>Email:</strong> ${quotation.clientEmail}</p>
              <p><strong>Total:</strong> $${quotation.finalTotal.toLocaleString("es-CO")}</p>
              <p><strong>Estado:</strong> ${quotation.status}</p>
              <p><strong>Fecha:</strong> ${new Date(quotation.createdAt).toLocaleDateString("es-CO")}</p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.NEXTAUTH_URL}/dashboard/quotations/${quotation.id}" 
                 style="background: ${config.color}; 
                        color: white; 
                        padding: 15px 30px; 
                        text-decoration: none; 
                        border-radius: 5px; 
                        font-weight: bold; 
                        display: inline-block;">
                Revisar Cotización
              </a>
            </div>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            
            <p style="color: #666; font-size: 12px; text-align: center;">
              Este mensaje fue enviado por el sistema Amaxoft.<br>
              <a href="https://amaxoft.com" style="color: #667eea;">Amaxoft IT Solutions</a>
            </p>
          </div>
        </body>
        </html>
      `;

      const result = await resend.emails.send({
        from: `${this.FROM_NAME} <${this.FROM_EMAIL}>`,
        to: "admin@amaxoft.com", // Cambiar por email real del admin
        subject: `${config.title} - Cotización ${quotation.consecutiveNumber}`,
        html: html,
      });

      logger.info(
        { quotationId: quotation.id, consecutiveNumber: quotation.consecutiveNumber },
        "Escalation alert email sent"
      );
      return true;
    } catch (error) {
      logger.error(
        {
          quotationId: quotation.id,
          error: error instanceof Error ? error.message : String(error),
        },
        "Error sending escalation alert email"
      );
      return false;
    }
  }

  /**
   * Enviar email de prueba
   */
  static async sendTestEmail(to: string): Promise<boolean> {
    if (!resend) {
      logger.error({}, "Resend not configured. Verify RESEND_API_KEY in environment variables");
      return false;
    }

    try {
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Prueba de Email - Amaxoft</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px;">
            <h1 style="color: white; margin: 0; font-size: 28px;">¡Email de Prueba!</h1>
            <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Resend está funcionando correctamente</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; margin-top: 20px;">
            <h2 style="color: #333; margin-top: 0;">✅ Configuración Exitosa</h2>
            
            <p>El sistema de emails de Amaxoft está funcionando correctamente.</p>
            
            <ul style="color: #666;">
              <li>✅ Resend configurado</li>
              <li>✅ API Key funcionando</li>
              <li>✅ Templates listos</li>
              <li>✅ Variables de entorno configuradas</li>
            </ul>
            
            <p style="color: #666; font-size: 12px; text-align: center; margin-top: 30px;">
              <a href="https://amaxoft.com" style="color: #667eea;">Amaxoft IT Solutions</a>
            </p>
          </div>
        </body>
        </html>
      `;

      const result = await resend.emails.send({
        from: `${this.FROM_NAME} <${this.FROM_EMAIL}>`,
        to: to,
        subject: "Prueba de Email - Amaxoft",
        html: html,
      });

      // Verificar respuesta de Resend - puede tener errores sin lanzar excepción
      if (result.error) {
        logger.error(
          {
            to,
            error: result.error,
            errorCode: result.error.code,
            errorMessage: result.error.message,
          },
          "Resend API returned error"
        );
        return false;
      }

      // Verificar que se obtuvo un ID de email (indica éxito)
      if (!result.data || !result.data.id) {
        logger.error(
          {
            to,
            result: JSON.stringify(result),
          },
          "Resend returned invalid response - no email ID"
        );
        return false;
      }

      logger.info(
        {
          to,
          emailId: result.data.id,
          from: `${this.FROM_NAME} <${this.FROM_EMAIL}>`,
        },
        "Test email sent successfully"
      );
      return true;
    } catch (error) {
      logger.error(
        {
          to,
          error: error instanceof Error ? error.message : String(error),
        },
        "Error sending test email"
      );
      return false;
    }
  }

  /**
   * Enviar email de recuperación de contraseña
   */
  static async sendPasswordReset(user: User, resetToken: string): Promise<boolean> {
    if (!resend) {
      logger.error({}, "Resend not configured. Verify RESEND_API_KEY in environment variables");
      return false;
    }

    try {
      const resetUrl = `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/reset-password?token=${resetToken}`;

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Recuperar Contraseña - Amaxoft</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Recuperar Contraseña</h1>
            <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Restablece tu contraseña de Amaxoft</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-top: 0;">Hola ${user.name},</h2>
            
            <p>Recibimos una solicitud para recuperar la contraseña de tu cuenta en Amaxoft.</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" 
                 style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                        color: white; 
                        padding: 15px 30px; 
                        text-decoration: none; 
                        border-radius: 5px; 
                        font-weight: bold; 
                        display: inline-block;">
                Restablecer Contraseña
              </a>
            </div>
            
            <p style="color: #666; font-size: 14px;">
              <strong>Este enlace expira en 1 hora.</strong><br>
              Si no puedes hacer clic en el botón, copia y pega este enlace en tu navegador:<br>
              <a href="${resetUrl}" style="color: #667eea; word-break: break-all;">${resetUrl}</a>
            </p>
            
            <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px;">
              <p style="color: #856404; margin: 0; font-size: 14px;">
                <strong>⚠️ Importante:</strong> Si no solicitaste recuperar tu contraseña, puedes ignorar este email de forma segura. Tu cuenta permanecerá segura.
              </p>
            </div>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            
            <p style="color: #666; font-size: 12px; text-align: center;">
              Este mensaje fue enviado por Amaxoft.<br>
              <a href="https://amaxoft.com" style="color: #667eea;">Amaxoft IT Solutions</a>
            </p>
          </div>
        </body>
        </html>
      `;

      const result = await resend.emails.send({
        from: `${this.FROM_NAME} <${this.FROM_EMAIL}>`,
        to: user.email,
        subject: "Recuperar Contraseña - Amaxoft",
        html: html,
      });

      logger.info({ email: user.email, userId: user.id }, "Password reset email sent");
      return true;
    } catch (error) {
      logger.error(
        {
          email: user.email,
          userId: user.id,
          error: error instanceof Error ? error.message : String(error),
        },
        "Error sending password reset email"
      );
      return false;
    }
  }
}
