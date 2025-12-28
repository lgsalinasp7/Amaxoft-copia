import { MercadoPagoConfig, Payment, Preference, PreApproval } from "mercadopago";
import { logger } from "@/lib/logger";
import crypto from "crypto";

// Tipos para los datos de entrada
export interface PaymentPreferenceData {
  items: Array<{
    id?: string;
    title: string;
    description?: string;
    quantity: number;
    unit_price: number;
    currency_id?: string;
  }>;
  payer?: {
    name?: string;
    surname?: string;
    email?: string;
    phone?: {
      area_code?: string;
      number?: string;
    };
    identification?: {
      type?: string;
      number?: string;
    };
  };
  back_urls?: {
    success: string;
    failure: string;
    pending: string;
  };
  notification_url?: string;
  external_reference?: string;
  statement_descriptor?: string;
  payment_methods?: {
    excluded_payment_methods?: Array<{ id: string }>;
    excluded_payment_types?: Array<{ id: string }>;
    installments?: number;
  };
}

export interface SubscriptionData {
  reason: string;
  auto_recurring: {
    frequency: number;
    frequency_type: "days" | "months";
    transaction_amount: number;
    currency_id: string;
  };
  back_url: string;
  payer_email: string;
  external_reference?: string;
  status?: string;
}

class MercadoPagoService {
  private client: MercadoPagoConfig;
  private paymentClient: Payment;
  private preferenceClient: Preference;
  private preApprovalClient: PreApproval;
  private isProduction: boolean;

  constructor() {
    this.isProduction = process.env.NODE_ENV === "production";

    const accessToken = this.isProduction
      ? process.env.MP_PROD_ACCESS_TOKEN!
      : process.env.MP_TEST_ACCESS_TOKEN!;

    if (!accessToken) {
      const envType = this.isProduction ? "production" : "test";
      throw new Error(
        `Mercado Pago ${envType} access token no configurado. ` +
          `Por favor configura MP_${this.isProduction ? "PROD" : "TEST"}_ACCESS_TOKEN en .env.local`
      );
    }

    logger.info({ isProduction: this.isProduction }, "Inicializando Mercado Pago Service");

    this.client = new MercadoPagoConfig({
      accessToken,
      options: {
        timeout: 5000,
        // Note: idempotencyKey se configura por request, no globalmente
      },
    });

    this.paymentClient = new Payment(this.client);
    this.preferenceClient = new Preference(this.client);
    this.preApprovalClient = new PreApproval(this.client);
  }

  /**
   * Generar idempotency key único por transacción
   */
  private generateIdempotencyKey(prefix: string, identifier: string): string {
    const timestamp = Date.now();
    return `amaxoft-${prefix}-${identifier}-${timestamp}`;
  }

  /**
   * Crear preferencia de pago para Checkout Bricks
   */
  async createPaymentPreference(data: PaymentPreferenceData) {
    const idempotencyKey = this.generateIdempotencyKey(
      "preference",
      data.external_reference || `ref-${Date.now()}`
    );

    logger.info({ data, idempotencyKey }, "Creating Mercado Pago payment preference");

    try {
      // Construir el body de la preferencia
      const preferenceBody: any = {
        items: data.items.map((item) => ({
          id: item.id || "item",
          title: item.title,
          description: item.description || "",
          quantity: item.quantity,
          unit_price: item.unit_price,
          currency_id: item.currency_id || "COP",
        })),
        payer: data.payer,
        external_reference: data.external_reference,
        statement_descriptor: data.statement_descriptor,
        payment_methods: data.payment_methods,
      };

      // Solo agregar notification_url si está definido y válido
      if (data.notification_url && data.notification_url.trim() !== "") {
        preferenceBody.notification_url = data.notification_url;
      }

      // Para Payment Brick, NO usar auto_return ni back_urls
      // El Brick maneja el flujo internamente con callbacks
      // Solo agregar back_urls si están definidas (para Checkout Pro, no para Brick)
      // Pero NO agregar auto_return porque causa error con Payment Brick
      if (data.back_urls?.success) {
        preferenceBody.back_urls = data.back_urls;
        // NO agregar auto_return para Payment Brick
        // auto_return solo se usa para Checkout Pro (redirección)
      }

      const preference = await this.preferenceClient.create({
        body: preferenceBody,
        requestOptions: {
          idempotencyKey,
        },
      });

      logger.info(
        { preferenceId: preference.id, idempotencyKey },
        "Payment preference created successfully"
      );

      return preference;
    } catch (error: any) {
      // Log detallado del error para debugging
      const errorMessage = error?.message || "Error desconocido al crear preferencia";
      const errorStatus = error?.status || error?.statusCode || "N/A";
      const errorCause = error?.cause || "N/A";
      
      logger.error(
        {
          error: {
            message: errorMessage,
            status: errorStatus,
            cause: errorCause,
            fullError: error,
          },
          data,
          idempotencyKey,
        },
        "Error creating payment preference"
      );

      // Lanzar error con mensaje más descriptivo
      const enhancedError = new Error(
        `Error al crear preferencia de Mercado Pago: ${errorMessage}${errorStatus !== "N/A" ? ` (Status: ${errorStatus})` : ""}`
      );
      (enhancedError as any).originalError = error;
      throw enhancedError;
    }
  }

  /**
   * Obtener información de un pago por ID
   */
  async getPayment(paymentId: string) {
    logger.info({ paymentId }, "Getting payment from Mercado Pago");

    try {
      const payment = await this.paymentClient.get({
        id: paymentId,
      });

      logger.info({ paymentId, status: payment.status }, "Payment retrieved successfully");

      return payment;
    } catch (error) {
      logger.error({ error, paymentId }, "Error getting payment");
      throw error;
    }
  }

  /**
   * Crear suscripción recurrente
   */
  async createSubscription(data: SubscriptionData) {
    const idempotencyKey = this.generateIdempotencyKey(
      "subscription",
      data.external_reference || `sub-${Date.now()}`
    );

    logger.info({ data, idempotencyKey }, "Creating Mercado Pago subscription");

    try {
      const subscription = await this.preApprovalClient.create({
        body: {
          reason: data.reason,
          auto_recurring: data.auto_recurring,
          back_url: data.back_url,
          payer_email: data.payer_email,
          external_reference: data.external_reference,
          status: data.status || "pending",
        },
        requestOptions: {
          idempotencyKey,
        },
      });

      logger.info(
        { subscriptionId: subscription.id, idempotencyKey },
        "Subscription created successfully"
      );

      return subscription;
    } catch (error) {
      logger.error({ error, data, idempotencyKey }, "Error creating subscription");
      throw error;
    }
  }

  /**
   * Obtener información de una suscripción por ID
   */
  async getSubscription(subscriptionId: string) {
    logger.info({ subscriptionId }, "Getting subscription from Mercado Pago");

    try {
      const subscription = await this.preApprovalClient.get({
        id: subscriptionId,
      });

      logger.info(
        { subscriptionId, status: subscription.status },
        "Subscription retrieved successfully"
      );

      return subscription;
    } catch (error) {
      logger.error({ error, subscriptionId }, "Error getting subscription");
      throw error;
    }
  }

  /**
   * Cancelar una suscripción
   */
  async cancelSubscription(subscriptionId: string) {
    logger.info({ subscriptionId }, "Cancelling subscription");

    try {
      const subscription = await this.preApprovalClient.update({
        id: subscriptionId,
        body: {
          status: "cancelled",
        },
      });

      logger.info({ subscriptionId }, "Subscription cancelled successfully");

      return subscription;
    } catch (error) {
      logger.error({ error, subscriptionId }, "Error cancelling subscription");
      throw error;
    }
  }

  /**
   * Obtener métodos de pago disponibles
   */
  async getPaymentMethods() {
    logger.info({}, "Getting payment methods from Mercado Pago");

    try {
      // La API de Mercado Pago permite obtener métodos de pago
      // pero requiere hacer una llamada HTTP directa
      const response = await fetch("https://api.mercadopago.com/v1/payment_methods", {
        headers: {
          Authorization: `Bearer ${this.isProduction ? process.env.MP_PROD_ACCESS_TOKEN : process.env.MP_TEST_ACCESS_TOKEN}`,
        },
      });

      if (!response.ok) {
        throw new Error("Error fetching payment methods");
      }

      const methods = await response.json();
      logger.info({ count: methods.length }, "Payment methods retrieved");

      return methods;
    } catch (error) {
      logger.error({ error }, "Error getting payment methods");
      throw error;
    }
  }

  /**
   * Validar firma de webhook de Mercado Pago
   * Implementación según documentación oficial:
   * https://www.mercadopago.com.co/developers/es/docs/your-integrations/notifications/webhooks
   */
  validateWebhookSignature(
    signature: string | null,
    requestId: string | null,
    dataId: string
  ): boolean {
    if (!signature || !requestId) {
      logger.warn({}, "Missing signature or request ID in webhook");
      return false;
    }

    // En modo test, validación opcional
    if (!this.isProduction) {
      logger.info({}, "Webhook signature validation skipped (test mode)");
      return true;
    }

    // Verificar que el secret esté configurado
    const secret = this.isProduction
      ? process.env.MP_WEBHOOK_SECRET_PROD
      : process.env.MP_WEBHOOK_SECRET_TEST;

    if (!secret) {
      logger.error(
        { isProduction: this.isProduction },
        "MP_WEBHOOK_SECRET not configured for production"
      );
      return false;
    }

    try {
      // Parsear signature: "ts=1234567890,v1=hash"
      const parts = signature.split(",");

      if (parts.length !== 2) {
        logger.warn({ signature }, "Invalid signature format: expected 2 parts");
        return false;
      }

      const tsMatch = parts[0].match(/ts=(\d+)/);
      const v1Match = parts[1].match(/v1=([a-f0-9]+)/);

      if (!tsMatch || !v1Match) {
        logger.warn({ signature }, "Invalid signature format: regex mismatch");
        return false;
      }

      const timestamp = tsMatch[1];
      const receivedHash = v1Match[1];

      // Validación de timestamp para prevenir replay attacks (máximo 5 minutos)
      const currentTime = Math.floor(Date.now() / 1000);
      const timestampNum = parseInt(timestamp, 10);
      const timeDiff = currentTime - timestampNum;

      if (timeDiff > 300) {
        // 5 minutos
        logger.warn(
          { timestamp, currentTime, timeDiff },
          "Webhook timestamp too old (replay attack?)"
        );
        return false;
      }

      if (timeDiff < -60) {
        // Timestamp en el futuro (más de 1 minuto)
        logger.warn({ timestamp, currentTime, timeDiff }, "Webhook timestamp in the future");
        return false;
      }

      // Construir template según documentación oficial
      const signatureTemplate = `id:${dataId};request-id:${requestId};ts:${timestamp};`;

      // Calcular HMAC-SHA256
      const calculatedHash = crypto
        .createHmac("sha256", secret)
        .update(signatureTemplate)
        .digest("hex");

      // Comparación segura usando timingSafeEqual
      const isValid = crypto.timingSafeEqual(
        Buffer.from(receivedHash, "hex"),
        Buffer.from(calculatedHash, "hex")
      );

      if (!isValid) {
        logger.error(
          { dataId, requestId, receivedHash: receivedHash.substring(0, 10) },
          "Webhook signature validation failed"
        );
      } else {
        logger.info({ dataId, requestId }, "Webhook signature validated successfully");
      }

      return isValid;
    } catch (error) {
      logger.error({ error, signature, dataId }, "Error validating webhook signature");
      return false;
    }
  }

  /**
   * Obtener información del entorno
   */
  getEnvironmentInfo() {
    return {
      isProduction: this.isProduction,
      hasAccessToken: !!this.client,
    };
  }
}

// Instancia singleton lazy (solo se inicializa cuando se usa)
let mercadoPagoServiceInstance: MercadoPagoService | null = null;

/**
 * Obtener instancia de MercadoPago Service (lazy initialization)
 * Esto evita que se inicialice durante el build de Next.js
 */
function getMercadoPagoService(): MercadoPagoService {
  if (!mercadoPagoServiceInstance) {
    mercadoPagoServiceInstance = new MercadoPagoService();
  }
  return mercadoPagoServiceInstance;
}

// Proxy para lazy initialization
export const mercadoPagoService = new Proxy({} as MercadoPagoService, {
  get(_target, prop) {
    const service = getMercadoPagoService();
    const value = service[prop as keyof MercadoPagoService];
    if (typeof value === "function") {
      return value.bind(service);
    }
    return value;
  },
});
