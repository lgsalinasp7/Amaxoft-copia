/**
 * Barrel export para infraestructura de base de datos
 */

// Cliente principal
export { prismaMain, default as prisma } from "./prisma-main";

// Cliente de tenant
export {
  getTenantPrisma,
  isTenantActive,
  getTenantInfo,
  invalidateTenantConnection,
  closeTenantConnection,
  closeAllConnections,
  TenantNotFoundError,
  TenantNotProvisionedError,
} from "./prisma-tenant";

// Cache de conexiones
export { getConnectionStats } from "./tenant-connection";

