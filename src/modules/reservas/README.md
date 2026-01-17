# Módulo de Reservas ADM

Sistema integral de gestión de reservas de mesas y eventos para restaurantes.

## SKU y Configuración

- **SKU**: ADM-02
- **appType**: `adm-reservas`
- **createsTenant**: `true`
- **Schema**: `prisma/tenant-schemas/adm-reservas.prisma`

## Características Principales

### Gestión de Reservas

- Reservas de mesas
- Reservas de eventos especiales
- Estados: Cotizado, Confirmado, Anticipo Pagado, Cierre por Terminación, Cierre por Cancelación
- Asignación de agente comercial y personal operativo

### Carga Histórica

- Registro manual de reservas pasadas
- Importación masiva desde Excel
- Validación y reporte de errores

### Calculadora de Platos

- Diseño dinámico de platos para eventos
- Componentes: Entrada, Plato Fuerte, Ensalada, Bebida, Postre
- Cálculo de costos en tiempo real
- Aplicación de margen (porcentaje o valor fijo)
- Guardado en Menú de Eventos

### Dashboard Analítico

- KPIs generales
- Análisis por tipo de reserva
- Análisis por motivo (cumpleaños, aniversarios, etc.)
- Agrupación: semanal, mensual, anual

### Gestión de Staff

- Maestro de personal de atención
- Estadísticas por miembro del equipo
- Asignación de responsables por reserva

### Novedades y Seguimiento

- Registro de comentarios y avances
- Control de compromisos
- Trazabilidad completa

### Evidencias

- Adjuntar imágenes
- Comentarios de cliente, administrador y gestor comercial

## Estructura del Módulo

```
src/modules/reservas/
├── types/
│   ├── reserva.types.ts      # Tipos de reservas, novedades, evidencias
│   ├── staff.types.ts        # Tipos de staff y estadísticas
│   ├── calculadora.types.ts  # Tipos de calculadora y menú
│   ├── analitica.types.ts    # Tipos de KPIs y reportes
│   └── index.ts
├── repository/
│   ├── reserva.repository.ts # Acceso a datos de reservas
│   └── index.ts
├── services/
│   ├── reserva.service.ts    # Lógica de reservas
│   ├── calculadora.service.ts # Lógica de calculadora
│   └── index.ts
├── index.ts                  # Barrel exports
└── README.md
```

## Uso

```typescript
import {
  ReservaService,
  CalculadoraService,
  type CreateReservaDTO,
  type CalcularPlatoDTO,
} from "@/modules/reservas";

// Crear servicio con cliente Prisma del tenant
const reservaService = new ReservaService(
  new ReservaRepository(tenantPrisma),
  new NovedadRepository(tenantPrisma),
  new EvidenciaRepository(tenantPrisma)
);

// Crear una reserva
const reserva = await reservaService.crearReserva({
  tipoReserva: "EVENTO",
  nombreResponsable: "Juan Pérez",
  telefonoResponsable: "3001234567",
  fecha: new Date("2024-02-15"),
  horaInicio: "19:30",
  numeroPersonas: 25,
  motivoId: "motivo-cumpleanos",
});

// Usar calculadora de platos
const calculadoraService = new CalculadoraService(tenantPrisma);
const calculo = calculadoraService.calcularPlato({
  nombrePlato: "Menú Cumpleaños Premium",
  componentes: [
    { tipoComponente: "ENTRADA", nombreProducto: "Carpaccio", costoUnitario: 15000, cantidad: 1 },
    {
      tipoComponente: "PLATO_FUERTE",
      nombreProducto: "Lomo en salsa",
      costoUnitario: 35000,
      cantidad: 1,
    },
    { tipoComponente: "BEBIDA", nombreProducto: "Limonada", costoUnitario: 5000, cantidad: 1 },
    {
      tipoComponente: "POSTRE",
      nombreProducto: "Torta chocolate",
      costoUnitario: 12000,
      cantidad: 1,
    },
  ],
  tipoMargen: "PORCENTAJE",
  valorMargen: 30, // 30% de margen
});

console.log(calculo.costoTotalPlato); // 67000
console.log(calculo.precioVentaSugerido); // 87100
```

## Estados de Reserva

| Estado             | Descripción                               | Siguiente Estado                                        |
| ------------------ | ----------------------------------------- | ------------------------------------------------------- |
| COTIZADO           | Reserva creada, pendiente de confirmación | CONFIRMADO, CIERRE_CANCELACION                          |
| CONFIRMADO         | Cliente confirmó asistencia               | ANTICIPO_PAGADO, CIERRE_TERMINACION, CIERRE_CANCELACION |
| ANTICIPO_PAGADO    | Se recibió anticipo del cliente           | CIERRE_TERMINACION, CIERRE_CANCELACION                  |
| CIERRE_TERMINACION | Reserva completada exitosamente           | - (estado final)                                        |
| CIERRE_CANCELACION | Reserva cancelada (requiere motivo)       | - (estado final)                                        |

## Flujo de Compra

1. Usuario compra producto ADM-02 en la landing
2. Se valida el pago (`/api/payments/validate`)
3. Se crea un Tenant con `appType: "adm-reservas"`
4. Se aprovisiona el branch de Neon con el schema `adm-reservas.prisma`
5. Usuario accede a `empresa.amaxoft.com` con el dashboard de reservas

## Archivos Relacionados

- Registry: `src/registry/products/adm-reservas.ts`
- Schema: `prisma/tenant-schemas/adm-reservas.prisma`
- Sidebar: `src/app/tenant/[slug]/components/TenantSidebar.tsx`
- Seed: `prisma/seed-adm-reservas.ts`
