# Aislamiento de Datos por Tenant (Kaled\* Models)

## Estado actual en Amaxoft (2026-03)

Este repositorio usa un enfoque mixto:

- Aislamiento fisico por `connectionUrl` (BD por tenant).
- Enforcement de acceso tenant en middleware y rutas API tenant.
- Endurecimiento para aislamiento logico (`tenantId` + `productId`) en progreso y activable por flag.

### Crear producto ADM / tenant: no crea deploy ni rama en Vercel

Al crear un producto ADM (p. ej. validar pago en `/api/payments/validate`) o un tenant desde el panel:

- **No** se crea ninguna rama de Git ni despliegue en Vercel. Todo se crea **dentro del mismo proyecto Amaxoft** (mismo código, mismo deploy).
- La palabra **"branch"** en el código (`branchName`, `branchId`) se refiere **solo a ramas de base de datos en Neon** (una BD por tenant al aprovisionar), no a ramas de Vercel ni de Git.
- En `vercel.json` solo está habilitado el deploy para la rama `main`; el resto de ramas no están habilitadas en ese archivo (los previews dependen de la configuración del proyecto en el dashboard de Vercel).

### Guardrails implementados para rollout seguro

- `TENANT_API_ENFORCEMENT_MODE=observe|enforce` para validar sesion tenant en `/api/tenant/*`.
- `TENANT_ACCESS_ENFORCEMENT_MODE=observe|enforce` para validar acceso del usuario al tenant.
- `TENANT_LOGICAL_ISOLATION_ENABLED=true|false` para activar filtros/escrituras con `tenantId/productId`.

### Helpers actuales

- `src/lib/api-context.ts` -> `resolveTenantApiContext()`
- `src/lib/tenant-access.ts` -> `withTenantAccess()`, `buildTenantScopedWhere()`, `applyTenantScope()`

### Notas

- En modo `observe` se registran advertencias sin bloquear flujo (para no romper integraciones).
- En modo `enforce` se bloquea acceso cruzado tenant desde middleware/rutas API.

## Regla de Oro

> Todo dato de los modelos Kaled\* DEBE tener `tenantId`. Las queries SIEMPRE filtran por `tenantId`.

## Modelos Aislados

| Modelo                 | tenantId  | Unique Constraint             |
| ---------------------- | --------- | ----------------------------- |
| KaledLead              | `String?` | `@@unique([email, tenantId])` |
| KaledCampaign          | `String?` | `@@unique([name, tenantId])`  |
| KaledEmailTemplate     | `String?` | `@@unique([name, tenantId])`  |
| KaledEmailSequence     | `String?` | `@@unique([name, tenantId])`  |
| KaledEmailLog          | `String?` | Solo `@@index([tenantId])`    |
| KaledLeadInteraction   | `String?` | Solo `@@index([tenantId])`    |
| KaledEmailSequenceStep | `String?` | Solo `@@index([tenantId])`    |

**Nota:** `tenantId` es nullable (`String?`) para proteger la captura de leads publicos. Si la resolucion del tenant falla, el lead se guarda con `tenantId=null`. En PostgreSQL, `NULL != NULL` en unique constraints, asi que no hay conflictos.

## Flujo de Resolucion de Tenant

```
Subdomain (edutec.kaledsoft.tech)
    |
    v
Middleware extrae slug del subdomain
    |
    v
Header x-tenant-slug se agrega al request
    |
    v
API Route usa withPlatformAdmin o withTenantAuth
    |
    v
resolveKaledTenantId(queryTenantId?) resuelve el tenant
    |
    v
Servicio filtra por tenantId en todas las queries
```

## Helpers

### `resolveKaledTenantId(queryTenantId?: string | null): Promise<string>`

Ubicacion: `src/lib/kaled-tenant.ts`

- Si se pasa `queryTenantId`, valida que el tenant existe y esta activo
- Si no, busca el tenant con slug `'kaledsoft'` (con cache en memoria)
- Lanza error si no encuentra el tenant

### `assertTenantContext(tenantId): asserts tenantId is string`

Ubicacion: `src/lib/tenant-guard.ts`

- Type guard que lanza error si tenantId es null/undefined
- Usar en servicios donde tenantId es obligatorio

## Patron de Uso en Rutas Admin

```typescript
import { resolveKaledTenantId } from "@/lib/kaled-tenant";

export const GET = withPlatformAdmin(["SUPER_ADMIN"], async (request) => {
  const tenantId = await resolveKaledTenantId(request.nextUrl.searchParams.get("tenantId"));
  const data = await SomeService.getAll(tenantId);
  return NextResponse.json({ success: true, data });
});
```

## Patron Seguro para Rutas Publicas (Leads)

```typescript
// CRITICO: No perder leads si falla la resolucion del tenant
let tenantId: string | undefined;
try {
  tenantId = await resolveKaledTenantId();
} catch (e) {
  console.error("Error resolviendo tenant, capturando sin tenantId:", e);
}
const result = await KaledLeadService.captureLead(data, tenantId);
```

## Composite Unique Lookups

Los modelos con `@@unique([field, tenantId])` requieren un cambio en los queries:

```typescript
// ANTES (ya no compila)
prisma.kaledLead.findUnique({ where: { email } });

// DESPUES
prisma.kaledLead.findUnique({
  where: { email_tenantId: { email, tenantId } },
});
```

## Guards de Seguridad

| Wrapper                              | Uso                                        |
| ------------------------------------ | ------------------------------------------ |
| `withPlatformAdmin(['SUPER_ADMIN'])` | Rutas admin de CRM/plataforma              |
| `withTenantAuth`                     | Rutas de tenant (estudiantes, pagos, etc.) |
| `withTenantAuthAndCSRF`              | Rutas de tenant con proteccion CSRF        |

**PROHIBIDO:** Usar `withAuth` (sin rol) en rutas admin que acceden a datos sensibles.

## Archivos Clave

- `prisma/schema.prisma` - Definicion de modelos con tenantId
- `src/lib/kaled-tenant.ts` - Helper resolveKaledTenantId()
- `src/lib/tenant-guard.ts` - Helper assertTenantContext()
- `prisma/migrate-kaled-tenantid.ts` - Script de migracion de datos existentes
- `src/modules/kaled-crm/types/index.ts` - Interfaces con tenantId

## Convenciones de UI - Lista de Tenants (Admin)

Ubicacion: `src/modules/tenants/components/TenantsListView.tsx`

### Logos por Tenant

Mapeo por `slug` del tenant. Para agregar un nuevo tenant con logo custom:

1. Colocar el archivo en `public/` (ej: `logo-{slug}.png`)
2. Agregar entrada en `getTenantLogo()` dentro de TenantsListView:

| Slug         | Logo                              | Notas                          |
| ------------ | --------------------------------- | ------------------------------ |
| kaledacademy | `/logo%20kalebAcademy.png`        | Kaleb Academy                  |
| kaledsoft    | `/kaledsoft-logo-transparent.png` | KaledSoft (plataforma)         |
| edutec       | `/logo-edutec2.png`               | Fondo blanco (`whiteBg: true`) |
| _otros_      | Emoji fallback                    | Por defecto                    |

### Orden de Listado

KaledSoft siempre aparece primero en la lista de tenants, independientemente del filtro (busqueda, estado, etc.). Implementado en el `.sort()` previo al `.map()` de las tarjetas.
