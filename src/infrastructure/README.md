# Infraestructura

Este directorio contiene los servicios de infraestructura del sistema,
incluyendo conexiones a bases de datos, APIs externas y servicios de soporte.

## Estructura

```
infrastructure/
├── database/
│   ├── prisma-main.ts       # Cliente Prisma para BD principal
│   ├── prisma-tenant.ts     # Cliente Prisma para tenants
│   └── tenant-connection.ts # Cache de conexiones
├── neon/
│   └── neon-api.ts          # Wrapper de API de Neon
├── email/
│   └── index.ts             # Cola y servicio de emails
└── logging/
    └── index.ts             # Sistema de logging
```

## database/

### prisma-main.ts

Cliente Prisma singleton para la base de datos principal (branch main).
Contiene: Users, Quotations, Products, Tenants, Orders, etc.

### prisma-tenant.ts

Fábrica de clientes Prisma para bases de datos de tenants.
Cada tenant tiene su propio branch con su propia conexión.

### tenant-connection.ts

Cache de conexiones a tenants para evitar crear nuevas conexiones
en cada request. Implementa LRU cache con límite de conexiones.

## neon/

### neon-api.ts

Wrapper para la API de Neon Database.
Funcionalidades:

- Crear branches
- Eliminar branches
- Obtener connection strings
- Monitorear uso

## Uso

```typescript
// BD Principal
import { prismaMain } from "@/infrastructure/database/prisma-main";
const users = await prismaMain.user.findMany();

// BD de Tenant
import { getTenantPrisma } from "@/infrastructure/database/prisma-tenant";
const tenantPrisma = await getTenantPrisma("brasaybarril");
const ordenes = await tenantPrisma.ordenTrabajo.findMany();

// API de Neon
import { NeonAPI } from "@/infrastructure/neon/neon-api";
const neon = new NeonAPI();
await neon.createBranch("tenant_abc");
```
