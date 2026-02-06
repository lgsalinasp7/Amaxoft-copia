/**
 * Configuración de Sentry para Error Tracking
 *
 * Sentry está configurado y funcionando mediante los archivos del wizard:
 * - sentry.server.config.ts (Server Runtime)
 * - sentry.edge.config.ts (Edge Runtime)
 * - instrumentation-client.ts (Client Runtime)
 *
 * PLAN GRATUITO: 5,000 eventos/mes gratis - suficiente para la mayoría de proyectos
 *
 * Las funciones helper de este archivo están integradas automáticamente con el
 * sistema de logging estructurado (senior-logging-pattern) para capturar errores
 * con contexto completo.
 *
 * @see https://docs.sentry.io/platforms/javascript/guides/nextjs/
 * @see https://vercel.com/integrations/sentry
 */

import * as Sentry from "@sentry/nextjs";

/**
 * Inicializa Sentry para error tracking
 *
 * NOTA: Esta función NO debe usarse. Sentry ya está inicializado automáticamente
 * por los archivos del wizard (sentry.server.config.ts, sentry.edge.config.ts, etc.)
 *
 * @deprecated Sentry se inicializa automáticamente mediante los archivos de configuración
 */
export function initSentry(): void {
  // Sentry ya está inicializado por los archivos del wizard
  // No es necesario llamar esta función manualmente
  // if (!process.env.SENTRY_DSN) {
  //   console.warn('Sentry DSN not configured. Error tracking disabled.');
  //   return;
  // }
  // Sentry.init({
  //   dsn: process.env.SENTRY_DSN,
  //   environment: process.env.NODE_ENV || 'development',
  //
  //   // Performance monitoring
  //   tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  //
  //   // Filtering
  //   beforeSend(event, hint) {
  //     // No enviar errores de desarrollo
  //     if (process.env.NODE_ENV !== 'production') {
  //       return null;
  //     }
  //
  //     // Sanitizar datos sensibles
  //     if (event.request?.cookies) {
  //       event.request.cookies = {};
  //     }
  //     if (event.request?.headers) {
  //       delete event.request.headers['authorization'];
  //       delete event.request.headers['cookie'];
  //       delete event.request.headers['x-csrf-token'];
  //     }
  //
  //     // Sanitizar user data si existe
  //     if (event.user) {
  //       event.user = {
  //         id: event.user.id,
  //         // No incluir email u otros datos sensibles
  //       };
  //     }
  //
  //     return event;
  //   },
  //
  //   // Ignorar errores comunes no críticos
  //   ignoreErrors: [
  //     'ResizeObserver loop',
  //     'ResizeObserver loop limit exceeded',
  //     'Network request failed',
  //     'Load failed',
  //     'Failed to fetch',
  //     'NetworkError',
  //     'AbortError',
  //   ],
  //
  //   // Configuración adicional
  //   integrations: [
  //     // Integraciones por defecto de Next.js
  //   ],
  //
  //   // Configuración de release tracking
  //   release: process.env.SENTRY_RELEASE || undefined,
  //
  //   // Configuración de debug (solo en desarrollo)
  //   debug: process.env.NODE_ENV === 'development',
  // });
}

/**
 * Captura una excepción manualmente
 * Útil para errores que no se capturan automáticamente
 *
 * Esta función está integrada automáticamente con logApiError() para capturar
 * todos los errores del sistema de logging estructurado.
 */
export function captureException(error: Error, context?: Record<string, unknown>): void {
  Sentry.captureException(error, {
    extra: context,
  });
}

/**
 * Captura un mensaje manualmente
 * Útil para eventos importantes que no son errores
 */
export function captureMessage(
  message: string,
  level: "info" | "warning" | "error" = "info"
): void {
  Sentry.captureMessage(message, level);
}

/**
 * Agrega contexto adicional a eventos futuros
 *
 * Se usa automáticamente por logApiError() para agregar contexto de la request,
 * operación, tenant, etc.
 */
export function setContext(name: string, context: Record<string, unknown>): void {
  Sentry.setContext(name, context);
}

/**
 * Establece información del usuario actual
 *
 * Se usa automáticamente por logApiError() cuando hay un usuario autenticado
 * en el contexto de la request.
 */
export function setUser(user: { id: string; email?: string; role?: string } | null): void {
  Sentry.setUser(
    user
      ? {
          id: user.id,
          email: user.email, // Incluir email para mejor debugging en producción
        }
      : null
  );
}
