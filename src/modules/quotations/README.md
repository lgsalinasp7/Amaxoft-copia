# Módulo de Cotizaciones

Sistema de gestión de cotizaciones para Amaxoft.

## Estructura

```
quotations/
├── README.md               # Esta documentación
├── index.ts                # Barrel exports
├── types/
│   ├── index.ts
│   └── quotation.types.ts  # Tipos e interfaces
├── repository/
│   ├── index.ts
│   └── quotation.repository.ts  # Acceso a datos
├── services/
│   ├── index.ts
│   ├── quotation.service.ts     # Lógica de negocio principal
│   └── pricing.service.ts       # Cálculo de precios
└── use-cases/                   # (Opcional) Casos de uso específicos
```

## Uso

### Importaciones

```typescript
// Tipos
import type { CreateQuotationDTO, QuotationWithRelations } from "@/modules/quotations";

// Servicios
import { quotationService, pricingService } from "@/modules/quotations";

// Repositorio (uso interno)
import { quotationRepository } from "@/modules/quotations";
```

### Crear Cotización

```typescript
const quotation = await quotationService.createQuotation({
  userId: "user-id",
  membershipId: "membership-id",
  contractPlanId: "plan-id",
  products: [{ productId: "prod-1", quantity: 2, unitPrice: 100 }],
  services: [{ serviceId: "svc-1", quantity: 1, unitPrice: 50 }],
  clientName: "Juan Pérez",
  clientEmail: "juan@empresa.com",
  clientPhone: "+57 300 123 4567",
  clientCompany: "Empresa S.A.S",
});
```

### Listar Cotizaciones

```typescript
const result = await quotationService.getQuotations({
  status: "OPEN",
  search: "COT-000001",
  page: 1,
  limit: 10,
});
```

### Calcular Precios

```typescript
const pricing = await pricingService.calculatePricing(
  products,
  membershipId,
  contractPlanId,
  discountCodeId,
  services
);
```

## Estados de Cotización

| Estado                | Descripción                                 |
| --------------------- | ------------------------------------------- |
| OPEN                  | Cotización abierta, disponible para asignar |
| ASSIGNED              | Asignada a un asesor                        |
| PENDING_AUTHORIZATION | Esperando autorización                      |
| AUTHORIZED            | Autorizada, lista para pago                 |
| PAID                  | Pagada completamente                        |
| DISMISSED             | Rechazada                                   |
| EXPIRED               | Vencida                                     |
| CLOSED                | Cerrada manualmente                         |

## Flujo de Precios

1. **Sin Membresía**: Productos + Servicios + IVA (19%)
2. **Con Membresía**:
   - Descuento de membresía sobre precio de membresía
   - Descuento del plan de contrato sobre productos/servicios
   - Código promocional (si aplica)
   - IVA (19%) sobre total con descuentos

## API Routes

Las rutas de API relacionadas están en `src/app/api/quotations/`:

- `GET /api/quotations` - Listar cotizaciones
- `POST /api/quotations` - Crear cotización
- `GET /api/quotations/[id]` - Obtener cotización
- `PATCH /api/quotations/[id]` - Actualizar cotización
- `DELETE /api/quotations/[id]` - Eliminar cotización
- `POST /api/quotations/[id]/authorize` - Autorizar
- `GET /api/quotations/[id]/history` - Historial de estados
