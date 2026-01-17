/**
 * Tipos para el Registry de Productos
 *
 * Define la estructura de configuración para productos/apps multi-tenant.
 */

import { ComponentType } from "react";

// ============================================================================
// Configuración de Producto
// ============================================================================

export interface ProductConfig {
  /** Identificador único del producto */
  id: string;
  
  /** Nombre visible del producto */
  name: string;
  
  /** Descripción corta */
  description: string;
  
  /** Versión actual */
  version: string;
  
  /** Path al schema de Prisma (si tiene schema específico) */
  schemaPath?: string;
  
  /** Si está habilitado */
  enabled: boolean;
  
  /** Configuración del dashboard */
  dashboard: DashboardConfig;
  
  /** Características disponibles */
  features: ProductFeature[];
  
  /** Configuración de permisos */
  permissions: ProductPermissions;
  
  /** Metadatos adicionales */
  metadata?: Record<string, any>;
}

// ============================================================================
// Configuración del Dashboard
// ============================================================================

export interface DashboardConfig {
  /** Ruta base del dashboard */
  basePath: string;
  
  /** Componente de layout (lazy loaded) */
  layout?: () => Promise<{ default: ComponentType<any> }>;
  
  /** Items del menú lateral */
  menuItems: DashboardMenuItem[];
  
  /** Widgets del home */
  homeWidgets?: DashboardWidget[];
  
  /** Tema/colores del producto */
  theme?: {
    primaryColor?: string;
    secondaryColor?: string;
    logo?: string;
  };
}

export interface DashboardMenuItem {
  id: string;
  label: string;
  icon?: string;
  path: string;
  permissions?: string[];
  children?: DashboardMenuItem[];
}

export interface DashboardWidget {
  id: string;
  title: string;
  component: () => Promise<{ default: ComponentType<any> }>;
  size: "small" | "medium" | "large";
  permissions?: string[];
}

// ============================================================================
// Características del Producto
// ============================================================================

export interface ProductFeature {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  config?: Record<string, any>;
}

// ============================================================================
// Permisos del Producto
// ============================================================================

export interface ProductPermissions {
  /** Roles que pueden acceder al producto */
  allowedRoles: string[];
  
  /** Permisos específicos del producto */
  customPermissions?: {
    [permissionId: string]: {
      name: string;
      description: string;
      defaultRoles: string[];
    };
  };
}

// ============================================================================
// Registry
// ============================================================================

export interface ProductRegistry {
  [productId: string]: ProductConfig;
}
