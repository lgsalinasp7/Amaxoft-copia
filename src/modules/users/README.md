# Módulo de Usuarios

Sistema de gestión de usuarios para Amaxoft.

## Estructura

```
users/
├── README.md               # Esta documentación
├── index.ts                # Barrel exports
├── types/
│   ├── index.ts
│   └── user.types.ts       # Tipos e interfaces
├── repository/
│   ├── index.ts
│   └── user.repository.ts  # Acceso a datos
└── services/
    ├── index.ts
    └── user.service.ts     # Lógica de negocio
```

## Uso

### Importaciones

```typescript
// Tipos
import type { CreateUserDTO, UserWithRelations } from "@/modules/users";

// Servicios
import { userService } from "@/modules/users";

// Repositorio (uso interno)
import { userRepository } from "@/modules/users";
```

### Crear Usuario

```typescript
const user = await userService.createUser({
  email: "usuario@email.com",
  name: "Juan Pérez",
  role: "USST",
  userType: "NATURAL",
  phone: "3001234567",
  address: "Calle 123",
  city: "Bogotá",
  department: "Cundinamarca",
  acceptedDataPolicy: true,
  acceptedTerms: true,
});
```

### Listar Usuarios

```typescript
const result = await userService.getUsers({
  role: "USST",
  isActive: true,
  search: "Juan",
  page: 1,
  limit: 10,
});
```

### Gestión de Membresías

```typescript
// Solicitar cambio de membresía
await userService.requestMembershipChange({
  userId: "user-id",
  newMembershipId: "membership-id",
  reason: "Upgrade a membresía premium",
  requestedBy: "admin-id",
});

// Aprobar cambio
await userService.approveMembershipChange(historyId, approvedBy);
```

## Roles de Usuario

| Rol  | Descripción           |
| ---- | --------------------- |
| USST | Usuario Estándar      |
| USPR | Usuario Premium       |
| USPL | Usuario Platinum      |
| ASIN | Asesor Interno        |
| ASEX | Asesor Externo        |
| ADM1 | Administrador Nivel 1 |
| ADM2 | Administrador Nivel 2 |
| CEO1 | CEO Nivel 1           |
| CEO2 | CEO Nivel 2           |
| CEO3 | CEO Nivel 3           |
| CEOM | CEO Master            |

## Tipos de Usuario

- **NATURAL**: Persona natural
- **JURIDICA**: Persona jurídica

## Formato de CustomId

Cada usuario tiene un identificador único con formato: `ROL-NNNNNN`

Ejemplo: `USST-000001`, `ADM1-000023`

## API Routes

Las rutas de API relacionadas están en `src/app/api/users/`:

- `GET /api/users` - Listar usuarios
- `POST /api/users` - Crear usuario
- `GET /api/users/[id]` - Obtener usuario
- `PATCH /api/users/[id]` - Actualizar usuario
- `DELETE /api/users/[id]` - Eliminar usuario
- `POST /api/users/complete-profile` - Completar perfil
- `GET /api/users/check-email` - Verificar email
