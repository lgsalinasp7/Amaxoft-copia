/**
 * @deprecated Este archivo se mantiene por compatibilidad.
 * Usar: import { membershipService } from "@/modules/memberships";
 *
 * Este archivo re-exporta desde el módulo de membresías.
 */

// Re-exportar todo desde el módulo de membresías
export { membershipService, MembershipService } from "@/modules/memberships";

// Re-exportar tipos para compatibilidad
export type {
  AcquireMembershipDTO as AcquireMembershipData,
  Membership,
  MembershipHistoryWithRelations as MembershipWithHistory,
} from "@/modules/memberships";
