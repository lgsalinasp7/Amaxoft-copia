# Módulo de Pagos

Sistema de gestión de pagos para Amaxoft con integración MercadoPago.

## Estructura

```
payments/
├── README.md               # Esta documentación
├── index.ts                # Barrel exports
├── types/
│   ├── index.ts
│   └── payment.types.ts    # Tipos e interfaces
├── repository/
│   ├── index.ts
│   └── payment.repository.ts  # Acceso a datos
└── services/
    ├── index.ts
    └── payment.service.ts     # Lógica de negocio
```

## Uso

### Importaciones

```typescript
// Tipos
import type { CreatePaymentDTO, PaymentWithRelations } from "@/modules/payments";

// Servicios
import { paymentService } from "@/modules/payments";

// Repositorio (uso interno)
import { paymentRepository } from "@/modules/payments";
```

### Crear Pago

```typescript
const payment = await paymentService.createPayment({
  orderId: "order-id",
  amount: 100000,
  currency: "COP",
  provider: "MERCADO_PAGO",
  payerEmail: "cliente@email.com",
});
```

### Procesar Pago

```typescript
const result = await paymentService.processPayment({
  paymentId: "payment-id",
  paymentMethodId: "credit_card",
  payerData: {
    email: "cliente@email.com",
    identification: {
      type: "CC",
      number: "1234567890",
    },
  },
});
```

### Verificar Comprobante

```typescript
await paymentService.verifyPaymentProof(
  proofId,
  verifiedBy,
  true, // isVerified
  null // rejectionReason
);
```

## Estados de Pago

| Estado    | Descripción                     |
| --------- | ------------------------------- |
| PENDING   | Pago pendiente de procesamiento |
| COMPLETED | Pago completado exitosamente    |
| FAILED    | Pago fallido o cancelado        |
| REFUNDED  | Pago reembolsado                |

## Proveedores de Pago

- **MERCADO_PAGO**: Integración con MercadoPago (tarjetas, PSE, etc.)
- **BANK_TRANSFER**: Transferencia bancaria manual
- **CASH**: Pago en efectivo

## API Routes

Las rutas de API relacionadas están en `src/app/api/payments/`:

- `GET /api/payments` - Listar pagos
- `POST /api/payments` - Crear intención de pago
- `GET /api/payments/[id]` - Obtener pago
- `POST /api/payments/[id]/process` - Procesar pago
- `GET /api/payments/methods` - Métodos de pago disponibles
- `GET /api/payments/bank-accounts` - Cuentas bancarias

## Feature Flags

- `USE_REAL_MERCADOPAGO`: Activa integración real con MercadoPago SDK
  - `true`: Usa SDK real (producción)
  - `false`: Usa mock para desarrollo
