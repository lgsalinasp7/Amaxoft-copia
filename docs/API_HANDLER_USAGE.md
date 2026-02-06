# Guía de Uso del API Handler

El `createApiHandler` es un wrapper unificado que simplifica la creación de rutas API con validación, autenticación, rate limiting, CSRF y logging automáticos.

## Ventajas

- ✅ Reduce código repetitivo en ~70%
- ✅ Validación automática de query params y body
- ✅ Manejo consistente de errores
- ✅ Logging estructurado automático
- ✅ Protección CSRF integrada
- ✅ Rate limiting configurable

## Ejemplo Básico

### Antes (código repetitivo)

```typescript
// src/app/api/quotations/route.ts
export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.GENERAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación
    const authResult = await withAuth(request, {
      requiredRoles: [
        "USST",
        "USPR",
        "USPL",
        "ASIN",
        "ASEX",
        "ADM1",
        "ADM2",
        "CEO1",
        "CEO2",
        "CEO3",
        "CEOM",
      ],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Validación de query
    const queryResult = await validateQuery(request, getQuotationsQuerySchema);
    if (!queryResult.success) {
      return queryResult.response!;
    }

    // Lógica de negocio
    const quotations = await quotationService.getQuotations(queryResult.data);

    return NextResponse.json({ success: true, data: quotations });
  } catch (error) {
    return handleApiError(error);
  }
}
```

### Después (con API Handler)

```typescript
// src/app/api/quotations/route.ts
import { createApiHandler } from "@/lib/api-handler";
import { ROLE_GROUPS } from "@/lib/constants/roles";
import { listQuerySchema } from "@/lib/validations/common-schemas";
import { RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { quotationService } from "@/modules/quotations";
import { z } from "zod";

const quotationsQuerySchema = listQuerySchema.extend({
  status: z.enum(["OPEN", "APPROVED", "REJECTED"]).optional(),
  advisorId: z.string().uuid().optional(),
});

export const GET = createApiHandler(
  {
    action: "list-quotations",
    auth: { required: true, roles: ROLE_GROUPS.AUTHENTICATED },
    rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
    querySchema: quotationsQuerySchema,
  },
  async ({ user, query, logger }) => {
    logger.info({ userId: user?.id }, "Fetching quotations");

    const quotations = await quotationService.getQuotations({
      ...query,
      userId: user?.role === "CLIENT" ? user.id : undefined,
    });

    return quotations;
  }
);
```

## Ejemplo con POST (Crear Recurso)

```typescript
// src/app/api/quotations/route.ts
import { createApiHandler } from "@/lib/api-handler";
import { ROLE_GROUPS } from "@/lib/constants/roles";
import { RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { z } from "zod";

const createQuotationSchema = z.object({
  clientEmail: z.string().email(),
  clientName: z.string().min(1),
  items: z.array(
    z.object({
      productId: z.string().uuid(),
      quantity: z.number().min(1),
    })
  ),
});

export const POST = createApiHandler(
  {
    action: "create-quotation",
    auth: { required: true, roles: ROLE_GROUPS.AUTHENTICATED },
    rateLimit: RateLimitMiddleware.CONFIGS.CREATE,
    bodySchema: createQuotationSchema,
    csrf: true, // Requiere CSRF token (por defecto true para POST)
  },
  async ({ user, body, logger }) => {
    logger.info({ userId: user?.id, clientEmail: body.clientEmail }, "Creating quotation");

    const quotation = await quotationService.createQuotation({
      ...body,
      userId: user?.id,
    });

    return quotation;
  }
);
```

## Ejemplo con PUT (Actualizar Recurso)

```typescript
// src/app/api/quotations/[id]/route.ts
import { createApiHandler } from "@/lib/api-handler";
import { ROLE_GROUPS } from "@/lib/constants/roles";
import { idParamSchema } from "@/lib/validations/common-schemas";
import { z } from "zod";

const updateQuotationSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]).optional(),
  notes: z.string().optional(),
});

export const PUT = createApiHandler(
  {
    action: "update-quotation",
    auth: { required: true, roles: ROLE_GROUPS.STAFF },
    bodySchema: updateQuotationSchema,
    querySchema: idParamSchema, // Para obtener el ID de la URL
  },
  async ({ user, query, body, logger }) => {
    logger.info({ userId: user?.id, quotationId: query.id }, "Updating quotation");

    const quotation = await quotationService.updateQuotation(query.id, body, user?.id!);

    return quotation;
  }
);
```

## Configuración de CSRF

Para endpoints que requieren CSRF (POST, PUT, DELETE, PATCH), el cliente debe:

1. Obtener el token CSRF en un GET inicial
2. Incluir el token en el header `x-csrf-token` en requests modificadores

```typescript
// En el cliente (ejemplo)
const response = await fetch("/api/csrf-token"); // Endpoint a crear
const { token } = await response.json();

await fetch("/api/quotations", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-csrf-token": token,
  },
  body: JSON.stringify(data),
});
```

## Migración Gradual

Puedes migrar rutas API gradualmente:

1. **Nuevas rutas:** Usar `createApiHandler` desde el inicio
2. **Rutas existentes:** Migrar una por una cuando las modifiques
3. **Rutas críticas:** Priorizar migración de rutas más usadas

## Beneficios Medibles

- **Reducción de código:** ~70% menos código por ruta API
- **Consistencia:** Mismo comportamiento en todas las rutas
- **Mantenibilidad:** Cambios centralizados en un solo lugar
- **Seguridad:** Protecciones aplicadas automáticamente
