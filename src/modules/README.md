# Módulos del Sistema

Este directorio contiene los módulos principales del sistema organizados siguiendo el patrón de arquitectura modular con Clean Architecture.

## Estructura de cada módulo

```
modulo/
├── README.md           # Documentación del módulo
├── index.ts            # Barrel export (exportaciones centralizadas)
├── types/              # Tipos e interfaces TypeScript
├── repository/         # Acceso a datos (Prisma)
├── services/           # Lógica de negocio
├── use-cases/          # Casos de uso (orquestación)
├── hooks/              # Custom hooks de React
└── components/         # Componentes UI del módulo
```

## Módulos Disponibles

### core/

Módulo base con repositorios y utilidades reutilizables.

- `BaseRepository`: Clase abstracta con operaciones CRUD genéricas
- Utilidades comunes para todos los módulos

### quotations/

Sistema de cotizaciones para clientes.

- Creación y gestión de cotizaciones
- Cálculo de precios con descuentos
- Flujo de autorización y pago
- Use cases para operaciones complejas

### payments/

Sistema de pagos integrado con MercadoPago.

- Procesamiento de pagos online
- Verificación de comprobantes manuales
- Webhooks de MercadoPago
- Use cases para procesamiento seguro

### users/

Gestión de usuarios del sistema.

- CRUD de usuarios con perfiles
- Generación de IDs alfanuméricos
- Gestión de membresías de usuarios
- Búsquedas y filtros avanzados

### memberships/

Sistema de membresías.

- Adquisición y cambio de membresías
- Historial de membresías
- Validación de upgrades
- Registro de auditoría

### auth/

Autenticación y autorización.

- Tipos centralizados para auth
- Re-exports de NextAuth
- Gestión de tokens y sesiones

### tenants/

Gestión de empresas/clientes multi-tenant.

- Creación y aprovisionamiento de tenants
- Gestión de branches de Neon
- Panel de administración de empresas

### ordenes-trabajo/

Sistema de órdenes de trabajo para tenants.

- CRUD de órdenes con consecutivo automático
- Gestión de actividades con dependencias
- Vistas Kanban y Tabla
- Control de recursos y progreso

### proyectos/

Gestión de proyectos para tenants.

- CRUD de proyectos
- Seguimiento de progreso
- Integración con órdenes de trabajo

## Principios de Diseño

1. **Separación de responsabilidades**: Cada capa tiene un propósito específico
2. **Barrel exports**: Importar desde `@/modules/[nombre]`
3. **Tipos estrictos**: TypeScript en todo el módulo
4. **Documentación**: README.md en cada módulo
5. **Use Cases**: Lógica compleja encapsulada en casos de uso
6. **Dependency Injection**: Servicios inyectables para testing

## Capas de Arquitectura

### Types (Dominio)

Define las entidades, DTOs e interfaces del dominio.

### Repository (Infraestructura)

Abstrae el acceso a datos con Prisma.

### Services (Aplicación)

Contiene la lógica de negocio principal.

### Use Cases (Aplicación)

Orquesta operaciones complejas entre múltiples servicios.

## Importación

```typescript
// Importar servicio y tipos
import { quotationService, type CreateQuotationDTO } from "@/modules/quotations";

// Importar use case
import { createQuotationUseCase } from "@/modules/quotations";

// Importar repositorio (uso interno)
import { quotationRepository } from "@/modules/quotations";
```

## Convenciones

- **Archivos**: kebab-case (`quotation.service.ts`)
- **Clases**: PascalCase (`QuotationService`)
- **Instancias**: camelCase (`quotationService`)
- **Tipos**: PascalCase con sufijo (`CreateQuotationDTO`)
- **Tests**: Colocados en `__tests__/` dentro de cada capa
