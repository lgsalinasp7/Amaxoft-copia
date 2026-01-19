/**
 * Módulo Tenant Auth
 *
 * Sistema de autenticación y autorización centralizado para tenants.
 *
 * Este módulo gestiona:
 * - Control de acceso de usuarios a tenants (TenantUserAccess)
 * - Sesiones específicas de tenant
 * - Sistema de invitaciones
 * - Sincronización lazy de usuarios a BDs de tenant
 * - Validación y cache de accesos
 *
 * @example
 * ```typescript
 * import {
 *   enterTenantUseCase,
 *   invitationService,
 *   accessValidationService,
 * } from "@/modules/tenant-auth";
 *
 * // Entrar a un tenant
 * const result = await enterTenantUseCase.execute({
 *   userId: "user-123",
 *   tenantSlug: "mi-empresa",
 * });
 *
 * // Crear invitación
 * await invitationService.createInvitation({
 *   tenantId: "tenant-123",
 *   email: "nuevo@email.com",
 *   rolTenant: "COLABORADOR",
 *   invitedById: "admin-123",
 * });
 * ```
 */

// Types
export * from "./types";

// Repository
export {
  TenantAccessRepository,
  tenantAccessRepository,
  InvitationRepository,
  invitationRepository,
} from "./repository";

// Services
export {
  TenantSessionService,
  tenantSessionService,
  AccessValidationService,
  accessValidationService,
  InvitationService,
  invitationService,
  UserSyncService,
  userSyncService,
} from "./services";

// Use Cases
export {
  EnterTenantUseCase,
  enterTenantUseCase,
  AcceptInvitationUseCase,
  acceptInvitationUseCase,
  RevokeAccessUseCase,
  revokeAccessUseCase,
  GrantAccessUseCase,
  grantAccessUseCase,
} from "./use-cases";

// Re-export types from use-cases for convenience
export type {
  EnterTenantInput,
  EnterTenantOutput,
} from "./use-cases/enter-tenant.use-case";

export type {
  AcceptInvitationInput,
  AcceptInvitationOutput,
} from "./use-cases/accept-invitation.use-case";

export type {
  RevokeAccessInput,
  RevokeAccessOutput,
} from "./use-cases/revoke-access.use-case";

export type {
  GrantAccessInput,
  GrantAccessOutput,
} from "./use-cases/grant-access.use-case";
