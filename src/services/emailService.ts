import { Resend } from "resend";
import { logger } from "@/lib/logger";
import { formatDateTimeLong } from "@/lib/date-formatters";
import * as fs from "fs";
import * as path from "path";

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

/**
 * Obtiene la URL del logo de Amaxoft para usar en emails
 * 
 * Prioridad de fuentes:
 * 1. Variable de entorno EMAIL_LOGO_URL (recomendado para producción)
 * 2. Fallback a URL pública de amaxoft.com
 * 3. Último recurso: base64 desde archivo local (solo desarrollo)
 * 
 * @returns URL del logo para usar en templates de email
 */
function getLogoUrl(): string {
  // 1. Variable de entorno (más rápido y confiable en producción)
  if (process.env.EMAIL_LOGO_URL) {
    return process.env.EMAIL_LOGO_URL;
  }

  // 2. Fallback a URL pública
  const publicUrl = "https://amaxoft.com/amasoftLogoRec.svg";

  // 3. Último recurso: intentar base64 desde archivo local (solo en desarrollo)
  if (process.env.NODE_ENV === "development") {
    try {
      const logoPath = path.join(process.cwd(), "public", "amasoftLogoRec.svg");
      const svgContent = fs.readFileSync(logoPath, "utf-8");
      const base64 = Buffer.from(svgContent, "utf-8").toString("base64");
      return `data:image/svg+xml;base64,${base64}`;
    } catch (error) {
      logger.warn({ error }, "No se pudo leer el logo local, usando URL pública");
    }
  }

  return publicUrl;
}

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
  static readonly FROM_EMAIL =
    process.env.RESEND_FROM_EMAIL || "noreply@updates.amaxoft.com";
  static readonly FROM_NAME = process.env.RESEND_FROM_NAME || "Amaxoft";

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
        from: `${EmailService.FROM_NAME} <${EmailService.FROM_EMAIL}>`,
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
              <p><strong>Fecha:</strong> ${formatDateTimeLong(new Date(quotation.createdAt))}</p>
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
        from: `${EmailService.FROM_NAME} <${EmailService.FROM_EMAIL}>`,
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
        from: `${EmailService.FROM_NAME} <${EmailService.FROM_EMAIL}>`,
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
              <p><strong>Fecha:</strong> ${formatDateTimeLong(new Date(quotation.createdAt))}</p>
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
        from: `${EmailService.FROM_NAME} <${EmailService.FROM_EMAIL}>`,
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
        from: `${EmailService.FROM_NAME} <${EmailService.FROM_EMAIL}>`,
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
            errorCode: (result.error as any).code,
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
          from: `${EmailService.FROM_NAME} <${EmailService.FROM_EMAIL}>`,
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
        from: `${EmailService.FROM_NAME} <${EmailService.FROM_EMAIL}>`,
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

  /**
   * Enviar email de bienvenida con cotización (registro rápido)
   * Incluye copywriting profesional de cierre de ventas
   */
  static async sendWelcomeWithQuotation(user: User, quotation: any): Promise<boolean> {
    if (!resend) {
      logger.error({}, "Resend not configured. Verify RESEND_API_KEY in environment variables");
      return false;
    }

    try {
      const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

      // Usar URL del logo desde Vercel Blob o fallback
      const logoUrl = getLogoUrl();

      const dashboardUrl = `${baseUrl}/dashboard/quotations`;
      const quotationUrl = `${baseUrl}/dashboard/quotations?quotation=${quotation.id}`;

      // Formatear precios en formato colombiano
      const formatCOP = (value: number | string): string => {
        const numValue = typeof value === "string" ? parseFloat(value) : value;
        return new Intl.NumberFormat("es-CO", {
          style: "currency",
          currency: "COP",
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(numValue);
      };

      // Calcular días de validez restantes
      const validityDate = new Date(quotation.validity);
      const now = new Date();
      const daysRemaining = Math.max(
        0,
        Math.ceil((validityDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      );

      // Usar valores guardados en BD (prioridad) o calcular como fallback
      const membershipPrice = parseFloat(
        quotation.membershipPrice?.toString() || quotation.membership?.price?.toString() || "0"
      );
      const subtotalProducts = parseFloat(quotation.subtotalProducts?.toString() || "0");
      const subtotalServices = parseFloat(quotation.subtotalServices?.toString() || "0");
      const membershipDiscount = parseFloat(quotation.membershipDiscount?.toString() || "0");
      const contractDiscount = parseFloat(quotation.contractDiscount?.toString() || "0");
      const totalDiscount = parseFloat(quotation.totalDiscount?.toString() || "0");
      const totalBaseImpuesto = parseFloat(quotation.totalBaseImpuesto?.toString() || "0");
      const taxAmount = parseFloat(quotation.taxAmount?.toString() || "0");
      const grandTotal = parseFloat(quotation.grandTotal?.toString() || "0");

      // Calcular valores si no están guardados (fallback para cotizaciones antiguas)
      let finalSubtotalProducts = subtotalProducts;
      let finalSubtotalServices = subtotalServices;
      let finalTotalBaseImpuesto = totalBaseImpuesto;
      let finalTaxAmount = taxAmount;
      let finalGrandTotal = grandTotal;

      if (subtotalProducts === 0 && quotation.quotationItems) {
        finalSubtotalProducts = quotation.quotationItems.reduce((sum: number, item: any) => {
          return sum + parseFloat(item.totalPrice || item.unitPrice || 0);
        }, 0);
      }

      if (subtotalServices === 0 && quotation.quotationServiceItems) {
        finalSubtotalServices = quotation.quotationServiceItems.reduce((sum: number, item: any) => {
          return sum + parseFloat(item.totalPrice || item.unitPrice || 0);
        }, 0);
      }

      if (totalBaseImpuesto === 0) {
        const membershipWithDiscount = membershipPrice - membershipDiscount;
        const productsServicesWithDiscount =
          finalSubtotalProducts + finalSubtotalServices - contractDiscount;
        finalTotalBaseImpuesto = membershipWithDiscount + productsServicesWithDiscount;
      }

      if (taxAmount === 0 && finalTotalBaseImpuesto > 0) {
        finalTaxAmount = finalTotalBaseImpuesto * 0.19;
      }

      if (grandTotal === 0 && finalTotalBaseImpuesto > 0) {
        finalGrandTotal = finalTotalBaseImpuesto + finalTaxAmount;
      }

      const membershipDiscountPercent =
        quotation.membership?.discount || quotation.contractPlan?.discount || 0;
      const contractDiscountPercent = quotation.contractPlan?.discount || 0;

      // Construir sección de membresía y plan
      let membershipSection = "";
      if (quotation.membership) {
        const membershipColor = quotation.membership.color || "#166099";
        membershipSection = `
          <div style="margin: 20px 0;">
            <h3 style="color: #333; font-size: 16px; font-weight: bold; margin-bottom: 15px;">Membresía y Plan</h3>
            <table style="width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden;">
              <tbody>
                <tr style="border-bottom: 1px solid #eee;">
                  <td style="padding: 12px; color: #333; font-size: 14px;">Membresía ${quotation.membership.name} COP/año (desc. ${membershipDiscountPercent}%)</td>
                  <td style="padding: 12px; text-align: right; color: #166099; font-weight: 600; font-size: 14px;">${formatCOP(membershipPrice)}</td>
                </tr>
                ${
                  quotation.contractPlan
                    ? `
                <tr style="border-bottom: 1px solid #eee;">
                  <td style="padding: 12px; color: #333; font-size: 14px;">Plan: ${quotation.contractPlan.name} (Desc. ${contractDiscountPercent}%)</td>
                  <td style="padding: 12px; text-align: right; color: #333; font-size: 14px;">-</td>
                </tr>
                `
                    : ""
                }
              </tbody>
            </table>
          </div>
        `;
      }

      // Construir tabla de productos
      let productsSection = "";
      if (quotation.quotationItems && quotation.quotationItems.length > 0) {
        const productsRows = quotation.quotationItems
          .map((item: any) => {
            const unitPrice = parseFloat(
              item.unitPrice?.toString() || item.price?.toString() || "0"
            );
            return `
            <tr>
              <td style="padding: 12px; border-bottom: 1px solid #eee; color: #333;">${item.product?.name || "Producto"} COP/mes</td>
              <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right; color: #166099; font-weight: 600;">${formatCOP(unitPrice)}</td>
            </tr>
          `;
          })
          .join("");

        productsSection = `
          <div style="margin: 20px 0;">
            <h3 style="color: #333; font-size: 16px; font-weight: bold; margin-bottom: 15px;">Productos (individuales)</h3>
            <table style="width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden;">
              <thead>
                <tr style="background: #f8f9fa;">
                  <th style="padding: 12px; text-align: left; color: #666; font-weight: 600; font-size: 14px;">Producto</th>
                  <th style="padding: 12px; text-align: right; color: #666; font-weight: 600; font-size: 14px;">Precio</th>
                </tr>
              </thead>
              <tbody>
                ${productsRows}
                <tr style="background: #f8f9fa; border-top: 2px solid #e0e0e0;">
                  <td style="padding: 12px; font-weight: 600; color: #333; font-size: 14px;">Subtotal Productos</td>
                  <td style="padding: 12px; text-align: right; font-weight: 600; color: #333; font-size: 14px;">${formatCOP(finalSubtotalProducts)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        `;
      }

      // Construir tabla de servicios
      let servicesSection = "";
      if (quotation.quotationServiceItems && quotation.quotationServiceItems.length > 0) {
        const servicesRows = quotation.quotationServiceItems
          .map((item: any) => {
            const unitPrice = parseFloat(
              item.unitPrice?.toString() || item.price?.toString() || "0"
            );
            const quantity = item.quantity || 1;
            const totalPrice = unitPrice * quantity;
            const unitLabel = item.service?.pricingType === "PER_UNIT" ? "COP/Unidad" : "COP/mes";
            const conceptText =
              quantity > 1
                ? `${item.service?.name || "Servicio"} ${formatCOP(unitPrice)} ${unitLabel} x${quantity}`
                : `${item.service?.name || "Servicio"} ${formatCOP(unitPrice)} ${unitLabel}`;
            return `
            <tr>
              <td style="padding: 12px; border-bottom: 1px solid #eee; color: #333;">${conceptText}</td>
              <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right; color: #166099; font-weight: 600;">${formatCOP(totalPrice)}</td>
            </tr>
          `;
          })
          .join("");

        servicesSection = `
          <div style="margin: 20px 0;">
            <h3 style="color: #333; font-size: 16px; font-weight: bold; margin-bottom: 15px;">Servicios (individuales)</h3>
            <table style="width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden;">
              <thead>
                <tr style="background: #f8f9fa;">
                  <th style="padding: 12px; text-align: left; color: #666; font-weight: 600; font-size: 14px;">Servicio</th>
                  <th style="padding: 12px; text-align: right; color: #666; font-weight: 600; font-size: 14px;">Precio</th>
                </tr>
              </thead>
              <tbody>
                ${servicesRows}
                <tr style="background: #f8f9fa; border-top: 2px solid #e0e0e0;">
                  <td style="padding: 12px; font-weight: 600; color: #333; font-size: 14px;">Subtotal Servicios</td>
                  <td style="padding: 12px; text-align: right; font-weight: 600; color: #333; font-size: 14px;">${formatCOP(finalSubtotalServices)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        `;
      }

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>¡Bienvenido a Amaxoft! - Tu Cotización Está Lista</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f5f5f5;">
          <!-- Container principal -->
          <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5;">
            <tr>
              <td style="padding: 20px 0;">
                <table role="presentation" style="width: 100%; max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                  
                  <!-- Header con gradiente Amaxoft -->
                  <tr>
                    <td style="background: linear-gradient(135deg, #166099 0%, #3698d0 100%); padding: 40px 30px; text-align: center;">
                      <img src="${logoUrl}" alt="Amaxoft Logo" style="max-width: 200px; height: auto; margin-bottom: 20px;" />
                      <h1 style="color: white; margin: 0; font-size: 28px; font-weight: bold;">¡Bienvenido a Amaxoft, ${user.name}!</h1>
                      <p style="color: rgba(255, 255, 255, 0.95); margin: 10px 0 0 0; font-size: 18px;">Tu futuro digital comienza aquí</p>
                    </td>
                  </tr>

                  <!-- Sección de Bienvenida -->
                  <tr>
                    <td style="padding: 40px 30px;">
                      <div style="text-align: center; margin-bottom: 30px;">
                        <div style="width: 60px; height: 60px; background: linear-gradient(135deg, #166099 0%, #3698d0 100%); border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 20px;">
                          <span style="color: white; font-size: 30px;">✓</span>
                        </div>
                        <h2 style="color: #166099; margin: 0 0 15px 0; font-size: 24px; font-weight: bold;">Estamos emocionados de tenerte como parte de nuestra comunidad</h2>
                        <p style="color: #666; margin: 0 0 10px 0; font-size: 16px; line-height: 1.8;">
                          Has dado el primer paso hacia la <strong style="color: #166099;">transformación digital de tu negocio</strong>. 
                          Tu cotización está lista y nuestro equipo está listo para ayudarte a hacerla realidad.
                        </p>
                        <p style="color: #666; margin: 0; font-size: 14px; line-height: 1.6;">
                          <strong style="color: #166099;">Código de Usuario:</strong> ${user.customId}
                        </p>
                      </div>
                    </td>
                  </tr>

                  <!-- Resumen de Cotización (Card Premium) -->
                  <tr>
                    <td style="padding: 0 30px 30px 30px;">
                      <div style="background: white; border: 1px solid #e0e0e0; border-left: 4px solid #166099; border-radius: 8px; padding: 25px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #f0f0f0;">
                          <div>
                            <p style="margin: 0; color: #666; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Número de Cotización</p>
                            <h3 style="margin: 5px 0 0 0; color: #166099; font-size: 22px; font-weight: bold;">${quotation.consecutiveNumber}</h3>
                          </div>
                          <div style="text-align: right;">
                            <p style="margin: 0; color: #666; font-size: 14px;">Fecha</p>
                            <p style="margin: 5px 0 0 0; color: #333; font-size: 14px; font-weight: 600;">${formatDateTimeLong(new Date(quotation.createdAt))}</p>
                          </div>
                        </div>

                        ${membershipSection}

                        ${productsSection}

                        ${servicesSection}

                        <!-- Resumen de Totales - Estructura igual a QuotationTab -->
                        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-top: 20px; border: 1px solid #e0e0e0;">
                          <h4 style="color: #333; font-size: 16px; font-weight: bold; margin: 0 0 15px 0;">Resumen de Precios</h4>
                          <table style="width: 100%; border-collapse: collapse; background: white; border-radius: 4px; overflow: hidden;">
                            <!-- Total Membresía, Productos y Servicios -->
                            ${
                              membershipPrice > 0 ||
                              finalSubtotalProducts > 0 ||
                              finalSubtotalServices > 0
                                ? `
                            <tr style="background: #e3f2fd; border-bottom: 2px solid #90caf9;">
                              <td style="padding: 12px; color: #333; font-size: 14px; font-weight: bold;">Total Membresía, Productos y Servicios</td>
                              <td style="padding: 12px; text-align: right; color: #333; font-size: 14px; font-weight: bold;">${formatCOP(membershipPrice + finalSubtotalProducts + finalSubtotalServices)}</td>
                            </tr>
                            `
                                : ""
                            }
                            
                            <!-- Descuentos -->
                            ${
                              membershipDiscount > 0 || contractDiscount > 0
                                ? `
                            ${
                              membershipDiscount > 0
                                ? `
                            <tr style="background: #f1f8e9;">
                              <td style="padding: 10px 12px; color: #666; font-size: 13px; padding-left: 24px;">Descuento Membresía (${membershipDiscountPercent}%)</td>
                              <td style="padding: 10px 12px; text-align: right; color: #4caf50; font-size: 13px; font-weight: 600;">-${formatCOP(membershipDiscount)}</td>
                            </tr>
                            `
                                : ""
                            }
                            ${
                              contractDiscount > 0
                                ? `
                            <tr style="background: #f1f8e9;">
                              <td style="padding: 10px 12px; color: #666; font-size: 13px; padding-left: 24px;">Descuento Plan (${contractDiscountPercent}%)</td>
                              <td style="padding: 10px 12px; text-align: right; color: #4caf50; font-size: 13px; font-weight: 600;">-${formatCOP(contractDiscount)}</td>
                            </tr>
                            `
                                : ""
                            }
                            <tr style="background: #e8f5e9; border-bottom: 2px solid #81c784;">
                              <td style="padding: 12px; color: #2e7d32; font-size: 14px; font-weight: bold;">Total Descuentos</td>
                              <td style="padding: 12px; text-align: right; color: #2e7d32; font-size: 14px; font-weight: bold;">-${formatCOP(totalDiscount)}</td>
                            </tr>
                            `
                                : ""
                            }
                            
                            <!-- Total Base de Impuesto -->
                            <tr style="background: #e3f2fd; border-bottom: 2px solid #90caf9;">
                              <td style="padding: 12px; color: #333; font-size: 14px; font-weight: bold;">Total Base de Impuesto (Membresía, productos, servicios)</td>
                              <td style="padding: 12px; text-align: right; color: #333; font-size: 14px; font-weight: bold;">${formatCOP(finalTotalBaseImpuesto)}</td>
                            </tr>
                            
                            <!-- IVA 19% -->
                            <tr>
                              <td style="padding: 10px 12px; color: #666; font-size: 13px;">IVA 19%</td>
                              <td style="padding: 10px 12px; text-align: right; color: #333; font-size: 13px; font-weight: 600;">${formatCOP(finalTaxAmount)}</td>
                            </tr>
                            
                            <!-- Total a Pagar -->
                            <tr style="background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%); border-top: 2px solid #166099;">
                              <td style="padding: 15px 12px; color: #166099; font-size: 18px; font-weight: bold;">Total a Pagar</td>
                              <td style="padding: 15px 12px; text-align: right; color: #166099; font-size: 24px; font-weight: bold;">${formatCOP(finalGrandTotal)}</td>
                            </tr>
                          </table>
                        </div>

                        <p style="margin: 20px 0 0 0; color: #166099; font-size: 14px; font-weight: 600; text-align: center;">
                          Has seleccionado una solución perfecta para tu negocio. Este es tu momento de crecimiento.
                        </p>
                      </div>
                    </td>
                  </tr>

                  <!-- Sección de Cierre de Venta -->
                  <tr>
                    <td style="padding: 0 30px 30px 30px;">
                      <div style="background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%); border-radius: 8px; padding: 25px;">
                        <h3 style="color: #166099; margin: 0 0 15px 0; font-size: 20px; font-weight: bold;">Tu cotización está lista para ser aprobada</h3>
                        <p style="color: #333; margin: 0 0 20px 0; font-size: 16px; line-height: 1.8;">
                          <strong>Completa tu compra ahora y obtén:</strong>
                        </p>
                        <ul style="margin: 0; padding-left: 20px; color: #333; font-size: 15px; line-height: 2;">
                          <li style="margin-bottom: 10px;">✅ <strong>Acceso inmediato</strong> a todas las funcionalidades</li>
                          <li style="margin-bottom: 10px;">✅ <strong>Soporte prioritario</strong> de nuestro equipo especializado</li>
                          <li style="margin-bottom: 10px;">✅ <strong>Actualizaciones y mejoras</strong> continuas sin costo adicional</li>
                          <li style="margin-bottom: 10px;">✅ <strong>Comunidad de emprendedores</strong> exitosos para networking</li>
                        </ul>
                        ${
                          daysRemaining > 0
                            ? `
                        <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin-top: 20px; border-radius: 4px;">
                          <p style="margin: 0; color: #856404; font-size: 14px; font-weight: 600;">
                            ⏰ <strong>Oferta Limitada:</strong> Tu cotización es válida por ${daysRemaining} ${daysRemaining === 1 ? "día" : "días"} más. No pierdas esta oportunidad.
                          </p>
                        </div>
                        `
                            : ""
                        }
                      </div>
                    </td>
                  </tr>

                  <!-- Call-to-Action Principal -->
                  <tr>
                    <td style="padding: 0 30px 30px 30px; text-align: center;">
                      <a href="${quotationUrl}" 
                         style="background: linear-gradient(135deg, #166099 0%, #3698d0 100%); 
                                color: white; 
                                padding: 18px 36px; 
                                text-decoration: none; 
                                border-radius: 8px; 
                                font-weight: bold; 
                                font-size: 16px;
                                display: inline-block;
                                box-shadow: 0 4px 6px rgba(22, 96, 153, 0.3);
                                transition: all 0.3s ease;">
                        Completar Mi Compra Ahora →
                      </a>
                      <p style="margin: 15px 0 0 0; color: #666; font-size: 14px;">
                        O <a href="${dashboardUrl}" style="color: #166099; text-decoration: underline;">ver todas mis cotizaciones</a>
                      </p>
                    </td>
                  </tr>

                  <!-- Próximos Pasos -->
                  <tr>
                    <td style="padding: 0 30px 30px 30px;">
                      <div style="background: white; border: 1px solid #e0e0e0; border-radius: 8px; padding: 25px;">
                        <h3 style="color: #166099; margin: 0 0 20px 0; font-size: 18px; font-weight: bold;">¿Qué sigue?</h3>
                        <ol style="margin: 0; padding-left: 20px; color: #333; font-size: 15px; line-height: 2;">
                          <li style="margin-bottom: 12px;"><strong>Revisa los detalles</strong> de tu cotización arriba</li>
                          <li style="margin-bottom: 12px;"><strong>Autoriza con tu PIN</strong> (te llegará por SMS cuando esté lista)</li>
                          <li style="margin-bottom: 12px;"><strong>Realiza el pago</strong> de forma segura a través de nuestro sistema</li>
                          <li style="margin-bottom: 12px;"><strong>¡Disfruta de todos los beneficios!</strong> Acceso inmediato a tu dashboard</li>
                        </ol>
                        <p style="margin: 20px 0 0 0; color: #666; font-size: 14px; line-height: 1.8;">
                          <strong>Nuestro equipo está disponible para ayudarte en cada paso.</strong><br>
                          Respuesta garantizada en menos de 24 horas.
                        </p>
                        <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #e0e0e0; display: flex; align-items: center; gap: 10px;">
                          <span style="color: #4caf50; font-size: 20px;">🔒</span>
                          <p style="margin: 0; color: #666; font-size: 13px;">
                            <strong>Pago 100% seguro</strong> • Procesado con los más altos estándares de seguridad
                          </p>
                        </div>
                      </div>
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="background: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e0e0e0;">
                      <img src="${logoUrl}" alt="Amaxoft" style="max-width: 150px; height: auto; margin-bottom: 20px; opacity: 0.8;" />
                      <p style="margin: 0 0 10px 0; color: #666; font-size: 13px;">
                        <strong>Amaxoft IT Solutions</strong><br>
                        Transformando negocios con tecnología de vanguardia
                      </p>
                      <p style="margin: 15px 0 10px 0; color: #999; font-size: 12px;">
                        <a href="${baseUrl}/terminos-condiciones" style="color: #166099; text-decoration: none;">Términos y Condiciones</a> • 
                        <a href="${baseUrl}/politica-datos-personales" style="color: #166099; text-decoration: none;">Política de datos</a>
                      </p>
                      <p style="margin: 15px 0 0 0; color: #999; font-size: 11px;">
                        Este email fue enviado a ${user.email}<br>
                        Si no solicitaste este correo, puedes ignorarlo de forma segura.
                      </p>
                    </td>
                  </tr>

                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `;

      const result = await resend.emails.send({
        from: `${EmailService.FROM_NAME} <${EmailService.FROM_EMAIL}>`,
        to: user.email,
        subject: `¡Bienvenido a Amaxoft! Tu cotización ${quotation.consecutiveNumber} está lista`,
        html: html,
      });

      logger.info(
        { email: user.email, userId: user.id, quotationId: quotation.id },
        "Welcome email with quotation sent"
      );
      return true;
    } catch (error) {
      logger.error(
        {
          email: user.email,
          userId: user.id,
          quotationId: quotation?.id,
          error: error instanceof Error ? error.message : String(error),
        },
        "Error sending welcome email with quotation"
      );
      return false;
    }
  }

  /**
   * Enviar email con credenciales de acceso para usuarios creados por administrador
   */
  static async sendUserCredentials(
    user: { name: string; email: string; customId: string },
    tempPassword: string,
    options: {
      role: string;
      hasDashboardAccess: boolean;
      createdByAdmin: string;
    }
  ): Promise<boolean> {
    if (!resend) {
      logger.error({}, "Resend not configured. Verify RESEND_API_KEY in environment variables");
      return false;
    }

    try {
      const baseUrl = process.env.NEXTAUTH_URL || "https://amaxoft.com";
      const loginUrl = `${baseUrl}/login`;
      const logoUrl = getLogoUrl();

      // Mapear roles a nombres legibles
      const roleNames: Record<string, string> = {
        USST: "Cliente Estándar",
        USPR: "Cliente Pro",
        USPL: "Cliente Plus",
        USSS: "Cliente Servicios",
        ASIN: "Asesor Interno",
        ASEX: "Asesor Externo",
        ADM1: "Administrador",
        ADM2: "Administrador Senior",
        CEO1: "Director",
        CEO2: "Director",
        CEO3: "Director",
        CEOM: "Director General",
      };

      const roleName = roleNames[options.role] || options.role;

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Tus credenciales de acceso - Amaxoft</title>
        </head>
        <body style="font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f5f7fa;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f7fa; padding: 40px 20px;">
            <tr>
              <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">

                  <!-- Header con logo -->
                  <tr>
                    <td style="background: linear-gradient(135deg, #166099 0%, #3698d0 100%); padding: 30px; text-align: center;">
                      <img src="${logoUrl}" alt="Amaxoft" style="height: 45px; margin-bottom: 15px;" />
                      <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 600;">¡Bienvenido a Amaxoft!</h1>
                      <p style="color: rgba(255,255,255,0.9); margin: 8px 0 0 0; font-size: 14px;">Tu cuenta ha sido creada exitosamente</p>
                    </td>
                  </tr>

                  <!-- Contenido principal -->
                  <tr>
                    <td style="padding: 40px 30px;">
                      <h2 style="color: #1a1a1a; margin: 0 0 20px 0; font-size: 20px;">Hola ${user.name},</h2>

                      <p style="color: #4a4a4a; margin: 0 0 25px 0; font-size: 15px;">
                        Un administrador de Amaxoft ha creado una cuenta para ti. A continuación encontrarás tus credenciales de acceso al sistema.
                      </p>

                      <!-- Caja de credenciales -->
                      <div style="background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%); border-radius: 12px; padding: 25px; margin: 25px 0; border: 1px solid #e2e8f0;">
                        <h3 style="color: #166099; margin: 0 0 20px 0; font-size: 16px; font-weight: 600;">
                          🔐 Tus Credenciales de Acceso
                        </h3>

                        <table width="100%" cellpadding="0" cellspacing="0">
                          <tr>
                            <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0;">
                              <span style="color: #64748b; font-size: 13px;">ID de Usuario:</span><br>
                              <span style="color: #1a1a1a; font-size: 15px; font-weight: 600;">${user.customId}</span>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0;">
                              <span style="color: #64748b; font-size: 13px;">Email:</span><br>
                              <span style="color: #1a1a1a; font-size: 15px; font-weight: 600;">${user.email}</span>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0;">
                              <span style="color: #64748b; font-size: 13px;">Contraseña temporal:</span><br>
                              <code style="background: #fff; padding: 8px 16px; border-radius: 6px; font-size: 18px; font-weight: bold; color: #166099; letter-spacing: 1px; display: inline-block; margin-top: 5px; border: 2px dashed #166099;">${tempPassword}</code>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding: 10px 0;">
                              <span style="color: #64748b; font-size: 13px;">Rol asignado:</span><br>
                              <span style="background: #166099; color: white; padding: 4px 12px; border-radius: 20px; font-size: 13px; font-weight: 500; display: inline-block; margin-top: 5px;">${roleName}</span>
                            </td>
                          </tr>
                        </table>
                      </div>

                      <!-- Alerta de seguridad -->
                      <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 0 8px 8px 0; margin: 25px 0;">
                        <p style="margin: 0; color: #92400e; font-size: 14px;">
                          <strong>⚠️ Importante:</strong> Por seguridad, te recomendamos cambiar tu contraseña después de iniciar sesión por primera vez.
                        </p>
                      </div>

                      <!-- Botón de acceso -->
                      <div style="text-align: center; margin: 30px 0;">
                        <a href="${loginUrl}"
                           style="background: linear-gradient(135deg, #166099 0%, #3698d0 100%);
                                  color: white;
                                  padding: 16px 40px;
                                  text-decoration: none;
                                  border-radius: 8px;
                                  font-weight: 600;
                                  font-size: 16px;
                                  display: inline-block;
                                  box-shadow: 0 4px 6px rgba(22, 96, 153, 0.3);">
                          Iniciar Sesión
                        </a>
                      </div>

                      ${
                        options.hasDashboardAccess
                          ? `
                      <!-- Acceso al dashboard -->
                      <div style="background: #ecfdf5; border: 1px solid #a7f3d0; padding: 15px; border-radius: 8px; margin: 25px 0;">
                        <p style="margin: 0; color: #065f46; font-size: 14px;">
                          <strong>✅ Acceso al Dashboard:</strong> Tu cuenta tiene acceso completo al dashboard de Amaxoft.
                        </p>
                      </div>
                      `
                          : ""
                      }

                      <!-- Información adicional -->
                      <div style="margin-top: 30px; padding-top: 25px; border-top: 1px solid #e2e8f0;">
                        <h4 style="color: #1a1a1a; margin: 0 0 15px 0; font-size: 15px;">Próximos pasos:</h4>
                        <ol style="color: #4a4a4a; font-size: 14px; margin: 0; padding-left: 20px;">
                          <li style="margin-bottom: 8px;">Ingresa a <a href="${loginUrl}" style="color: #166099;">${loginUrl}</a></li>
                          <li style="margin-bottom: 8px;">Usa tu email y contraseña temporal para iniciar sesión</li>
                          <li style="margin-bottom: 8px;">Cambia tu contraseña por una segura y personal</li>
                          <li>Explora todas las funcionalidades disponibles</li>
                        </ol>
                      </div>
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="background: #f8fafc; padding: 25px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
                      <p style="margin: 0 0 10px 0; color: #64748b; font-size: 13px;">
                        ¿Necesitas ayuda? Contacta a nuestro equipo de soporte
                      </p>
                      <p style="margin: 0 0 15px 0;">
                        <a href="mailto:soporte@amaxoft.com" style="color: #166099; text-decoration: none; font-size: 14px;">soporte@amaxoft.com</a>
                      </p>
                      <p style="margin: 0; color: #94a3b8; font-size: 12px;">
                        © ${new Date().getFullYear()} Amaxoft IT Solutions. Todos los derechos reservados.<br>
                        Este email fue enviado a ${user.email}
                      </p>
                    </td>
                  </tr>

                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `;

      const result = await resend.emails.send({
        from: `${EmailService.FROM_NAME} <${EmailService.FROM_EMAIL}>`,
        to: user.email,
        subject: "Tus credenciales de acceso - Amaxoft",
        html: html,
      });

      logger.info(
        { email: user.email, customId: user.customId, role: options.role },
        "User credentials email sent"
      );
      return true;
    } catch (error) {
      logger.error(
        {
          email: user.email,
          customId: user.customId,
          error: error instanceof Error ? error.message : String(error),
        },
        "Error sending user credentials email"
      );
      return false;
    }
  }

  /**
   * Enviar email de invitación a tenant
   */
  static async sendTenantInvitation(
    invitation: {
      email: string;
      tenantName: string;
      inviterName?: string;
      inviteUrl: string;
      expiresAt: Date;
      rolTenant?: string;
    }
  ): Promise<boolean> {
    if (!resend) {
      logger.error({}, "Resend not configured. Verify RESEND_API_KEY in environment variables");
      return false;
    }

    try {
      const baseUrl = process.env.NEXTAUTH_URL || "https://amaxoft.com";
      const logoUrl = getLogoUrl();

      // Formatear fecha de expiración
      const expiresAtFormatted = formatDateTimeLong(invitation.expiresAt);
      const daysUntilExpiry = Math.ceil(
        (invitation.expiresAt.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      );

      // Mapear roles a nombres legibles
      const roleNames: Record<string, string> = {
        PROPIETARIO: "Propietario",
        ADMIN: "Administrador",
        COLABORADOR: "Colaborador",
        LECTOR: "Lector",
        ADM1: "Administrador",
        ADM2: "Administrador Senior",
        CEO1: "Director",
        CEO2: "Director",
        CEO3: "Director",
        CEOM: "Director General",
      };

      const roleName = invitation.rolTenant
        ? roleNames[invitation.rolTenant] || invitation.rolTenant
        : "Colaborador";

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Invitación a ${invitation.tenantName} - Amaxoft</title>
        </head>
        <body style="font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f5f7fa;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f7fa; padding: 40px 20px;">
            <tr>
              <td align="center" style="padding: 0;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">

                  <!-- Header con logo -->
                  <tr>
                    <td style="background: linear-gradient(135deg, #166099 0%, #3698d0 100%); padding: 35px 25px; text-align: center;">
                      <img src="${logoUrl}" alt="Amaxoft" style="height: 45px; margin-bottom: 15px; max-width: 100%; display: block; margin-left: auto; margin-right: auto;" />
                      <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 600; word-wrap: break-word; word-break: break-word; line-height: 1.3; padding: 0 5px;">¡Has sido invitado!</h1>
                      <p style="color: rgba(255,255,255,0.9); margin: 12px 0 0 0; font-size: 16px; word-wrap: break-word; word-break: break-word; line-height: 1.4; padding: 0 10px;">Únete a ${invitation.tenantName}</p>
                    </td>
                  </tr>

                  <!-- Contenido principal -->
                  <tr>
                    <td style="padding: 40px 30px;">
                      <h2 style="color: #1a1a1a; margin: 0 0 20px 0; font-size: 20px;">Hola,</h2>

                      <p style="color: #4a4a4a; margin: 0 0 25px 0; font-size: 15px; word-wrap: break-word; line-height: 1.6;">
                        ${
                          invitation.inviterName
                            ? `<strong>${invitation.inviterName}</strong> te ha invitado`
                            : "Has sido invitado"
                        } a unirte a <strong style="color: #166099; word-wrap: break-word;">${invitation.tenantName}</strong> en Amaxoft.
                      </p>

                      <!-- Información de la invitación -->
                      <div style="background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%); border-radius: 12px; padding: 25px; margin: 25px 0; border: 1px solid #e2e8f0;">
                        <h3 style="color: #166099; margin: 0 0 20px 0; font-size: 16px; font-weight: 600;">
                          📋 Detalles de la Invitación
                        </h3>

                        <table width="100%" cellpadding="0" cellspacing="0">
                          <tr>
                            <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0;">
                              <span style="color: #64748b; font-size: 13px;">Organización:</span><br>
                              <span style="color: #1a1a1a; font-size: 15px; font-weight: 600; word-wrap: break-word; word-break: break-word; display: inline-block; max-width: 100%;">${invitation.tenantName}</span>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0;">
                              <span style="color: #64748b; font-size: 13px;">Rol asignado:</span><br>
                              <span style="background: #166099; color: white; padding: 4px 12px; border-radius: 20px; font-size: 13px; font-weight: 500; display: inline-block; margin-top: 5px;">${roleName}</span>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding: 10px 0;">
                              <span style="color: #64748b; font-size: 13px;">Válido hasta:</span><br>
                              <span style="color: #1a1a1a; font-size: 15px; font-weight: 600;">${expiresAtFormatted}</span>
                              <span style="color: #64748b; font-size: 13px; display: block; margin-top: 5px;">
                                (${daysUntilExpiry} ${daysUntilExpiry === 1 ? "día" : "días"} restantes)
                              </span>
                            </td>
                          </tr>
                        </table>
                      </div>

                      <!-- Alerta de expiración -->
                      ${
                        daysUntilExpiry <= 2
                          ? `
                      <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 0 8px 8px 0; margin: 25px 0;">
                        <p style="margin: 0; color: #92400e; font-size: 14px;">
                          <strong>⏰ Importante:</strong> Esta invitación expira pronto. Acepta antes de ${expiresAtFormatted}.
                        </p>
                      </div>
                      `
                          : ""
                      }

                      <!-- Botón de aceptar -->
                      <div style="text-align: center; margin: 30px 0;">
                        <a href="${invitation.inviteUrl}"
                           style="background: linear-gradient(135deg, #166099 0%, #3698d0 100%);
                                  color: white;
                                  padding: 16px 40px;
                                  text-decoration: none;
                                  border-radius: 8px;
                                  font-weight: 600;
                                  font-size: 16px;
                                  display: inline-block;
                                  box-shadow: 0 4px 6px rgba(22, 96, 153, 0.3);">
                          Aceptar Invitación
                        </a>
                      </div>

                      <!-- Información adicional -->
                      <div style="margin-top: 30px; padding-top: 25px; border-top: 1px solid #e2e8f0;">
                        <h4 style="color: #1a1a1a; margin: 0 0 15px 0; font-size: 15px;">¿Qué sigue?</h4>
                        <ol style="color: #4a4a4a; font-size: 14px; margin: 0; padding-left: 20px;">
                          <li style="margin-bottom: 8px; word-wrap: break-word;">Haz clic en el botón "Aceptar Invitación" arriba</li>
                          <li style="margin-bottom: 8px; word-wrap: break-word;">Si no tienes cuenta, deberás registrarte primero</li>
                          <li style="margin-bottom: 8px; word-wrap: break-word;">Una vez aceptada, tendrás acceso a <strong style="word-wrap: break-word;">${invitation.tenantName}</strong></li>
                          <li style="word-wrap: break-word;">Podrás colaborar con el equipo usando tu rol de ${roleName}</li>
                        </ol>
                      </div>

                      <!-- Nota de seguridad -->
                      <div style="background: #ecfdf5; border: 1px solid #a7f3d0; padding: 15px; border-radius: 8px; margin: 25px 0;">
                        <p style="margin: 0; color: #065f46; font-size: 14px;">
                          <strong>🔒 Seguridad:</strong> Si no esperabas esta invitación, puedes ignorar este correo de forma segura.
                        </p>
                      </div>
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="background: #f8f9fa; padding: 25px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
                      <p style="margin: 0 0 10px 0; color: #64748b; font-size: 13px;">
                        ¿Necesitas ayuda? Contacta a nuestro equipo de soporte
                      </p>
                      <p style="margin: 0 0 15px 0;">
                        <a href="mailto:soporte@amaxoft.com" style="color: #166099; text-decoration: none; font-size: 14px;">soporte@amaxoft.com</a>
                      </p>
                      <p style="margin: 0; color: #94a3b8; font-size: 12px;">
                        © ${new Date().getFullYear()} Amaxoft IT Solutions. Todos los derechos reservados.<br>
                        Este email fue enviado a ${invitation.email}
                      </p>
                    </td>
                  </tr>

                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `;

      const result = await resend.emails.send({
        from: `${EmailService.FROM_NAME} <${EmailService.FROM_EMAIL}>`,
        to: invitation.email,
        subject: `Invitación a ${invitation.tenantName} - Amaxoft`,
        html: html,
      });

      // Verificar respuesta de Resend
      if (result.error) {
        logger.error(
          {
            email: invitation.email,
            error: result.error,
            errorCode: (result.error as any).code,
            errorMessage: result.error.message,
          },
          "Resend API returned error for tenant invitation"
        );
        return false;
      }

      // Verificar que se obtuvo un ID de email (indica éxito)
      if (!result.data || !result.data.id) {
        logger.error(
          {
            email: invitation.email,
            result: JSON.stringify(result),
          },
          "Resend returned invalid response - no email ID for tenant invitation"
        );
        return false;
      }

      logger.info(
        {
          email: invitation.email,
          tenantName: invitation.tenantName,
          emailId: result.data.id,
        },
        "Tenant invitation email sent successfully"
      );
      return true;
    } catch (error) {
      logger.error(
        {
          email: invitation.email,
          tenantName: invitation.tenantName,
          error: error instanceof Error ? error.message : String(error),
        },
        "Error sending tenant invitation email"
      );
      return false;
    }
  }

  /**
   * Envía email con credenciales de acceso para usuarios creados desde invitación a tenant
   */
  static async sendTenantUserCredentials(params: {
    email: string;
    name: string;
    tempPassword: string;
    loginUrl: string;
    tenantName: string;
  }): Promise<boolean> {
    if (!resend) {
      logger.error({}, "Resend not configured. Cannot send credentials email.");
      return false;
    }

    const { email, name, tempPassword, loginUrl, tenantName } = params;

    try {
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f5f7fa;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f7fa; padding: 40px 20px;">
            <tr>
              <td align="center">
                <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background: white; border-radius: 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
                  
                  <!-- Header -->
                  <tr>
                    <td style="background: linear-gradient(135deg, #166099 0%, #3698d0 100%); padding: 30px; text-align: center;">
                      <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 700;">
                        ¡Bienvenido a Amaxoft!
                      </h1>
                      <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">
                        Tu cuenta ha sido creada
                      </p>
                    </td>
                  </tr>

                  <!-- Content -->
                  <tr>
                    <td style="padding: 40px;">
                      <p style="color: #1a1a1a; font-size: 16px; margin: 0 0 20px 0;">
                        Hola <strong>${name}</strong>,
                      </p>
                      
                      <p style="color: #4a4a4a; font-size: 15px; margin: 0 0 25px 0;">
                        Se ha creado una cuenta para ti en <strong>Amaxoft</strong> para acceder a <strong>${tenantName}</strong>.
                      </p>

                      <!-- Credenciales -->
                      <div style="background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%); border-radius: 12px; padding: 25px; margin: 25px 0; border: 1px solid #e2e8f0;">
                        <h3 style="color: #166099; margin: 0 0 20px 0; font-size: 16px; font-weight: 600;">
                          🔐 Tus Credenciales de Acceso
                        </h3>

                        <table width="100%" cellpadding="0" cellspacing="0">
                          <tr>
                            <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0;">
                              <span style="color: #64748b; font-size: 13px;">Email:</span><br>
                              <span style="color: #1a1a1a; font-size: 15px; font-weight: 600;">${email}</span>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding: 10px 0;">
                              <span style="color: #64748b; font-size: 13px;">Contraseña temporal:</span><br>
                              <code style="background: #1e293b; color: #fbbf24; padding: 8px 16px; border-radius: 6px; font-size: 16px; font-weight: 600; display: inline-block; margin-top: 5px; letter-spacing: 1px;">${tempPassword}</code>
                            </td>
                          </tr>
                        </table>
                      </div>

                      <!-- Alerta de seguridad -->
                      <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 0 8px 8px 0; margin: 25px 0;">
                        <p style="margin: 0; color: #92400e; font-size: 14px;">
                          <strong>⚠️ Importante:</strong> Te recomendamos cambiar tu contraseña después de iniciar sesión por primera vez.
                        </p>
                      </div>

                      <!-- Botón -->
                      <div style="text-align: center; margin: 30px 0;">
                        <a href="${loginUrl}"
                           style="background: linear-gradient(135deg, #166099 0%, #3698d0 100%);
                                  color: white;
                                  padding: 16px 40px;
                                  text-decoration: none;
                                  border-radius: 8px;
                                  font-weight: 600;
                                  font-size: 16px;
                                  display: inline-block;
                                  box-shadow: 0 4px 6px rgba(22, 96, 153, 0.3);">
                          Iniciar Sesión
                        </a>
                      </div>

                      <!-- Pasos -->
                      <div style="margin-top: 30px; padding-top: 25px; border-top: 1px solid #e2e8f0;">
                        <h4 style="color: #1a1a1a; margin: 0 0 15px 0; font-size: 15px;">¿Qué sigue?</h4>
                        <ol style="color: #4a4a4a; font-size: 14px; margin: 0; padding-left: 20px;">
                          <li style="margin-bottom: 8px;">Ingresa con las credenciales de arriba</li>
                          <li style="margin-bottom: 8px;">Revisa tu correo para la invitación a ${tenantName}</li>
                          <li style="margin-bottom: 8px;">Acepta la invitación para acceder al espacio de trabajo</li>
                          <li>¡Comienza a colaborar con tu equipo!</li>
                        </ol>
                      </div>

                      <!-- Seguridad -->
                      <div style="background: #ecfdf5; border: 1px solid #a7f3d0; padding: 15px; border-radius: 8px; margin: 25px 0;">
                        <p style="margin: 0; color: #065f46; font-size: 14px;">
                          <strong>🔒 Seguridad:</strong> Nunca compartas tu contraseña con nadie. El equipo de Amaxoft nunca te pedirá tu contraseña.
                        </p>
                      </div>
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="background: #f8fafc; padding: 25px; text-align: center; border-top: 1px solid #e2e8f0;">
                      <p style="color: #64748b; font-size: 13px; margin: 0;">
                        Este correo fue enviado por <strong>Amaxoft</strong>
                      </p>
                      <p style="color: #94a3b8; font-size: 12px; margin: 10px 0 0 0;">
                        © ${new Date().getFullYear()} Amaxoft. Todos los derechos reservados.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `;

      const result = await resend.emails.send({
        from: `${EmailService.FROM_NAME} <${EmailService.FROM_EMAIL}>`,
        to: email,
        subject: `Bienvenido a ${tenantName} - Tus credenciales de acceso`,
        html,
      });

      if (result.error) {
        logger.error(
          { email, error: result.error },
          "Resend API returned error for credentials email"
        );
        return false;
      }

      logger.info({ email, tenantName }, "Credentials email sent successfully");
      return true;
    } catch (error) {
      logger.error(
        { email, error: error instanceof Error ? error.message : String(error) },
        "Error sending credentials email"
      );
      return false;
    }
  }
}
