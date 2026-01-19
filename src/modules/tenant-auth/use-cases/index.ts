/**
 * Use Cases del módulo Tenant Auth
 */

export {
  EnterTenantUseCase,
  enterTenantUseCase,
  type EnterTenantInput,
  type EnterTenantOutput,
} from "./enter-tenant.use-case";

export {
  AcceptInvitationUseCase,
  acceptInvitationUseCase,
  type AcceptInvitationInput,
  type AcceptInvitationOutput,
} from "./accept-invitation.use-case";

export {
  RevokeAccessUseCase,
  revokeAccessUseCase,
  type RevokeAccessInput,
  type RevokeAccessOutput,
} from "./revoke-access.use-case";

export {
  GrantAccessUseCase,
  grantAccessUseCase,
  type GrantAccessInput,
  type GrantAccessOutput,
} from "./grant-access.use-case";
