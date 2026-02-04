# Separación de Productos ADM: Gerencial vs Proyectos

## Resumen Ejecutivo

El cliente requiere dividir el producto actual `gestion-adm` en **dos productos independientes**:

1. **ADM Gerencial** (`adm-gerencial`): Para proyectos tradicionales SIN metodologías ágiles
2. **ADM Proyectos** (`adm-proyectos`): Para proyectos CON metodologías ágiles (Scrum)

## Análisis de la Situación Actual

### Estado Actual

- Existe un producto `gestion-adm` con sistema **dual**
- Al crear un proyecto, se pregunta si quiere modo "SENCILLO" o "SCRUM"
- El modelo `Proyecto` tiene campo `metodoGestion` que permite ambos modos
- Los servicios tienen lógica condicional para manejar ambos casos

### Problema Identificado

- El sistema dual genera confusión
- Los usuarios deben elegir entre dos modos en cada proyecto
- No hay separación clara entre productos
- El código tiene complejidad innecesaria con condicionales

## Solución Propuesta

### 1. ADM Gerencial (`adm-gerencial`)

**Propósito**: Gestión tradicional de proyectos sin metodologías ágiles

**Características**:

- ✅ Órdenes de Trabajo
- ✅ Actividades (tareas)
- ✅ Proyectos simples (basados en OrdenTrabajo)
- ✅ Recursos materiales
- ✅ Registro de horas
- ✅ Plantillas
- ✅ Actas de cierre
- ✅ Documentos del proyecto
- ✅ Lecciones aprendidas

**NO incluye**:

- ❌ Sprints
- ❌ Product Backlog
- ❌ Sprint Backlog
- ❌ Equipos Scrum
- ❌ Eventos Scrum
- ❌ Bloqueos/Impedimentos
- ❌ Valor Ganado (EVM)
- ❌ Roles Scrum
- ❌ Story Points

**Modelos del Schema**:

```
- Configuracion
- UsuarioTenant (sin campos Scrum)
- OrdenTrabajo
- Actividad (sin campos Scrum)
- RecursoMaterial
- AsignacionRecurso
- RegistroHoras
- Plantilla
- ActaCierre
- Proyecto (simplificado, solo relación con OrdenTrabajo)
- OrdenTrabajoProyecto
- LeccionAprendida
- DocumentoProyecto
```

### 2. ADM Proyectos (`adm-proyectos`)

**Propósito**: Gestión de proyectos con metodologías ágiles (Scrum)

**Características**:

- ✅ Proyectos con Scrum completo
- ✅ Equipos de proyecto
- ✅ Sprints
- ✅ Product Backlog
- ✅ Sprint Backlog
- ✅ Eventos Scrum
- ✅ Bloqueos/Impedimentos
- ✅ Valor Ganado (EVM)
- ✅ Roles Scrum
- ✅ Story Points
- ✅ Documentos del proyecto
- ✅ Lecciones aprendidas

**NO incluye**:

- ❌ Órdenes de Trabajo (no aplica en Scrum)
- ❌ Actividades tradicionales (se usan Product Backlog Items)
- ❌ Plantillas de órdenes

**Modelos del Schema**:

```
- Configuracion
- UsuarioTenant (con campos Scrum)
- Proyecto (con campos Scrum: objetivoProyecto, visionProducto)
- EquipoProyecto
- MiembroEquipo
- Sprint
- ProductBacklogItem
- SprintBacklogItem
- EventoScrum
- Bloqueo
- ValorGanado
- LeccionAprendida
- DocumentoProyecto
```

## Cambios Técnicos Requeridos

### 1. Schemas Prisma

#### `prisma/tenant-schemas/adm-gerencial.prisma`

- Copiar modelos base de `gestion-adm.prisma`
- Eliminar todos los modelos Scrum
- Eliminar campos Scrum de `UsuarioTenant` y `Actividad`
- Simplificar modelo `Proyecto` (sin `metodoGestion`, sin relaciones Scrum)
- Eliminar enum `MetodoGestionProyecto`
- Eliminar enums relacionados con Scrum

#### `prisma/tenant-schemas/adm-proyectos.prisma`

- Copiar modelos Scrum de `gestion-adm.prisma`
- Eliminar modelos de `OrdenTrabajo` y `Actividad`
- Mantener solo modelos relacionados con Scrum
- Eliminar enum `MetodoGestionProyecto` (siempre será Scrum)
- Mantener todos los enums Scrum

### 2. Registry de Productos

#### `src/registry/products/adm-gerencial.ts`

```typescript
export const admGerencialConfig: ProductConfig = {
  id: "adm-gerencial",
  name: "ADM Gerencial",
  description: "Gestión tradicional de proyectos sin metodologías ágiles",
  schemaPath: "prisma/tenant-schemas/adm-gerencial.prisma",
  // ... configuración de menús sin opciones Scrum
};
```

#### `src/registry/products/adm-proyectos.ts`

```typescript
export const admProyectosConfig: ProductConfig = {
  id: "adm-proyectos",
  name: "ADM Proyectos",
  description: "Gestión de proyectos con metodologías ágiles (Scrum)",
  schemaPath: "prisma/tenant-schemas/adm-proyectos.prisma",
  // ... configuración de menús con opciones Scrum
};
```

### 3. Servicios

#### Eliminar lógica dual

- `ProyectoService`: Eliminar detección de modo, siempre usar el servicio apropiado
- `ProyectoSencilloService`: Mover a módulo específico de `adm-gerencial`
- `ProyectoScrumService`: Mover a módulo específico de `adm-proyectos`

#### Crear servicios específicos

- `src/modules/adm-gerencial/services/proyecto.service.ts` (sin lógica Scrum)
- `src/modules/adm-proyectos/services/proyecto.service.ts` (solo Scrum)

### 4. Tipos

#### Eliminar `MetodoGestionProyecto`

- Ya no es necesario porque cada producto tiene su propio tipo
- Actualizar todos los tipos que referencian este enum

### 5. APIs

#### Actualizar rutas

- `/api/tenant/[slug]/proyectos` debe detectar el `appType` del tenant
- Si `appType === "adm-gerencial"`: usar servicio sencillo
- Si `appType === "adm-proyectos"`: usar servicio Scrum

### 6. Frontend

#### Actualizar componentes

- `ProyectoFormModal`: Eliminar selector de método de gestión
- Detectar `appType` del tenant para mostrar campos apropiados
- Crear componentes específicos para cada producto

## Migración de Datos

### Para Tenants Existentes

**Opción 1: Migración Manual**

- Identificar tenants con `appType: "gestion-adm"`
- Determinar qué tipo de proyectos tienen (SENCILLO vs SCRUM)
- Migrar a `adm-gerencial` o `adm-proyectos` según corresponda

**Opción 2: Mantener Compatibilidad**

- Mantener `gestion-adm` como producto legacy
- Nuevos tenants usarán `adm-gerencial` o `adm-proyectos`
- Migrar gradualmente

## Plan de Implementación

### Fase 1: Crear Schemas Separados

1. ✅ Crear `adm-gerencial.prisma`
2. ✅ Crear `adm-proyectos.prisma`
3. ✅ Validar schemas con Prisma

### Fase 2: Crear Configuraciones de Productos

1. ✅ Crear `adm-gerencial.ts` en registry
2. ✅ Crear `adm-proyectos.ts` en registry
3. ✅ Actualizar `index.ts` del registry

### Fase 3: Actualizar Servicios

1. ✅ Separar servicios por producto
2. ✅ Eliminar lógica dual
3. ✅ Actualizar repositorios

### Fase 4: Actualizar APIs y Frontend

1. ✅ Actualizar rutas API
2. ✅ Actualizar componentes frontend
3. ✅ Actualizar tipos TypeScript

### Fase 5: Testing y Validación

1. ✅ Probar creación de proyectos en cada producto
2. ✅ Validar que no se muestren opciones incorrectas
3. ✅ Verificar migraciones de datos

## Consideraciones Importantes

### Compatibilidad hacia atrás

- Los tenants existentes con `gestion-adm` seguirán funcionando
- Se puede mantener `gestion-adm` como producto legacy
- Nuevos tenants usarán los productos separados

### Productos en Base de Datos

- Crear dos nuevos productos en `Product` table:
  - `ADM-GERENCIAL`: SKU para ADM Gerencial
  - `ADM-PROYECTOS`: SKU para ADM Proyectos
- Actualizar `appType` mapping en servicios de pago

### Documentación

- Actualizar documentación de productos
- Crear guías específicas para cada producto
- Documentar proceso de migración

## Beneficios de la Separación

1. **Claridad**: Cada producto tiene un propósito claro
2. **Simplicidad**: Sin lógica condicional compleja
3. **Mantenibilidad**: Código más fácil de mantener
4. **Escalabilidad**: Fácil agregar features específicas a cada producto
5. **UX Mejorada**: Los usuarios no necesitan elegir entre modos

## Riesgos y Mitigaciones

### Riesgo 1: Migración de datos compleja

**Mitigación**: Mantener `gestion-adm` como legacy y migrar gradualmente

### Riesgo 2: Duplicación de código

**Mitigación**: Crear módulos compartidos para funcionalidades comunes

### Riesgo 3: Confusión de usuarios

**Mitigación**: Documentación clara y nombres descriptivos de productos
