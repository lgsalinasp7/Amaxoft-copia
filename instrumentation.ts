import * as Sentry from "@sentry/nextjs";

/**
 * Valida que los secrets críticos estén configurados en producción
 */
function validateCriticalSecrets() {
  const isProduction = process.env.NODE_ENV === "production";
  
  if (isProduction) {
    const requiredSecrets = [
      "JWT_SECRET",
      "NEXTAUTH_SECRET",
      "DATABASE_URL",
    ];

    const missingSecrets = requiredSecrets.filter(
      (secret) => !process.env[secret] || process.env[secret]?.length === 0
    );

    if (missingSecrets.length > 0) {
      const message = `CRITICAL: Missing required environment variables in production: ${missingSecrets.join(
        ", "
      )}`;
      console.error(message);
      // In production, we should fail fast rather than continue with missing secrets
      // throw new Error(message);
    }

    // Validate JWT_SECRET length
    const jwtSecret = process.env.JWT_SECRET;
    if (jwtSecret && jwtSecret.length < 32) {
      const message = `CRITICAL: JWT_SECRET must be at least 32 characters long (current: ${jwtSecret.length})`;
      console.error(message);
    }
  }
}

export async function register() {
  // Validate secrets at startup
  validateCriticalSecrets();

  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }
}

export const onRequestError = Sentry.captureRequestError;
