/**
 * Utilidades para el contexto del tenant
 */

import { headers } from "next/headers";

/**
 * Extraer slug del tenant desde los headers del request
 * (Usado en Server Components y API Routes)
 */
export async function getTenantSlugFromHeaders(): Promise<string | null> {
  const headersList = await headers();
  return headersList.get("x-tenant-slug");
}

/**
 * Extraer slug del tenant desde la URL del pathname
 * Espera formato: /tenant/[slug]/...
 */
export function getTenantSlugFromPathname(pathname: string): string | null {
  const match = pathname.match(/^\/tenant\/([^/]+)/);
  return match ? match[1] : null;
}

/**
 * Verificar si estamos en contexto de tenant
 */
export async function isInTenantContext(): Promise<boolean> {
  const slug = await getTenantSlugFromHeaders();
  return slug !== null;
}

/**
 * Generar URL base para el tenant actual
 */
export function getTenantBaseUrl(slug: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://amaxoft.com";
  
  // En desarrollo, agregar parámetro de query
  if (process.env.NODE_ENV === "development") {
    return `${baseUrl}?tenant=${slug}`;
  }
  
  // En producción, usar subdominio
  const url = new URL(baseUrl);
  return `https://${slug}.${url.hostname}`;
}

/**
 * Generar slug desde nombre de empresa
 */
export function generateTenantSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remover acentos
    .replace(/[^a-z0-9]+/g, "") // Solo letras y números
    .slice(0, 30); // Máximo 30 caracteres
}

/**
 * Validar formato de slug
 */
export function isValidTenantSlug(slug: string): boolean {
  // Solo letras minúsculas y números, 3-30 caracteres
  return /^[a-z0-9]{3,30}$/.test(slug);
}

