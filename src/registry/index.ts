/**
 * Registry de Productos Amaxoft
 *
 * Punto central de configuración para todos los productos/apps multi-tenant.
 * Cada producto puede tener su propia configuración de:
 * - Schema de base de datos
 * - Dashboard y menús
 * - Características habilitadas
 * - Permisos personalizados
 *
 * @example
 * ```typescript
 * import { productRegistry, getProduct } from "@/registry";
 *
 * // Obtener todos los productos
 * const allProducts = Object.values(productRegistry);
 *
 * // Obtener producto específico
 * const gestionAdm = getProduct("gestion-adm");
 *
 * // Verificar si una feature está habilitada
 * const hasFeature = isFeatureEnabled("gestion-adm", "facturacion");
 * ```
 */

import type { ProductConfig, ProductRegistry } from "./types";
import { gestionAdmConfig } from "./products/gestion-adm";
import { admReservasConfig } from "./products/adm-reservas";
import { admGerencialConfig } from "./products/adm-gerencial";
import { admProyectosConfig } from "./products/adm-proyectos";

// ============================================================================
// Registry Central
// ============================================================================

export const productRegistry: ProductRegistry = {
  "gestion-adm": gestionAdmConfig,
  "adm-reservas": admReservasConfig,
  "adm-gerencial": admGerencialConfig,
  "adm-proyectos": admProyectosConfig,
};

// ============================================================================
// Helpers
// ============================================================================

/**
 * Obtiene la configuración de un producto por ID
 */
export function getProduct(productId: string): ProductConfig | undefined {
  return productRegistry[productId];
}

/**
 * Obtiene todos los productos habilitados
 */
export function getEnabledProducts(): ProductConfig[] {
  return Object.values(productRegistry).filter((p) => p.enabled);
}

/**
 * Verifica si una feature está habilitada para un producto
 */
export function isFeatureEnabled(productId: string, featureId: string): boolean {
  const product = getProduct(productId);
  if (!product) return false;

  const feature = product.features.find((f) => f.id === featureId);
  return feature?.enabled ?? false;
}

/**
 * Obtiene los items de menú para un producto
 */
export function getMenuItems(productId: string) {
  const product = getProduct(productId);
  return product?.dashboard.menuItems ?? [];
}

/**
 * Verifica si un rol tiene acceso a un producto
 */
export function hasProductAccess(productId: string, userRole: string): boolean {
  const product = getProduct(productId);
  if (!product) return false;

  return product.permissions.allowedRoles.includes(userRole);
}

/**
 * Verifica si un rol tiene un permiso específico en un producto
 */
export function hasPermission(productId: string, permissionId: string, userRole: string): boolean {
  const product = getProduct(productId);
  if (!product) return false;

  const permission = product.permissions.customPermissions?.[permissionId];
  if (!permission) return false;

  return permission.defaultRoles.includes(userRole);
}

// ============================================================================
// Exports
// ============================================================================

export type { ProductConfig, ProductRegistry, DashboardConfig } from "./types";
export * from "./products";
