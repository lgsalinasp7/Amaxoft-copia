# Módulo de Autenticación

Sistema de autenticación y autorización para Amaxoft.

## Estructura

```
auth/
├── README.md               # Esta documentación
├── index.ts                # Barrel exports
└── types/
    ├── index.ts
    └── auth.types.ts       # Tipos e interfaces
```

## Nota sobre la Implementación

La implementación de autenticación se mantiene en `src/lib/auth*.ts` por compatibilidad con NextAuth.js y su integración con Next.js. Este módulo proporciona:

1. **Tipos centralizados** para autenticación
2. **Re-exports** de la funcionalidad existente
3. **Punto de entrada unificado** para importaciones

## Uso

### Importaciones

```typescript
// Tipos
import type { TokenPayload, LoginCredentials, AuthResult } from "@/modules/auth";

// Funciones de auth
import { auth, signIn, signOut } from "@/modules/auth";

// Cookies
import { setAuthTokens, clearAuthCookies } from "@/modules/auth";

// JWT
import { jwtHelpers } from "@/modules/auth";
```

## Archivos Relacionados

La implementación principal está en:

- `src/lib/auth.ts` - Configuración de NextAuth
- `src/lib/auth-cookies.ts` - Manejo de cookies
- `src/lib/auth-google.ts` - Proveedor Google
- `src/lib/jwt-utils.ts` - Utilidades JWT

## Roles de Usuario

| Rol  | Nivel | Descripción           |
| ---- | ----- | --------------------- |
| USST | 1     | Usuario Estándar      |
| USPR | 2     | Usuario Premium       |
| USPL | 3     | Usuario Platinum      |
| ASIN | 4     | Asesor Interno        |
| ASEX | 4     | Asesor Externo        |
| ADM1 | 5     | Administrador Nivel 1 |
| ADM2 | 6     | Administrador Nivel 2 |
| CEO1 | 7     | CEO Nivel 1           |
| CEO2 | 8     | CEO Nivel 2           |
| CEO3 | 9     | CEO Nivel 3           |
| CEOM | 10    | CEO Master            |

## API Routes

Las rutas de API relacionadas están en `src/app/api/auth/`:

- `POST /api/auth/signin` - Iniciar sesión
- `POST /api/auth/signout` - Cerrar sesión
- `GET /api/auth/session` - Obtener sesión actual
- `GET /api/auth/callback/google` - Callback OAuth Google
