# Módulo Tenant Auth

Sistema de autenticación y autorización centralizado para tenants multi-tenant.

## Descripción

Este módulo gestiona:

- **Control de acceso** de usuarios a tenants (TenantUserAccess)
- **Sesiones específicas** de tenant
- **Sistema de invitaciones** para agregar usuarios
- **Sincronización lazy** de usuarios a BDs de tenant
- **Validación y cache** de accesos

## Arquitectura

```
src/modules/tenant-auth/
├── index.ts                    # Barrel exports
├── README.md                   # Esta documentación
├── types/
│   ├── index.ts
│   ├── tenant-access.types.ts  # Tipos de acceso
│   ├── invitation.types.ts     # Tipos de invitaciones
│   └── session.types.ts        # Tipos de sesión
├── repository/
│   ├── index.ts
│   ├── tenant-access.repository.ts
│   └── invitation.repository.ts
├── services/
│   ├── index.ts
│   ├── tenant-session.service.ts    # Sesiones de tenant
│   ├── access-validation.service.ts # Validación con cache
│   ├── invitation.service.ts        # Sistema de invitaciones
│   └── user-sync.service.ts         # Sincronización lazy
└── use-cases/
    ├── index.ts
    ├── enter-tenant.use-case.ts     # Entrar a un tenant
    ├── accept-invitation.use-case.ts # Aceptar invitación
    ├── revoke-access.use-case.ts    # Revocar acceso
    └── grant-access.use-case.ts     # Otorgar acceso directo
```

## Uso Básico

### Entrar a un Tenant

```typescript
import { enterTenantUseCase } from "@/modules/tenant-auth";

const result = await enterTenantUseCase.execute({
  userId: "user-123",
  tenantSlug: "mi-empresa",
  userAgent: "Mozilla/5.0...",
  ipAddress: "192.168.1.1",
});

if (result.success) {
  // Guardar accessToken y refreshToken
  localStorage.setItem("tenant_session", result.accessToken);
  // Redirigir
  router.push(result.redirectTo);
}
```

### Crear Invitación

```typescript
import { invitationService } from "@/modules/tenant-auth";

const result = await invitationService.createInvitation({
  tenantId: "tenant-123",
  email: "nuevo@email.com",
  rolTenant: "COLABORADOR",
  invitedById: "admin-123",
});

if (result.success) {
  // Se envió email de invitación
}
```

### Validar Acceso

```typescript
import { accessValidationService } from "@/modules/tenant-auth";

const result = await accessValidationService.validateAccess(userId, tenantId);

if (result.hasAccess) {
  // Usuario tiene acceso
  console.log("Rol:", result.access.rolTenant);
} else {
  // No tiene acceso
  console.log("Razón:", result.reason);
}
```

### Revocar Acceso

```typescript
import { revokeAccessUseCase } from "@/modules/tenant-auth";

const result = await revokeAccessUseCase.execute({
  revokedBy: "admin-123",
  targetUserId: "user-456",
  tenantId: "tenant-123",
  tenantSlug: "mi-empresa",
  reason: "Terminación de contrato",
});
```

## API Routes

| Método | Ruta                                    | Descripción                |
| ------ | --------------------------------------- | -------------------------- |
| POST   | `/api/tenant-auth/enter`                | Crear sesión de tenant     |
| GET    | `/api/tenant-auth/my-tenants`           | Listar tenants del usuario |
| POST   | `/api/tenant-auth/refresh`              | Rotar refresh token        |
| GET    | `/api/tenant-auth/invitations`          | Invitaciones pendientes    |
| POST   | `/api/tenant-auth/invitations`          | Crear invitación           |
| POST   | `/api/tenant-auth/invitations/accept`   | Aceptar invitación         |
| GET    | `/api/tenant-auth/invitations/validate` | Validar token              |
| GET    | `/api/tenant-auth/access`               | Listar usuarios del tenant |
| POST   | `/api/tenant-auth/access`               | Otorgar acceso directo     |
| DELETE | `/api/tenant-auth/access`               | Revocar acceso             |

## Modelos de Base de Datos

### TenantUserAccess

Tabla puente que controla el acceso de usuarios a tenants.

```prisma
model TenantUserAccess {
  id                  String    @id @default(cuid())
  userId              String
  tenantId            String
  rolTenant           String    @default("COLABORADOR")
  mustChangePassword  Boolean   @default(true)
  passwordChangedAt   DateTime?
  isActive            Boolean   @default(true)
  lastAccessAt        DateTime?
  invitedBy           String?
  invitedAt           DateTime  @default(now())
  acceptedAt          DateTime?

  @@unique([userId, tenantId])
}
```

### TenantInvitation

Invitaciones para agregar usuarios a tenants.

```prisma
model TenantInvitation {
  id            String           @id @default(cuid())
  tenantId      String
  email         String
  rolTenant     String           @default("COLABORADOR")
  token         String           @unique
  status        InvitationStatus @default(PENDING)
  expiresAt     DateTime
  invitedById   String
  acceptedById  String?
  acceptedAt    DateTime?
}
```

### RefreshToken

Tokens de refresco para sesiones de tenant.

```prisma
model RefreshToken {
  id          String    @id @default(cuid())
  token       String    @unique
  userId      String
  tenantId    String?
  userAgent   String?
  ipAddress   String?
  expiresAt   DateTime
  revokedAt   DateTime?
}
```

## Flujo de Autenticación

```
1. Usuario hace login global (NextAuth/custom)
   ↓
2. Usuario selecciona tenant (/select-tenant)
   ↓
3. Se valida acceso (TenantUserAccess)
   ↓
4. Se crea sesión de tenant (JWT + RefreshToken)
   ↓
5. Se sincroniza UsuarioTenant (lazy creation)
   ↓
6. Usuario accede al dashboard del tenant
```

## Roles Disponibles

| Rol         | Nivel | Descripción                 |
| ----------- | ----- | --------------------------- |
| PROPIETARIO | 6     | Dueño del tenant            |
| CEO1        | 5     | Máximo nivel administrativo |
| ADM2        | 4     | Administrador senior        |
| ADM1        | 3     | Administrador               |
| SUPERVISOR  | 2     | Supervisor de equipos       |
| COLABORADOR | 1     | Usuario básico              |

## Cache de Validación

El servicio `accessValidationService` implementa un cache LRU para optimizar validaciones:

- **TTL**: 5 minutos
- **Tamaño máximo**: 10,000 entradas
- **Invalidación automática** al revocar/otorgar acceso

```typescript
// Forzar bypass del cache
const result = await accessValidationService.validateAccess(userId, tenantId, {
  bypassCache: true,
});

// Invalidar cache manualmente
accessValidationService.invalidateCache(userId, tenantId);
```

## Componentes UI

```typescript
// Notificación de invitaciones pendientes
import { PendingInvitationsNotice } from "@/components/tenant-auth";

// Lista de usuarios del tenant
import { TenantUsersList } from "@/components/tenant-auth";

// Modal para invitar usuarios
import { InviteUserModal } from "@/components/tenant-auth";
```

## Integración con Middleware

El middleware valida sesiones de tenant para rutas `/tenant/[slug]/*`:

```typescript
// Headers disponibles después de validación
x-tenant-id: string
x-tenant-slug: string
x-tenant-role: string
x-tenant-app-type: string
x-is-impersonation: "true" | undefined
x-impersonator-id: string | undefined
```
