/**
 * Módulo de Tenants (Empresas)
 *
 * Gestión de empresas/clientes que utilizan el sistema ADM.
 * Cada tenant tiene su propia base de datos (branch de Neon).
 */

// Tipos
export * from "./types";

// Repository
export { TenantRepository, tenantRepository } from "./repository";

// Services
export {
  TenantService,
  getTenantService,
  NeonBranchService,
  getNeonBranchService,
} from "./services";

// Hooks
export { useTenants } from "./hooks";

// Components
export {
  TenantList,
  TenantCard,
  TenantDetail,
  ProvisionButton,
} from "./components";

