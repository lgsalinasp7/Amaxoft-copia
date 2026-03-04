/**
 * Extrae contexto de request para logging estructurado
 *
 * Proporciona información completa del contexto de una request API:
 * - Request ID para correlación entre servicios
 * - Información de usuario (si está autenticado)
 * - Información de tenant (multi-tenant)
 * - Método HTTP y endpoint
 * - IP y User-Agent del cliente
 *
 * @example
 * ```typescript
 * const context = extractApiContext(request, { slug: "tenant-slug" });
 * logger.info(context, "Operación iniciada");
 * ```
 */

import { NextRequest } from "next/server";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";

export interface ApiContext {
  /**
   * Request ID único para correlación entre servicios
   */
  requestId: string | null;
  /**
   * ID del usuario autenticado (si existe)
   */
  userId: string | null;
  /**
   * Email del usuario autenticado (si existe)
   */
  userEmail: string | null;
  /**
   * ID del tenant (si existe)
   */
  tenantId: string | null;
  /**
   * Slug del tenant (si existe)
   */
  tenantSlug: string | null;
  /**
   * Método HTTP (GET, POST, PUT, DELETE, etc.)
   */
  method: string;
  /**
   * Endpoint de la API (pathname)
   */
  endpoint: string;
  /**
   * IP del cliente
   */
  ip: string | null;
  /**
   * User-Agent del cliente
   */
  userAgent: string | null;
}

export interface TenantApiContext extends ApiContext {
  productId: string | null;
  appType: string | null;
}

/**
 * Extrae contexto completo de una request Next.js
 *
 * @param request - Request de Next.js
 * @param params - Parámetros de ruta (opcional, para extraer tenant slug)
 * @returns Contexto estructurado de la request
 */
export function extractApiContext(
  request: NextRequest,
  params?: Record<string, string>
): ApiContext {
  // Extraer request ID del header (generado por middleware)
  const requestId = request.headers.get("x-request-id");

  // Extraer información de usuario de headers (si existe)
  // Estos headers se establecen en el middleware después de validar el token
  const userId = request.headers.get("x-user-id");
  const userEmail = request.headers.get("x-user-email");

  // Extraer información de tenant
  // Prioridad: header x-tenant-id > header x-tenant-slug > params.slug
  const tenantId = request.headers.get("x-tenant-id");
  const tenantSlug = request.headers.get("x-tenant-slug") || params?.slug || null;

  // Extraer información de la request
  const method = request.method;
  const endpoint = request.nextUrl.pathname;

  // Extraer IP del cliente
  // x-forwarded-for puede contener múltiples IPs (proxy chain)
  // Tomar la primera IP que es la del cliente original
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor
    ? forwardedFor.split(",")[0].trim()
    : request.headers.get("x-real-ip") || null;

  const userAgent = request.headers.get("user-agent");

  return {
    requestId,
    userId,
    userEmail,
    tenantId,
    tenantSlug,
    method,
    endpoint,
    ip,
    userAgent,
  };
}

/**
 * Resuelve el contexto de tenant/producto desde headers y slug.
 * Si faltan datos en headers, consulta el tenant por slug.
 */
export async function resolveTenantApiContext(
  request: NextRequest,
  params?: Record<string, string>
): Promise<TenantApiContext> {
  const baseContext = extractApiContext(request, params);

  // Prioridad: header x-tenant-id > lookup por slug
  let tenantId = baseContext.tenantId;
  let tenantSlug = baseContext.tenantSlug;
  let productId = request.headers.get("x-product-id");
  let appType = request.headers.get("x-tenant-app-type");

  if (!tenantSlug && params?.slug) {
    tenantSlug = params.slug;
  }

  if ((!tenantId || !productId || !appType) && tenantSlug) {
    const tenant = await tenantRepository.findTenantIsolationBySlug(tenantSlug);
    if (tenant) {
      tenantId = tenantId || tenant.id;
      productId = productId || tenant.productId || null;
      appType = appType || tenant.appType || null;
    }
  }

  return {
    ...baseContext,
    tenantId,
    tenantSlug,
    productId: productId || null,
    appType: appType || null,
  };
}
