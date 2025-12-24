# Módulo: Tenants (Empresas)

## Descripción

Este módulo gestiona las empresas/clientes que utilizan el sistema ADM.
Cada tenant tiene su propia base de datos (branch de Neon) con datos aislados.

## Flujo de Creación de Tenant

```
1. Cliente compra producto ADM
           ↓
2. Se crea registro Tenant (status: PENDING)
           ↓
3. Asesor revisa y hace clic en "Aprovisionar"
           ↓
4. NeonBranchService crea branch en Neon
           ↓
5. Se ejecutan migraciones en el branch
           ↓
6. Se crea usuario admin del tenant
           ↓
7. Se envía email con credenciales
           ↓
8. Tenant status: ACTIVE
```

## Estructura

```
tenants/
├── types/
│   └── tenant.types.ts      # Tipos e interfaces
├── repository/
│   └── tenant.repository.ts # Acceso a BD principal
├── services/
│   ├── tenant.service.ts    # Lógica de negocio
│   └── neon-branch.service.ts # API de Neon
├── hooks/
│   └── useTenants.ts        # Hook para componentes
└── components/
    ├── TenantList.tsx       # Lista de empresas
    ├── TenantCard.tsx       # Tarjeta de empresa
    ├── TenantDetail.tsx     # Detalle con tabs
    └── ProvisionButton.tsx  # Botón aprovisionar
```

## Estados del Tenant

| Estado    | Descripción                         |
| --------- | ----------------------------------- |
| PENDING   | Creado, esperando aprovisionamiento |
| ACTIVE    | Branch creado, funcionando          |
| SUSPENDED | Suspendido por falta de pago        |
| CANCELLED | Cancelado, branch eliminado         |

## Uso

```typescript
import { TenantService, useTenants, TenantList } from "@/modules/tenants";

// En componente
const { tenants, isLoading, provision } = useTenants();

// En API route
const tenantService = new TenantService();
await tenantService.provision(tenantId);
```

## Variables de Entorno Requeridas

```env
NEON_API_KEY=your_api_key
NEON_PROJECT_ID=your_project_id
```
