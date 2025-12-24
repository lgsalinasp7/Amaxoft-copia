# Código Compartido

Este directorio contiene código compartido entre módulos,
incluyendo tipos base, utilidades y componentes comunes.

## Estructura

```
shared/
├── types/
│   └── base.types.ts        # Tipos base compartidos
├── utils/
│   └── tenant-context.ts    # Utilidades de contexto tenant
└── components/
    └── TenantProvider.tsx   # Provider de contexto tenant
```

## types/

### base.types.ts

Tipos e interfaces base usados en múltiples módulos:

- `BaseEntity`: ID, timestamps
- `PaginatedResponse`: Respuestas paginadas
- `ApiResponse`: Respuestas de API estándar

## utils/

### tenant-context.ts

Utilidades para manejar el contexto del tenant:

- Extraer slug del subdominio
- Validar tenant activo
- Cache de información del tenant

## components/

### TenantProvider.tsx

React Context Provider que provee información del tenant
a todos los componentes hijos. Se usa en el layout de tenant.

## Uso

```typescript
// Tipos
import { BaseEntity, ApiResponse } from "@/shared/types";

// Utilidades
import { extractTenantSlug } from "@/shared/utils/tenant-context";

// Componentes
import { TenantProvider, useTenant } from "@/shared/components/TenantProvider";
```
