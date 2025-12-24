# Módulos del Sistema

Este directorio contiene los módulos principales del sistema organizados siguiendo el patrón de arquitectura modular.

## Estructura de cada módulo

```
modulo/
├── README.md           # Documentación del módulo
├── index.ts            # Barrel export (exportaciones centralizadas)
├── types/              # Tipos e interfaces TypeScript
├── repository/         # Acceso a datos (Prisma)
├── services/           # Lógica de negocio
├── hooks/              # Custom hooks de React
└── components/         # Componentes UI del módulo
```

## Módulos Disponibles

### tenants/

Gestión de empresas/clientes que usan el sistema multi-tenant.

- Creación y aprovisionamiento de tenants
- Gestión de branches de Neon
- Panel de administración de empresas

### ordenes-trabajo/

Sistema de órdenes de trabajo para tenants.

- CRUD de órdenes con consecutivo automático
- Gestión de actividades con dependencias
- Vistas Kanban y Tabla
- Control de recursos y progreso

## Principios de Diseño

1. **Separación de responsabilidades**: Cada capa tiene un propósito específico
2. **Barrel exports**: Importar desde `@/modules/[nombre]`
3. **Tipos estrictos**: TypeScript en todo el módulo
4. **Documentación**: README.md en cada módulo
