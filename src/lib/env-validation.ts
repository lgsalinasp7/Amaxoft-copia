/**
 * Validación de Variables de Entorno
 *
 * Valida que todas las variables de entorno requeridas estén configuradas
 * y cumplan con los requisitos de seguridad antes de iniciar la aplicación.
 *
 * @throws Error si alguna variable requerida falta o es inválida
 */

import { z } from "zod";

/**
 * Schema de validación para variables de entorno
 */
const envSchema = z.object({
  // ============================================
  // BASE DE DATOS
  // ============================================
  DATABASE_URL: z.url("DATABASE_URL debe ser una URL válida"),

  // ============================================
  // AUTENTICACIÓN JWT
  // ============================================
  JWT_SECRET: z
    .string()
    .min(32, "JWT_SECRET debe tener al menos 32 caracteres para ser seguro"),
  NEXTAUTH_SECRET: z
    .string()
    .min(32, "NEXTAUTH_SECRET debe tener al menos 32 caracteres para ser seguro")
    .optional(),
  NEXTAUTH_URL: z.url("NEXTAUTH_URL debe ser una URL válida").optional(),

  // ============================================
  // GOOGLE OAUTH (opcional pero recomendado)
  // ============================================
  GOOGLE_CLIENT_ID: z.string().min(1, "GOOGLE_CLIENT_ID es requerido").optional(),
  GOOGLE_CLIENT_SECRET: z.string().min(1, "GOOGLE_CLIENT_SECRET es requerido").optional(),

  // ============================================
  // MERCADO PAGO
  // ============================================
  MP_ACCESS_TOKEN: z.string().min(1, "MP_ACCESS_TOKEN es requerido").optional(),
  MP_PROD_ACCESS_TOKEN: z.string().min(1).optional(),
  MP_TEST_ACCESS_TOKEN: z.string().min(1).optional(),
  MP_WEBHOOK_SECRET_PROD: z.string().min(1).optional(),
  MP_WEBHOOK_SECRET_TEST: z.string().min(1).optional(),
  NEXT_PUBLIC_MP_PUBLIC_KEY: z.string().min(1, "NEXT_PUBLIC_MP_PUBLIC_KEY es requerido").optional(),
  NEXT_PUBLIC_MP_PROD_PUBLIC_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_MP_TEST_PUBLIC_KEY: z.string().min(1).optional(),

  // ============================================
  // EMAIL (Resend)
  // ============================================
  RESEND_API_KEY: z.string().min(1, "RESEND_API_KEY es requerido").optional(),
  RESEND_FROM_EMAIL: z.email().optional(),
  RESEND_FROM_NAME: z.string().optional(),
  EMAIL_LOGO_URL: z.url().optional(),

  // ============================================
  // NEON (Multi-tenant)
  // ============================================
  NEON_API_KEY: z.string().min(1).optional(),
  NEON_PROJECT_ID: z.string().min(1).optional(),

  // ============================================
  // IMPERSONATION
  // ============================================
  IMPERSONATION_SECRET: z.string().min(32).optional(),

  // ============================================
  // APP
  // ============================================
  NEXT_PUBLIC_APP_URL: z.url("NEXT_PUBLIC_APP_URL debe ser una URL válida").optional(),
  NODE_ENV: z.enum(["development", "production", "test"], {
    errorMap: () => ({
      message: "NODE_ENV debe ser 'development', 'production' o 'test'",
    }),
  }),

  // ============================================
  // LOGGING
  // ============================================
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).optional(),
  NEXT_PUBLIC_LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).optional(),

  // ============================================
  // REDIS (opcional pero recomendado para producción)
  // ============================================
  REDIS_URL: z.url("REDIS_URL debe ser una URL válida").optional(),

  // ============================================
  // MONITOREO
  // ============================================
  SENTRY_DSN: z.url("SENTRY_DSN debe ser una URL válida").optional(),

  // ============================================
  // VERCEL (auto-configuradas por Vercel)
  // ============================================
  VERCEL: z.string().optional(),
  VERCEL_URL: z.string().optional(),
  VERCEL_REGION: z.string().optional(),
  VERCEL_DEPLOYMENT_URL: z.string().optional(),
});

/**
 * Tipo TypeScript inferido del schema
 */
export type ValidatedEnv = z.infer<typeof envSchema>;

/**
 * Valida las variables de entorno
 * @param env - Objeto con las variables de entorno (default: process.env)
 * @returns Objeto con las variables validadas
 * @throws Error si alguna variable es inválida
 */
export function validateEnv(env: NodeJS.ProcessEnv = process.env): ValidatedEnv {
  const result = envSchema.safeParse(env);

  if (!result.success) {
    const errors = result.error.format();

    console.error("❌ Error: Variables de entorno inválidas o faltantes:");
    console.error("");

    // Mostrar errores de forma legible
    Object.entries(errors).forEach(([key, value]) => {
      if (key !== "_errors" && value && typeof value === "object" && "_errors" in value) {
        const errorMessages = (value as { _errors: string[] })._errors;
        if (errorMessages && errorMessages.length > 0) {
          console.error(`  • ${key}: ${errorMessages.join(", ")}`);
        }
      }
    });

    console.error("");
    console.error("💡 Solución:");
    console.error("  1. Copia .env.example a .env.local");
    console.error("  2. Completa todas las variables requeridas");
    console.error("  3. Genera secrets seguros con: openssl rand -base64 64");
    console.error("");

    throw new Error("Invalid environment configuration");
  }

  // Validaciones adicionales de seguridad
  const validated = result.data;

  // En producción, validar que los secrets no sean valores por defecto
  if (validated.NODE_ENV === "production") {
    const insecureSecrets = [
      "fallback-secret-key",
      "your-secret-key-here",
      "change-me-in-production",
      "secret",
      "password",
    ];

    if (insecureSecrets.includes(validated.JWT_SECRET)) {
      throw new Error(
        "JWT_SECRET no puede ser un valor por defecto inseguro en producción. " +
          "Genera un secret seguro con: openssl rand -base64 64"
      );
    }

    if (
      validated.NEXTAUTH_SECRET &&
      insecureSecrets.includes(validated.NEXTAUTH_SECRET)
    ) {
      throw new Error(
        "NEXTAUTH_SECRET no puede ser un valor por defecto inseguro en producción. " +
          "Genera un secret seguro con: openssl rand -base64 64"
      );
    }

    // En producción, recomendar Redis para rate limiting distribuido
    if (!validated.REDIS_URL) {
      console.warn(
        "⚠️  Advertencia: REDIS_URL no está configurado. " +
          "Se recomienda usar Redis para rate limiting distribuido en producción."
      );
    }

    // En producción, recomendar servicio de email
    if (!validated.RESEND_API_KEY) {
      console.warn(
        "⚠️  Advertencia: RESEND_API_KEY no está configurado. " +
          "Se recomienda configurar un servicio de email para producción."
      );
    }

    // En producción, verificar MercadoPago
    if (!validated.MP_PROD_ACCESS_TOKEN && !validated.MP_ACCESS_TOKEN) {
      console.warn(
        "⚠️  Advertencia: MP_PROD_ACCESS_TOKEN no está configurado. " +
          "Los pagos no funcionarán en producción."
      );
    }

    // En producción, verificar Sentry para monitoreo
    if (!validated.SENTRY_DSN) {
      console.warn(
        "⚠️  Advertencia: SENTRY_DSN no está configurado. " +
          "Se recomienda configurar Sentry para monitoreo de errores."
      );
    }
  }

  return validated;
}

/**
 * Valida las variables de entorno al inicio de la aplicación
 * Solo valida en producción o cuando se especifica explícitamente
 *
 * @param force - Forzar validación incluso en desarrollo (default: false)
 */
export function validateEnvOnStartup(force: boolean = false): void {
  // Solo validar en producción o si se fuerza
  if (process.env.NODE_ENV === "production" || force) {
    try {
      validateEnv();
      console.log("✅ Variables de entorno validadas correctamente");
    } catch (error) {
      // En producción, lanzar error (no usar process.exit en Edge Runtime)
      if (process.env.NODE_ENV === "production") {
        // En Edge Runtime no podemos usar process.exit
        // Lanzar error para que Next.js lo maneje
        console.error("❌ Error crítico de validación de entorno:", error);
        throw error;
      }
      // En desarrollo, solo mostrar advertencia
      console.warn("⚠️  Advertencia de validación de entorno:", error);
    }
  }
}
