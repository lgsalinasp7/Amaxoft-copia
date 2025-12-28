// Configuración de Feature Flags del sistema
export const FEATURE_FLAGS = {
  // Mercado Pago: usar implementación real o mock
  // Usar NEXT_PUBLIC_ para que esté disponible en el cliente
  USE_REAL_MERCADOPAGO:
    process.env.NEXT_PUBLIC_USE_REAL_MERCADOPAGO === "true" ||
    process.env.USE_REAL_MERCADOPAGO === "true" ||
    process.env.NODE_ENV === "production",

  // Suscripciones: habilitar pagos recurrentes
  USE_SUBSCRIPTIONS: process.env.USE_SUBSCRIPTIONS !== "false",

  // Validación de firma en webhooks
  VALIDATE_WEBHOOK_SIGNATURE:
    process.env.VALIDATE_WEBHOOK_SIGNATURE === "true" || process.env.NODE_ENV === "production",
} as const;

// Configuración de Mercado Pago
export const MERCADOPAGO_CONFIG = {
  publicKey:
    process.env.NODE_ENV === "production"
      ? process.env.NEXT_PUBLIC_MP_PROD_PUBLIC_KEY
      : process.env.NEXT_PUBLIC_MP_TEST_PUBLIC_KEY,

  webhookSecret:
    process.env.NODE_ENV === "production"
      ? process.env.MP_WEBHOOK_SECRET_PROD
      : process.env.MP_WEBHOOK_SECRET_TEST,

  isProduction: process.env.NODE_ENV === "production",

  supportedPaymentMethods: [
    "credit_card",
    "debit_card",
    "bank_transfer", // PSE
    "cash", // Efectivo (Efecty, Baloto, etc.)
    "digital_wallet", // Mercado Crédito
  ],
} as const;

// Configuración de la aplicación
export const APP_CONFIG = {
  // URL pública (frontend) - para redirecciones del cliente
  publicUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",

  // URL del servidor (backend) - para webhooks y llamadas de servidor a servidor
  serverUrl: process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",

  name: "Amaxoft Admin",
  supportEmail: "soporte@amaxoft.com",
} as const;
