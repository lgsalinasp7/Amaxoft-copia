# Módulo: Órdenes de Trabajo

## Descripción

Sistema de gestión de órdenes de trabajo para empresas.
Permite convertir cualquier actividad empresarial en un proyecto
con tareas, recursos y seguimiento de progreso.

## Características

- **Consecutivo automático**: OT-000001, OT-000002, etc.
- **Actividades con dependencias**: Secuenciales o paralelas
- **Recursos humanos y materiales**: Asignación y costos
- **Progreso configurable**: Por actividades, horas o entregables
- **Alertas automáticas**: Retrasos y riesgos
- **Plantillas reutilizables**: Guardar y aplicar templates
- **Acta de cierre**: Generación de PDF al finalizar

## Estructura

```
ordenes-trabajo/
├── types/
│   ├── orden.types.ts       # Tipos de orden de trabajo
│   ├── actividad.types.ts   # Tipos de actividades
│   └── recurso.types.ts     # Tipos de recursos
├── repository/
│   ├── orden.repository.ts
│   └── actividad.repository.ts
├── services/
│   ├── orden.service.ts     # CRUD de órdenes
│   ├── progreso.service.ts  # Cálculo de progreso
│   ├── alertas.service.ts   # Sistema de alertas
│   └── consecutivo.service.ts # Generación de números
├── hooks/
│   ├── useOrdenes.ts
│   ├── useActividades.ts
│   └── useKanban.ts
└── components/
    ├── OrdenList.tsx        # Lista de órdenes
    ├── OrdenCard.tsx        # Tarjeta de orden
    ├── OrdenDetail.tsx      # Detalle completo
    ├── OrdenForm.tsx        # Formulario crear/editar
    ├── ActividadList.tsx    # Lista de actividades
    ├── KanbanBoard.tsx      # Vista Kanban
    ├── TablaActividades.tsx # Vista tabla
    └── ProgresoChart.tsx    # Gráfico de progreso
```

## Estados de Orden de Trabajo

| Estado      | Descripción             |
| ----------- | ----------------------- |
| PENDIENTE   | Creada, sin iniciar     |
| EN_PROGRESO | En ejecución            |
| PAUSADA     | Temporalmente detenida  |
| COMPLETADA  | Finalizada exitosamente |
| CANCELADA   | Cancelada               |

## Estados de Actividad

| Estado      | Descripción           |
| ----------- | --------------------- |
| PENDIENTE   | Sin iniciar           |
| EN_PROGRESO | En ejecución          |
| COMPLETADA  | Terminada             |
| BLOQUEADA   | Esperando dependencia |

## Dependencias entre Actividades

```typescript
enum TipoDependencia {
  NINGUNA, // Sin dependencia
  FIN_A_INICIO, // No puede iniciar hasta que la anterior termine
  PARALELA, // Puede ejecutarse en paralelo
}
```

## Uso

```typescript
import {
  OrdenService,
  useOrdenes,
  KanbanBoard
} from '@/modules/ordenes-trabajo';

// En componente
const { ordenes, crear, actualizar } = useOrdenes();

// En API route
const ordenService = new OrdenService(tenantPrisma);
await ordenService.crear({ nombre: 'Evento', ... });
```

## Métodos de Cálculo de Progreso

1. **POR_ACTIVIDADES**: % basado en actividades completadas
2. **POR_HORAS**: % basado en horas trabajadas vs estimadas
3. **POR_ENTREGABLES**: % basado en entregables aprobados
4. **MANUAL**: % ingresado manualmente
