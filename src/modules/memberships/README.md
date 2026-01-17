# Módulo de Membresías

Sistema de gestión de membresías para Amaxoft.

## Estructura

```
memberships/
├── README.md                   # Esta documentación
├── index.ts                    # Barrel exports
├── types/
│   ├── index.ts
│   └── membership.types.ts     # Tipos e interfaces
├── repository/
│   ├── index.ts
│   └── membership.repository.ts # Acceso a datos
└── services/
    ├── index.ts
    └── membership.service.ts   # Lógica de negocio
```

## Uso

### Importaciones

```typescript
// Tipos
import type { Membership, AcquireMembershipDTO } from "@/modules/memberships";

// Servicios
import { membershipService } from "@/modules/memberships";
```

### Obtener Membresías

```typescript
// Obtener membresías activas
const memberships = await membershipService.getMemberships();

// Incluir inactivas
const allMemberships = await membershipService.getMemberships(true);

// Obtener una membresía específica
const membership = await membershipService.getMembershipById("membership-id");
```

### Adquirir Membresía

```typescript
const result = await membershipService.acquireMembership({
  userId: "user-id",
  membershipId: "membership-id",
  changeReason: "Primera adquisición",
});

if (result.success) {
  console.log("Membresía adquirida:", result.membershipHistory);
} else {
  console.error("Error:", result.error);
}
```

### Cambio de Membresía con Autorización

```typescript
// Para upgrades (categoría superior), se requiere autorización
const result = await membershipService.acquireMembership({
  userId: "user-id",
  membershipId: "premium-membership-id",
  authorizedBy: "admin-id",
  changeReason: "Upgrade solicitado por cliente",
});
```

### Consultar Historial

```typescript
// Historial completo
const history = await membershipService.getUserMembershipHistory(userId);

// Membresía activa
const active = await membershipService.getUserActiveMembership(userId);

// Verificar si tiene membresía activa
const hasActive = await membershipService.hasActiveMembership(userId);
```

## Estados de Membresía

| Estado         | Descripción                    |
| -------------- | ------------------------------ |
| ACTIVE         | Membresía activa               |
| EXPIRED        | Membresía expirada             |
| CANCELLED      | Membresía cancelada            |
| PENDING_CHANGE | Cambio pendiente de aprobación |

## Reglas de Negocio

1. **Primera Adquisición**: No requiere autorización
2. **Cambio a Superior**: Requiere autorización de ADM1+ o CEO
3. **Cambio a Inferior**: No requiere autorización
4. **Historial**: Se mantiene registro de todos los cambios

## API Routes

Las rutas de API relacionadas están en `src/app/api/memberships/`:

- `GET /api/memberships` - Listar membresías
- `GET /api/memberships/[id]` - Obtener membresía
- `POST /api/memberships/acquire` - Adquirir membresía
