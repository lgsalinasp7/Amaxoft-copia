# 🧪 Casos de Prueba - Módulo de Proyectos Dual

## Prerrequisitos

1. Tener un tenant activo con base de datos configurada
2. Usuario autenticado con acceso al tenant
3. Servidor de desarrollo corriendo: `npm run dev`

---

## 🟢 MODO SENCILLO - Casos de Prueba

### CP-S01: Crear Proyecto en Modo Sencillo

**Objetivo:** Verificar que se puede crear un proyecto en modo sencillo

**Pasos:**

1. Navegar a `/tenant/{slug}/proyectos`
2. Click en "Nuevo Proyecto"
3. En el wizard, seleccionar "Modo Sencillo" (tarjeta verde)
4. Completar formulario:
   - Nombre: "Proyecto de Prueba Sencillo"
   - Descripción: "Descripción del proyecto"
   - Fecha inicio: Hoy
   - Fecha fin estimada: +30 días
   - Prioridad: Media
5. Click en "Crear Proyecto"

**Resultado esperado:**

- ✅ Proyecto creado exitosamente
- ✅ Redirige al dashboard del proyecto
- ✅ Badge muestra "Sencillo" (verde)
- ✅ Tabs visibles: Vista General, Tareas, Equipo, Lecciones

---

### CP-S02: Agregar Tareas Simples

**Objetivo:** Verificar gestión de tareas en modo sencillo

**Pasos:**

1. En el dashboard del proyecto, ir a tab "Tareas"
2. Click en "Agregar Tarea"
3. Completar:
   - Título: "Tarea de prueba 1"
   - Descripción: "Hacer X, Y, Z"
   - Responsable: Seleccionar usuario
   - Fecha límite: +7 días
4. Guardar

**Resultado esperado:**

- ✅ Tarea aparece en la lista
- ✅ TareaSimpleCard muestra título, responsable, fecha
- ✅ Progreso del proyecto se actualiza (0% → incrementa)

---

### CP-S03: Completar Tarea y Ver Progreso

**Objetivo:** Verificar actualización de progreso visual

**Pasos:**

1. En lista de tareas, marcar tarea como "Completada"
2. Observar el componente ProgresoVisual

**Resultado esperado:**

- ✅ Tarea cambia de estado visualmente
- ✅ Barra de progreso se actualiza
- ✅ Contador "X/Y completadas" se actualiza
- ✅ Mensaje motivacional aparece si corresponde

---

### CP-S04: Ver Dashboard Modo Sencillo

**Objetivo:** Verificar dashboard simplificado

**Pasos:**

1. Navegar al dashboard del proyecto
2. Revisar componentes visibles

**Resultado esperado:**

- ✅ KPIs visibles: Progreso %, Tareas, Horas, Días restantes
- ✅ ProgresoVisual con visualización amigable
- ✅ Lista de "Próximas Tareas"
- ✅ NO aparecen: Sprints, Backlog, EVM (son de Scrum)

---

## 🟣 MODO SCRUM - Casos de Prueba

### CP-SC01: Crear Proyecto en Modo Scrum

**Objetivo:** Verificar que se puede crear un proyecto Scrum

**Pasos:**

1. Navegar a `/tenant/{slug}/proyectos`
2. Click en "Nuevo Proyecto"
3. En el wizard, seleccionar "Modo Scrum" (tarjeta morada)
4. Completar formulario:
   - Nombre: "Proyecto Scrum de Prueba"
   - Descripción: "Proyecto con metodología Scrum"
   - Fecha inicio: Hoy
   - Fecha fin estimada: +90 días
   - Prioridad: Alta
   - Objetivo del Proyecto: "Desarrollar MVP"
   - Visión del Producto: "App móvil para gestión"
5. Click en "Crear Proyecto"

**Resultado esperado:**

- ✅ Proyecto creado exitosamente
- ✅ Badge muestra "Scrum" (morado)
- ✅ Tabs visibles: Vista General, Sprints, Backlog, Valor Ganado, Equipo, Lecciones
- ✅ Equipo de Desarrollo creado automáticamente

---

### CP-SC02: Gestionar Product Backlog

**Objetivo:** Verificar gestión del Product Backlog

**Pasos:**

1. Ir a tab "Backlog"
2. Click en "Agregar Item"
3. Completar:
   - Título: "Historia de Usuario 1"
   - Tipo: USER_STORY
   - Prioridad: MUST_HAVE
   - Story Points: 5
   - Criterios de aceptación: "Dado... Cuando... Entonces..."
4. Agregar 3-5 items más con diferentes prioridades

**Resultado esperado:**

- ✅ Items aparecen en ProductBacklogList
- ✅ Ordenados por prioridad (MUST_HAVE primero)
- ✅ Story Points visibles
- ✅ Filtros funcionan (por estado, prioridad)

---

### CP-SC03: Crear y Planificar Sprint

**Objetivo:** Verificar creación de sprints

**Pasos:**

1. Ir a tab "Sprints"
2. Click en "Nuevo Sprint"
3. Completar:
   - Nombre: "Sprint 1"
   - Objetivo: "Completar autenticación"
   - Fecha inicio: Hoy
   - Fecha fin: +14 días
4. Desde el backlog, mover items al sprint

**Resultado esperado:**

- ✅ Sprint creado con estado PLANIFICADO
- ✅ SprintBoard muestra columnas: Por Hacer, En Progreso, Hecho
- ✅ Items del backlog asignados al sprint
- ✅ Burndown chart vacío (sin progreso aún)

---

### CP-SC04: Ejecutar Sprint (Daily)

**Objetivo:** Verificar ejecución de sprint

**Pasos:**

1. Iniciar el sprint (cambiar estado a ACTIVO)
2. Mover tareas en SprintBoard:
   - Arrastrar item de "Por Hacer" a "En Progreso"
   - Arrastrar item de "En Progreso" a "Hecho"

**Resultado esperado:**

- ✅ Items se mueven entre columnas
- ✅ Contadores por columna se actualizan
- ✅ Progreso del sprint aumenta
- ✅ Burndown chart refleja cambios

---

### CP-SC05: Ver Métricas EVM

**Objetivo:** Verificar cálculos de Valor Ganado

**Pasos:**

1. Ir a tab "Valor Ganado"
2. Observar métricas

**Resultado esperado:**

- ✅ EVMChart muestra gráfico con EV, PV, AC
- ✅ Indicadores SPI y CPI visibles
- ✅ Interpretación en texto (ej: "Proyecto adelantado")
- ✅ Proyección de costo final

---

### CP-SC06: Registrar Bloqueo

**Objetivo:** Verificar gestión de impedimentos

**Pasos:**

1. En SprintBoard, click en item
2. Reportar bloqueo:
   - Descripción: "Esperando API externa"
   - Categoría: TECNICO
   - Impacto: ALTO

**Resultado esperado:**

- ✅ Bloqueo registrado
- ✅ Item marcado visualmente como bloqueado
- ✅ Lista de bloqueos activos visible

---

## 🔄 FUNCIONALIDADES COMPARTIDAS

### CP-C01: Lecciones Aprendidas

**Objetivo:** Verificar registro de lecciones (ambos modos)

**Pasos:**

1. Ir a tab "Lecciones"
2. Click en "Nueva Lección"
3. Completar:
   - Título: "Mejorar estimaciones"
   - Tipo: MEJORA
   - Área: PLANIFICACION
   - Descripción: "Las estimaciones iniciales fueron optimistas"
   - Recomendación: "Agregar buffer del 20%"
4. Guardar

**Resultado esperado:**

- ✅ Lección registrada
- ✅ Aparece en lista con categorización
- ✅ Disponible para búsqueda

---

### CP-C02: Listar Proyectos

**Objetivo:** Verificar listado de proyectos

**Pasos:**

1. Navegar a `/tenant/{slug}/proyectos`
2. Observar lista de proyectos

**Resultado esperado:**

- ✅ ProyectoList muestra todos los proyectos
- ✅ ProyectoCard muestra: nombre, modo (badge), progreso, estado
- ✅ Filtros funcionan: por estado, por modo
- ✅ Vista grid/lista disponible

---

### CP-C03: Dashboard Unificado

**Objetivo:** Verificar adaptación del dashboard según modo

**Pasos:**

1. Abrir proyecto modo Sencillo → Ver dashboard
2. Abrir proyecto modo Scrum → Ver dashboard

**Resultado esperado:**

- ✅ Modo Sencillo: Vista simplificada, sin Sprints/Backlog/EVM
- ✅ Modo Scrum: Vista completa con todas las funcionalidades
- ✅ KPIs comunes visibles en ambos

---

## 🌐 PRUEBAS DE API

### API-01: Listar Proyectos

```bash
curl -X GET "http://localhost:3000/api/tenant/{slug}/proyectos" \
  -H "Authorization: Bearer {token}"
```

**Respuesta esperada:**

```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "codigo": "PRY-001",
      "nombre": "Proyecto de Prueba",
      "metodoGestion": "SENCILLO",
      "estado": "EN_PROGRESO",
      "porcentajeAvance": 25
    }
  ]
}
```

---

### API-02: Crear Proyecto

```bash
curl -X POST "http://localhost:3000/api/tenant/{slug}/proyectos" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{
    "nombre": "Nuevo Proyecto API",
    "metodoGestion": "SCRUM",
    "fechaInicio": "2025-01-15",
    "prioridad": "ALTA"
  }'
```

---

### API-03: Obtener Dashboard

```bash
curl -X GET "http://localhost:3000/api/tenant/{slug}/proyectos/{id}/dashboard" \
  -H "Authorization: Bearer {token}"
```

**Respuesta esperada (Scrum):**

```json
{
  "success": true,
  "data": {
    "proyecto": { ... },
    "estadisticas": {
      "tareasCompletadas": 5,
      "tareasTotal": 20,
      "horasRegistradas": 40,
      "diasRestantes": 15
    },
    "sprintActual": { ... },
    "burndown": [ ... ],
    "alertas": [ ... ]
  }
}
```

---

## ⚠️ CASOS DE ERROR

### ERR-01: Crear Proyecto sin Nombre

**Pasos:** Intentar crear proyecto con nombre vacío
**Resultado esperado:** Error de validación, mensaje "Nombre es requerido"

### ERR-02: Acceso sin Autenticación

**Pasos:** Llamar API sin token
**Resultado esperado:** 401 Unauthorized

### ERR-03: Proyecto No Existe

**Pasos:** Navegar a `/tenant/{slug}/proyectos/id-inexistente`
**Resultado esperado:** 404 o redirección a lista

---

## 📱 PRUEBAS DE UI RESPONSIVA

1. **Desktop (1920x1080):** Dashboard completo, ProyectoList en grid 3 columnas
2. **Tablet (768px):** Grid 2 columnas, sidebar colapsable
3. **Mobile (375px):** Grid 1 columna, navegación hamburguesa

---

## ✅ Checklist de Verificación

### Modo Sencillo

- [ ] Crear proyecto
- [ ] Agregar tareas
- [ ] Asignar responsables
- [ ] Marcar tareas completas
- [ ] Ver progreso visual
- [ ] Registrar lecciones aprendidas

### Modo Scrum

- [ ] Crear proyecto con visión/objetivo
- [ ] Gestionar Product Backlog
- [ ] Crear Sprint
- [ ] Mover items en SprintBoard
- [ ] Ver métricas EVM
- [ ] Registrar bloqueos
- [ ] Cerrar sprint

### General

- [ ] Navegación entre proyectos
- [ ] Filtros y búsqueda
- [ ] Responsive design
- [ ] APIs funcionan correctamente
