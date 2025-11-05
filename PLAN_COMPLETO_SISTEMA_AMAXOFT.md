# 📋 PLAN COMPLETO DEL SISTEMA AMAXOFT

## Análisis Profundo de Roles, Vistas y Flujos de Negocio

**Versión:** 2.0 - Actualizado con Sistema de Asignación de Asesores  
**Fecha:** 21 de Octubre de 2025  
**Estado:** ✅ Validado con Cliente - Listo para Implementación

---

## 📌 **RESUMEN EJECUTIVO**

### **✅ Confirmaciones del Cliente:**

1. **Asignación de Asesores:** Sistema híbrido (self-service + manual)
2. **Tiempo de Aprobación:** Máximo 24 horas desde asignación
3. **PIN de Autorización:** 3 intentos máximo, expiración en 15 minutos
4. **Mercado Pago:** Solo pagos únicos (NO suscripciones recurrentes)

### **🎯 Características Clave:**

- ✅ Landing page con avatar autenticado
- ✅ Registro completo en nueva página (NO modal)
- ✅ Sistema de "Tomar Cotización" para asesores
- ✅ Timer de 24h con estados visuales (Verde/Amarillo/Rojo)
- ✅ Cotizaciones expiradas requieren intervención admin
- ✅ PIN con expiración y límite de intentos
- ✅ Checkout con Mercado Pago desde landing page

---

## 🎯 **VISIÓN GENERAL DEL SISTEMA**

Amaxoft es un **sistema de comercio electrónico especializado** para la venta de software empresarial con modelo de suscripción por membresías, que incluye:

- 🛒 Gestión de cotizaciones pre-pago
- 👨‍💼 Sistema de asignación de asesores (híbrido)
- ⏰ Control de tiempo de aprobación (24 horas)
- 🔐 Validación con PIN (3 intentos, 15 min)
- 💳 Integración con Mercado Pago (pagos únicos)
- 📁 Gestión de proyectos post-venta
- 🔒 Sistema de roles y permisos granulares

---

## 🏗️ **ARQUITECTURA DEL SISTEMA**

### **Componentes Principales:**

```
LANDING PAGE (Pública)
├── Catálogo de Productos/Membresías
├── Sistema de Cotización
├── Registro de Usuario (completo)
├── Avatar de Usuario Autenticado
└── Menú "Pago en Línea" (solo usuarios autenticados)

DASHBOARD (Protegido)
├── Vista según Rol
├── Gestión de Cotizaciones
├── Gestión de Pagos
├── Gestión de Proyectos
└── Administración del Sistema
```

---

## 🔄 **FLUJO COMPLETO DEL NEGOCIO**

### **📍 FASE 1: DESCUBRIMIENTO Y COTIZACIÓN (Landing Page)**

#### **Paso 1: Usuario Nuevo en Landing Page**

```
Usuario → Landing Page
├── Explora catálogo de productos
├── Revisa sección de Membresías
├── Selecciona: Membresía + Plan + Productos
└── Hace clic en "Cotizar"
```

#### **Paso 2: Registro Completo (Nueva Página)**

- **Formulario:** COMPLETO (no modal rápido)
- **Datos Persona Natural:**
  - Nombre completo
  - Tipo de documento
  - Número de documento
  - Email
  - Teléfono
  - Contraseña
  - Dirección
- **Datos Persona Jurídica:**
  - Razón social (companyName)
  - NIT
  - Representante legal
  - Email corporativo
  - Teléfono
  - Contraseña
  - Dirección fiscal
  - Documentos legales (RUT, Cámara de Comercio)

#### **Paso 3: Generación Automática de Cotización**

- Sistema genera cotización automáticamente
- **Estado inicial:** `ABIERTA`
- Se asigna ID único (consecutivo)
- Se envía copia al área Comercial
- **Usuario NO puede modificar**

#### **Paso 4: Usuario Regresa a Landing Page**

- **Avatar aparece en header** con iniciales del nombre
- **Estado:** Autenticado pero NO aprobado
- **Acceso limitado:**
  - ✅ Ver landing page
  - ✅ Ver "Pago en Línea" (menú nuevo)
  - ✅ Ver sus cotizaciones
  - ❌ NO acceso al dashboard

---

### **📍 FASE 2: REVISIÓN Y APROBACIÓN (Asesor/Admin)**

#### **Paso 5: Asignación de Asesor**

**🔹 Método A: Asesor Toma la Cotización (Self-Service)**

```
Asesor ingresa a "Cotizaciones Disponibles"
├── Ve listado de clientes sin asesor asignado
├── Cada cliente muestra:
│   ├── Nombre/Razón Social
│   ├── Membresía seleccionada
│   ├── Valor de cotización
│   ├── Fecha de registro
│   ├── Tiempo restante (24h countdown)
│   └── [Tomar Cotización]
├── Asesor hace clic en [Tomar Cotización]
├── Sistema asigna asesor al cliente
└── Notifica al asesor y al cliente
```

**🔹 Método B: Admin Asigna Manualmente**

```
Admin ingresa a "Gestión de Clientes"
├── Ve cliente sin asesor asignado
├── Hace clic en [Asignar Asesor]
├── Modal con lista de asesores disponibles:
│   ├── Nombre del asesor
│   ├── Clientes asignados (carga actual)
│   ├── Región/Especialidad
│   └── Disponibilidad
├── Admin selecciona asesor
├── Sistema asigna y notifica ambas partes
└── Asesor recibe notificación
```

**⏰ Regla de Tiempo:**

- Cotización permanece **SIN ASIGNAR** hasta que un asesor la tome o admin la asigne
- Una vez asignada, el asesor tiene **24 HORAS** para aprobarla
- Si pasan 24h sin aprobación → Estado: `EXPIRADA`
- Cotización expirada requiere **intervención del administrador**

#### **Paso 6: Notificación y Revisión**

- Asesor recibe notificación por email/in-app
- Asesor revisa cotización en su panel
- Puede contactar al cliente (email/teléfono/WhatsApp)
- Temporizador de 24h inicia al momento de la asignación

#### **Paso 7: Acciones del Asesor (dentro de 24h)**

- **Opción A:** Aprobar cotización → Estado: `POR_AUTORIZAR`
- **Opción B:** Modificar cotización → Sistema crea nueva versión
- **Opción C:** Rechazar/Eliminar → Estado: `DESESTIMADA` (con motivo)
- **Opción D:** No hace nada → Estado: `EXPIRADA` (después de 24h)

#### **Paso 8: Asesor Aprueba Usuario Y Cotización**

- **Aprueba acceso al dashboard**
- **Aprueba la cotización**
- Usuario recibe notificación por email
- **Estado usuario:** `APROBADO`
- **Estado cotización:** `POR_AUTORIZAR`
- **Timer de 24h se detiene**

---

### **📍 FASE 3: AUTORIZACIÓN DEL CLIENTE**

#### **Paso 8: Cliente Autoriza Cotización**

- Cliente ingresa a "Pago en Línea" desde landing page
- Ve resumen de su cotización
- Hace clic en "Autorizar"

#### **Paso 9: Validación con PIN**

**🔐 Generación y Envío del PIN:**

```
Sistema genera PIN único de 6 dígitos
├── Se almacena en BD con:
│   ├── PIN hasheado
│   ├── Fecha/hora de creación
│   ├── Fecha/hora de expiración (15 min) ⏰
│   ├── Intentos restantes (3)
│   └── ID de cotización asociada
├── Se envía al cliente por:
│   ├── Email (principal)
│   └── WhatsApp (opcional, futuro)
└── Mensaje incluye:
    ├── PIN de 6 dígitos
    ├── Tiempo de expiración (15 minutos)
    ├── Intentos disponibles (3)
    └── Link para ingresar PIN
```

**🔢 Validación del PIN:**

```
Cliente ingresa PIN
├── Sistema valida:
│   ├── ✅ PIN correcto → Autoriza cotización
│   ├── ❌ PIN incorrecto:
│   │   ├── Intento 1: "PIN incorrecto, te quedan 2 intentos"
│   │   ├── Intento 2: "PIN incorrecto, te queda 1 intento"
│   │   └── Intento 3: "PIN incorrecto, bloqueado temporalmente"
│   ├── ⏰ PIN expirado (>15 min):
│   │   └── "PIN expirado, solicita uno nuevo"
│   └── 🔒 Bloqueado (3 intentos fallidos):
│       └── "Bloqueado por seguridad, contacta con tu asesor"
└── Si es exitoso:
    ├── Estado cotización: `AUTORIZADA`
    ├── Notifica al asesor
    └── Habilita opción de pago
```

**⚙️ Reglas del Sistema de PIN:**

- ⏰ **Expiración:** 15 minutos desde el envío
- 🔢 **Intentos máximos:** 3 intentos
- 🔐 **Bloqueo:** Después de 3 intentos fallidos
- 🔄 **Solicitar nuevo PIN:** Disponible si expiró o se bloqueó
- 📧 **Notificación:** Se envía nuevo email cada vez que se solicita

---

### **📍 FASE 4: PROCESO DE PAGO**

#### **Paso 10: Checkout con Mercado Pago**

- Cliente ve resumen final de la cotización
- Hace clic en "Pagar"
- Redirige a Mercado Pago
- **Opciones de pago:**
  - **A) Pago en línea** (Mercado Pago)
  - **B) Pago externo** (transferencia/consignación)

#### **Paso 11A: Pago en Línea Exitoso**

- Mercado Pago confirma pago
- **Estado cotización:** `PAGADA`
- Sistema genera recibo de pago
- Notifica a Contabilidad
- Notifica al cliente: "Factura electrónica en 24h"

#### **Paso 11B: Pago Externo**

- Cliente sube comprobante (PDF/imagen)
- **Estado cotización:** `PENDIENTE_VERIFICACION`
- Contabilidad verifica comprobante
- Si es válido → **Estado:** `PAGADA`
- Si es inválido → notifica al cliente

---

### **📍 FASE 5: DOCUMENTACIÓN Y PROYECTO**

#### **Paso 12: Carga de Documentos Legales**

- **Estado cotización:** `DOCUMENTACION`
- Sistema solicita documentos:
  - RUT
  - Cámara de Comercio
  - Cédula del representante legal
  - Contrato firmado

#### **Paso 13: Validación de Documentos**

- Gestión Comercial revisa documentos
- Si son válidos → **Estado:** `VALIDACION`
- Si son inválidos → notifica al cliente
- **Estado final:** `GENERACION_PROYECTO`

#### **Paso 14: Generación Automática de Proyecto**

- Sistema crea "Proyecto" automáticamente
- Asigna Gestor de Proyecto
- Notifica al asesor responsable
- **Usuario ahora tiene acceso completo al dashboard**

---

## 📊 **ESTADOS DE COTIZACIÓN**

```
┌─────────────────────────────────────────────────────────────┐
│                    FLUJO PRINCIPAL                          │
└─────────────────────────────────────────────────────────────┘

ABIERTA (sin asesor)
  ↓
[Asesor toma cotización o Admin asigna]
  ↓
ASIGNADA (timer 24h inicia)
  ↓ (Asesor aprueba en <24h)
POR_AUTORIZAR
  ↓ (Cliente autoriza con PIN)
AUTORIZADA
  ↓ (Cliente paga)
PAGADA
  ↓ (Cliente sube documentos)
DOCUMENTACION
  ↓ (Admin valida documentos)
VALIDACION
  ↓ (Sistema genera proyecto)
GENERACION_PROYECTO
  ↓ (Proyecto activo)
PROYECTO_ACTIVO


┌─────────────────────────────────────────────────────────────┐
│                  ESTADOS ALTERNATIVOS                       │
└─────────────────────────────────────────────────────────────┘

EXPIRADA
  - Asesor no aprueba en 24 horas
  - Requiere intervención del administrador
  - Admin puede:
    * Reasignar a otro asesor
    * Extender plazo
    * Aprobar manualmente
    * Cerrar/Desestimar

CERRADA
  - Temporalmente inactiva
  - Puede reabrirse con autorización ADM2/CEO

DESESTIMADA
  - Anulada con motivo registrado
  - No se puede reactivar
  - Se mantiene en historial

PIN_BLOQUEADO
  - Cliente falló 3 intentos de PIN
  - Debe contactar al asesor para desbloqueo
  - Asesor/Admin puede generar nuevo PIN

PENDIENTE_VERIFICACION
  - Pago externo pendiente de validar
  - Comprobante cargado por cliente
  - Contabilidad debe aprobar/rechazar
```

**🔄 Diagrama de Transiciones:**

```
                    ┌──────────┐
                    │  ABIERTA │
                    └────┬─────┘
                         │
              ┌──────────┼──────────┐
              ▼          ▼          ▼
         ASIGNADA    CERRADA   DESESTIMADA
              │
    ┌─────────┼─────────┐
    ▼         ▼         ▼
EXPIRADA  POR_AUTO  DESESTIMADA
    │         │
    └────┐    │
         ▼    ▼
      [Admin] AUTORIZADA
                 │
         ┌───────┼───────┐
         ▼       ▼       ▼
    PAGADA  PIN_BLOQ  EXPIRADA
       │
       ▼
  DOCUMENTACION
       │
       ▼
   VALIDACION
       │
       ▼
GENERACION_PROYECTO
       │
       ▼
 PROYECTO_ACTIVO
```

---

## 👥 **ANÁLISIS DETALLADO DE ROLES Y VISTAS**

### **🌐 VISTA: LANDING PAGE (Pública + Autenticada)**

#### **A) Usuario NO Autenticado:**

```
Header:
├── Logo Amaxoft
├── Menú: Inicio | Productos | Membresías | Nosotros | Contacto
└── Botones: [Iniciar Sesión]

Contenido:
├── Hero Section
├── Catálogo de Productos
├── Sección de Membresías
│   └── Botón "Cotizar" → Redirige a Registro
└── Footer
```

#### **B) Usuario Autenticado (NO Aprobado):**

```
Header:
├── Logo Amaxoft
├── Menú: Inicio | Productos | Membresías | Nosotros | Contacto
├── [NUEVO] Menú: "Pago en Línea" 🆕
└── Avatar con iniciales (dropdown)
    ├── Mi Perfil
    ├── Mis Cotizaciones
    ├── Cerrar Sesión
    └── ❌ NO Dashboard (deshabilitado)

Sección "Pago en Línea":
├── Lista de Cotizaciones
│   ├── ID, Fecha, Estado
│   ├── Resumen: Membresía + Productos + Total
│   └── Botones según estado:
│       ├── [Ver Detalle]
│       ├── [Autorizar] (si estado = POR_AUTORIZAR)
│       ├── [Pagar] (si estado = AUTORIZADA)
│       └── [Ver Comprobante] (si estado = PAGADA)
└── Proceso de Checkout (Mercado Pago)
```

#### **C) Usuario Autenticado Y Aprobado:**

```
Header:
├── Logo Amaxoft
├── Menú: Inicio | Productos | Membresías | Nosotros | Contacto
├── Menú: "Pago en Línea"
├── [NUEVO] Botón: "Ir al Dashboard" 🆕
└── Avatar con iniciales (dropdown)
    ├── Mi Perfil
    ├── Mis Cotizaciones
    ├── ✅ Dashboard (habilitado)
    └── Cerrar Sesión
```

---

### **👤 ROL: USST, USPR, USPL (Clientes)**

#### **Dashboard Personal:**

```
Header:
├── Logo + Búsqueda
├── Notificaciones
└── Avatar completo (foto, ID, nombre, empresa)

Sidebar:
├── 📊 Dashboard
├── 📋 Mis Cotizaciones
├── 💰 Mis Pagos
├── 📁 Mis Proyectos
├── 📄 Mis Documentos
└── ⚙️ Mi Perfil

Dashboard (Vista Principal):
├── KPIs Personales:
│   ├── Cotizaciones Activas
│   ├── Pagos Pendientes
│   ├── Proyectos en Curso
│   └── Membresía Actual
├── Acciones Rápidas:
│   ├── [Nueva Cotización]
│   ├── [Ver Pagos Pendientes]
│   └── [Actualizar Perfil]
└── Actividad Reciente
```

#### **Mis Cotizaciones (Vista):**

```
Tabla de Cotizaciones:
├── Filtros: Estado, Fecha, Membresía
├── Columnas:
│   ├── ID Cotización
│   ├── Fecha
│   ├── Membresía + Plan
│   ├── Productos
│   ├── Total
│   ├── Estado (badge con color)
│   └── Acciones:
│       ├── [Ver Detalle]
│       ├── [Descargar PDF]
│       ├── [Autorizar] (si aplica)
│       └── [Pagar] (si aplica)
└── Paginación
```

#### **Mis Pagos (Vista):**

```
Lista de CxC (Cuentas por Cobrar):
├── Filtros: Estado, Mes, Año
├── Tabla:
│   ├── ID Factura
│   ├── Periodo
│   ├── Concepto
│   ├── Valor
│   ├── Fecha Vencimiento
│   ├── Estado (PENDIENTE, PAGADA, VENCIDA)
│   └── Acciones:
│       ├── [Pagar en Línea]
│       ├── [Pago Externo]
│       └── [Ver Comprobante]
└── Botón: [Imprimir Estado de Cuenta]

Modal "Pago Externo":
├── Datos bancarios de Amaxoft
├── Upload de comprobante (PDF/imagen)
├── Referencia de pago
└── [Enviar Comprobante]
```

#### **Mis Proyectos (Vista):**

```
Lista de Proyectos:
├── Filtros: Estado, Fecha Inicio
├── Cards de Proyectos:
│   ├── Nombre del Proyecto
│   ├── Software/Servicio
│   ├── Asesor Asignado
│   ├── Fecha Inicio/Fin
│   ├── Estado (EN_CURSO, COMPLETADO, PAUSADO)
│   ├── Progreso (barra de progreso)
│   └── [Ver Detalles]
└── Detalle de Proyecto:
    ├── Plan de Ejecución
    ├── Cronograma
    ├── Reuniones Agendadas
    ├── Documentos Compartidos
    ├── Chat con Asesor
    └── Acta de Entrega (si completado)
```

---

### **👨‍💼 ROL: ASIN, ASEX (Asesores)**

#### **Dashboard de Asesor:**

```
Header: (igual que clientes)

Sidebar:
├── 📊 Dashboard
├── 👥 Mis Clientes
├── 📋 Cotizaciones Asignadas
├── 💰 Comisiones
├── 📁 Proyectos
└── ⚙️ Mi Perfil

Dashboard (Vista Principal):
├── KPIs del Asesor:
│   ├── Clientes Asignados (total)
│   ├── Cotizaciones Pendientes
│   ├── Cotizaciones Aprobadas (mes)
│   ├── Recaudos del Mes
│   ├── Comisiones Generadas
│   └── Proyectos Activos
├── Gráficos:
│   ├── Evolución de Ventas (mensual)
│   ├── Embudo de Conversión
│   └── Ranking de Productos Vendidos
└── Actividad Reciente:
    ├── Nuevas cotizaciones
    ├── Pagos recibidos
    └── Notificaciones
```

#### **Mis Clientes (Vista):**

```
Tabla de Clientes:
├── Filtros: Estado, Membresía, Región
├── Columnas:
│   ├── ID Cliente
│   ├── Nombre/Razón Social
│   ├── Email/Teléfono
│   ├── Membresía Actual
│   ├── Estado (APROBADO, PENDIENTE, INACTIVO)
│   ├── Cotizaciones Activas
│   ├── Proyectos en Curso
│   └── Acciones:
│       ├── [Ver Perfil Completo]
│       ├── [Aprobar Acceso Dashboard] (si pendiente)
│       ├── [Gestionar Cotizaciones]
│       └── [Contactar] (email/WhatsApp)
└── [Agregar Cliente Manualmente]
```

#### **Cotizaciones (Vista con Tabs):**

**Tab 1: Cotizaciones Disponibles 🆕**

```
Panel de Cotizaciones SIN ASIGNAR:
├── Alert: "Hay X cotizaciones esperando ser asignadas"
├── Filtros: Membresía, Valor, Fecha
├── Columnas:
│   ├── ID Cotización
│   ├── Cliente (Nombre/Razón Social)
│   ├── Membresía + Plan
│   ├── Total Estimado
│   ├── Fecha Registro
│   ├── ⏰ Tiempo desde creación (urgencia visual)
│   └── Acciones:
│       └── [🤝 Tomar Cotización] (botón destacado)
└── Sistema de Alertas:
    ├── Verde: < 6 horas
    ├── Amarillo: 6-18 horas
    └── Rojo: > 18 horas (urgente)

Modal "Tomar Cotización":
├── Resumen del cliente:
│   ├── Datos básicos
│   ├── Cotización detallada
│   └── Historial (si existe)
├── Confirmación:
│   └── "Al tomar esta cotización, tienes 24 horas para aprobarla"
└── [Confirmar y Tomar] / [Cancelar]
```

**Tab 2: Mis Cotizaciones Asignadas**

```
Tabla de Cotizaciones ASIGNADAS AL ASESOR:
├── Filtros: Estado, Cliente, Fecha
├── Sub-tabs:
│   ├── Pendientes Aprobación ⏰ (con countdown de 24h)
│   ├── Aprobadas ✅
│   ├── Autorizadas por Cliente 🔐
│   └── Todas
├── Columnas:
│   ├── ID Cotización
│   ├── Cliente
│   ├── Membresía + Plan
│   ├── Total
│   ├── Estado (badge con color)
│   ├── ⏰ Tiempo Restante (si ASIGNADA)
│   │   └── "Quedan 18h 23min para aprobar"
│   ├── Fecha Asignación
│   └── Acciones:
│       ├── [Ver Detalle]
│       ├── [✅ Aprobar] (si ASIGNADA y <24h)
│       ├── [✏️ Modificar] (crear nueva versión)
│       ├── [❌ Rechazar/Eliminar]
│       ├── [📞 Contactar Cliente]
│       └── [📄 Descargar PDF]
└── Indicador visual de urgencia:
    ├── Verde: > 12 horas restantes
    ├── Amarillo: 6-12 horas
    ├── Rojo parpadeante: < 6 horas
    └── ⚠️ EXPIRADA: 0 horas (solo admin puede resolver)

Modal "Aprobar Cotización":
├── Resumen de la cotización
├── ✅ Aprobar usuario para acceso al dashboard
├── ✅ Aprobar cotización
├── Observaciones (opcional)
└── [Confirmar Aprobación]

Modal "Modificar Cotización":
├── Editar Membresía/Plan
├── Agregar/Quitar Productos
├── Aplicar Código de Descuento
├── Recalcular Total
├── Motivo de modificación
└── [Guardar Nueva Versión]
    └── Nota: "Se creará una nueva versión y se notificará al cliente"
```

**Tab 3: Cotizaciones Expiradas ⚠️**

```
Listado de cotizaciones que superaron 24h:
├── Solo lectura (el asesor no puede actuar)
├── Columnas:
│   ├── ID Cotización
│   ├── Cliente
│   ├── Fecha Asignación
│   ├── Fecha Expiración
│   ├── Tiempo Transcurrido
│   └── Estado: EXPIRADA (rojo)
└── Mensaje: "Contacta al administrador para resolver"
```

#### **Comisiones (Vista):**

```
Panel de Comisiones:
├── Resumen del Mes:
│   ├── Total Vendido
│   ├── Comisiones Generadas
│   ├── Comisiones Pagadas
│   └── Comisiones Pendientes
├── Tabla Detallada:
│   ├── ID Venta
│   ├── Cliente
│   ├── Producto/Servicio
│   ├── Valor Venta
│   ├── % Comisión
│   ├── Valor Comisión
│   ├── Estado Pago
│   └── Fecha
└── [Exportar Reporte]
```

---

### **⚙️ ROL: ADM1, ADM2 (Administradores)**

#### **Dashboard Administrativo:**

```
Header: (igual que anteriores)

Sidebar:
├── 📊 Dashboard Ejecutivo
├── 👥 Gestión de Usuarios
├── 🏢 Gestión de Clientes
├── 📋 Gestión de Cotizaciones
├── 💰 Gestión de Pagos
├── 📁 Gestión de Proyectos
├── 👨‍💼 Gestión de Asesores
├── 📦 Productos y Membresías (ADM2)
├── 🎫 Códigos de Descuento (ADM2)
├── 📊 Reportes y Estadísticas
├── 🔔 Notificaciones
└── ⚙️ Configuración del Sistema (ADM2)

Dashboard (Vista Principal):
├── KPIs del Sistema:
│   ├── Total Usuarios Activos
│   ├── Usuarios Pendientes Aprobación 🔴
│   ├── Cotizaciones Sin Asignar 🔴🆕
│   ├── Cotizaciones Expiradas (>24h) 🔴🆕
│   ├── Cotizaciones del Mes
│   ├── Cotizaciones Pendientes 🔴
│   ├── Recaudos del Mes
│   ├── CxC Pendientes 🔴
│   ├── Proyectos Activos
│   └── Documentos Pendientes Validación 🔴
├── Gráficos:
│   ├── Evolución de Ventas (mensual/anual)
│   ├── Distribución por Membresías
│   ├── Top 10 Productos
│   ├── Recaudos por Asesor
│   └── Tasa de Conversión (embudo)
└── Alertas y Notificaciones:
    ├── Usuarios por aprobar
    ├── Cotizaciones por revisar
    ├── Pagos pendientes verificación
    └── Documentos por validar
```

#### **Gestión de Usuarios (Vista):**

```
Tabla de Usuarios:
├── Filtros: Rol, Estado, Membresía, Fecha Registro
├── Búsqueda: Nombre, Email, ID
├── Columnas:
│   ├── ID Usuario
│   ├── Nombre/Razón Social
│   ├── Email
│   ├── Rol
│   ├── Membresía
│   ├── Estado (PENDIENTE, APROBADO, INACTIVO)
│   ├── Fecha Registro
│   └── Acciones:
│       ├── [Ver Perfil Completo]
│       ├── [✅ Aprobar Acceso] (si pendiente)
│       ├── [Cambiar Rol]
│       ├── [Cambiar Membresía] (requiere autorización)
│       ├── [Activar/Desactivar]
│       └── [Ver Historial]
└── [Crear Usuario Manualmente]

Modal "Aprobar Usuario":
├── Datos del usuario
├── Cotización asociada
├── Asignar Asesor (opcional)
├── Observaciones
└── [Confirmar Aprobación]
```

#### **Gestión de Cotizaciones (Vista con Tabs):**

**Tab 1: Sin Asignar 🆕**

```
Panel de Cotizaciones SIN ASESOR:
├── Alert crítico: "X cotizaciones esperan ser asignadas"
├── Filtros: Membresía, Valor, Fecha
├── Ordenar por: Más antigua, Mayor valor, etc.
├── Columnas:
│   ├── ID Cotización
│   ├── Cliente (Nombre/Razón Social)
│   ├── Email/Teléfono
│   ├── Membresía + Plan
│   ├── Total Estimado
│   ├── Fecha Registro
│   ├── ⏰ Tiempo sin asignar (con alerta visual)
│   └── Acciones:
│       ├── [🤝 Asignar Asesor] (manual)
│       ├── [Ver Detalle]
│       └── [❌ Rechazar/Cerrar]
└── Sistema de Alertas:
    ├── Verde: < 6 horas
    ├── Amarillo: 6-18 horas
    └── Rojo urgente: > 18 horas

Modal "Asignar Asesor":
├── Datos del cliente
├── Resumen de cotización
├── Lista de asesores disponibles:
│   ├── Nombre
│   ├── Carga actual (X clientes)
│   ├── Tasa de aprobación (%)
│   ├── Tiempo promedio de respuesta
│   └── Especialidad/Región
├── [Seleccionar Asesor]
└── Confirmación: "El asesor tendrá 24h para aprobar"
```

**Tab 2: Expiradas ⚠️ 🆕**

```
Panel de Cotizaciones EXPIRADAS (>24h sin aprobar):
├── Alert: "X cotizaciones requieren tu intervención"
├── Filtros: Asesor, Fecha Expiración
├── Columnas:
│   ├── ID Cotización
│   ├── Cliente
│   ├── Asesor Asignado
│   ├── Membresía + Plan
│   ├── Total
│   ├── Fecha Asignación
│   ├── Fecha Expiración
│   ├── Tiempo Transcurrido (ej: "26 horas")
│   └── Acciones ADMIN:
│       ├── [🔄 Reasignar Asesor]
│       ├── [⏰ Extender Plazo 24h]
│       ├── [✅ Aprobar Manualmente]
│       ├── [❌ Cerrar/Desestimar]
│       └── [📞 Contactar Asesor]
└── Nota: "Estas cotizaciones superaron el límite de 24h"

Modal "Resolver Cotización Expirada":
├── Resumen de la situación
├── Historial de asignación
├── Motivo de expiración (opcional: contactar asesor)
├── Opciones:
│   ├── ○ Reasignar a otro asesor
│   │   └── [Seleccionar Asesor]
│   ├── ○ Extender plazo 24h más
│   │   └── [Notificar al asesor actual]
│   ├── ○ Aprobar yo mismo (ADM)
│   │   └── [Aprobar cliente y cotización]
│   └── ○ Cerrar/Desestimar
│       └── [Motivo obligatorio]
└── [Confirmar Acción]
```

**Tab 3: Todas las Cotizaciones**

```
Tabla de Cotizaciones (TODAS):
├── Filtros: Estado, Cliente, Asesor, Fecha, Membresía
├── Búsqueda: ID, Nombre Cliente
├── Columnas:
│   ├── ID Cotización
│   ├── Cliente
│   ├── Asesor Asignado
│   ├── Membresía + Plan
│   ├── Total
│   ├── Estado (badge con colores)
│   │   ├── ABIERTA (gris)
│   │   ├── ASIGNADA (azul + countdown)
│   │   ├── EXPIRADA (rojo)
│   │   ├── POR_AUTORIZAR (amarillo)
│   │   ├── AUTORIZADA (verde)
│   │   ├── PAGADA (verde oscuro)
│   │   └── ...
│   ├── Fecha Creación
│   └── Acciones:
│       ├── [Ver Detalle Completo]
│       ├── [Modificar Estado]
│       ├── [Reasignar Asesor]
│       ├── [Abrir/Cerrar] (requiere autorización ADM2)
│       ├── [Ver Historial de Cambios]
│       └── [Descargar PDF]
└── Panel de Auditoria:
    ├── Historial de cambios
    ├── Usuario que modificó
    ├── Fecha y hora
    └── Motivo del cambio
```

#### **Gestión de Pagos (Vista):**

```
Panel de Pagos:
├── Tabs:
│   ├── Pagos Pendientes 🔴
│   ├── Pagos Verificados ✅
│   ├── CxC del Mes
│   └── Comprobantes por Validar 🔴
├── Tabla:
│   ├── ID Pago
│   ├── Cliente
│   ├── Concepto
│   ├── Valor
│   ├── Fecha
│   ├── Método (Online/Externo)
│   ├── Estado
│   └── Acciones:
│       ├── [Ver Comprobante] (si externo)
│       ├── [✅ Verificar Pago]
│       ├── [❌ Rechazar Comprobante]
│       └── [Ver Factura]
└── Botón: [Generar CxC Mensuales] (día 1 del mes)

Modal "Verificar Pago Externo":
├── Datos del pago
├── Comprobante adjunto (PDF/imagen)
├── Validación bancaria
├── Observaciones
└── [Aprobar] / [Rechazar]
```

#### **Gestión de Proyectos (Vista):**

```
Panel de Proyectos:
├── Filtros: Estado, Cliente, Asesor, Software
├── Cards/Tabla de Proyectos:
│   ├── ID Proyecto
│   ├── Cliente
│   ├── Software/Servicio
│   ├── Gestor Asignado
│   ├── Estado (EN_CURSO, COMPLETADO, PAUSADO)
│   ├── Progreso
│   ├── Fecha Inicio/Fin
│   └── Acciones:
│       ├── [Ver Detalle]
│       ├── [Generar Orden de Proyecto]
│       ├── [Asignar/Reasignar Gestor]
│       ├── [Ver Plan de Ejecución]
│       └── [Cerrar Proyecto]
└── [Crear Proyecto Manualmente]

Detalle de Proyecto:
├── Información General
├── Plan de Ejecución
│   ├── Tareas y Responsables
│   ├── Cronograma (Gantt)
│   ├── Milestones
│   └── Reuniones Agendadas
├── Documentos:
│   ├── Orden de Proyecto
│   ├── Contratos
│   ├── Documentos Legales
│   └── Acta de Entrega
├── Seguimiento:
│   ├── Checklist de Cumplimiento
│   ├── Lecciones Aprendidas
│   └── Evaluación del Cliente
└── Chat Interno
```

#### **Gestión de Asesores (Vista):**

```
Tabla de Asesores:
├── Filtros: Tipo (ASIN/ASEX), Estado, Región
├── Columnas:
│   ├── ID Asesor
│   ├── Nombre
│   ├── Tipo (Interno/Externo)
│   ├── Email/Teléfono
│   ├── Región/Territorio
│   ├── Clientes Asignados
│   ├── Ventas del Mes
│   ├── Estado (ACTIVO/INACTIVO)
│   └── Acciones:
│       ├── [Ver Perfil]
│       ├── [Ver Métricas]
│       ├── [Asignar Clientes]
│       ├── [Ver Comisiones]
│       └── [Activar/Desactivar]
└── [Registrar Nuevo Asesor]

Panel de Métricas por Asesor:
├── KPIs:
│   ├── Clientes Asignados
│   ├── Cotizaciones Generadas
│   ├── Tasa de Conversión
│   ├── Ventas Totales
│   ├── Comisiones
│   └── Ranking (comparación con otros)
└── Gráficos de Rendimiento
```

#### **Productos y Membresías (Vista - Solo ADM2):**

```
Panel de Productos:
├── Tabs:
│   ├── Productos
│   ├── Membresías
│   └── Categorías
├── Tabla de Productos:
│   ├── ID
│   ├── Nombre
│   ├── Categoría
│   ├── Precio
│   ├── Estado (ACTIVO/INACTIVO)
│   ├── Imagen
│   └── Acciones:
│       ├── [Editar]
│       ├── [Activar/Desactivar]
│       ├── [Ver Historial de Ventas]
│       └── [Eliminar]
└── [Crear Nuevo Producto]

Formulario de Producto:
├── Datos Básicos
│   ├── Nombre
│   ├── Descripción
│   ├── Categoría
│   ├── Precio
│   ├── IVA (%)
│   └── Estado
├── Imágenes (galería)
├── Características
└── [Guardar]
```

#### **Códigos de Descuento (Vista - Solo ADM2):**

```
Tabla de Códigos:
├── Filtros: Estado, Tipo, Fecha Validez
├── Columnas:
│   ├── Código
│   ├── Tipo (%, Fijo)
│   ├── Valor
│   ├── Usos Disponibles
│   ├── Usos Realizados
│   ├── Fecha Validez
│   ├── Estado (ACTIVO/VENCIDO)
│   ├── Autorizado Por (CEO/Finanzas)
│   └── Acciones:
│       ├── [Ver Detalles]
│       ├── [Editar]
│       ├── [Activar/Desactivar]
│       └── [Ver Uso por Cliente]
└── [Crear Código de Descuento]

Modal "Crear Código":
├── Código (generado o manual)
├── Tipo de Descuento (%, fijo)
├── Valor
├── Límite de Usos
├── Fecha Validez (inicio/fin)
├── Restricciones:
│   ├── Membresías aplicables
│   ├── Productos aplicables
│   └── Clientes específicos
├── Observaciones
└── [Solicitar Autorización]
```

#### **Reportes y Estadísticas (Vista):**

```
Panel de Reportes:
├── Reportes Predefinidos:
│   ├── 📊 Ventas por Periodo
│   ├── 👥 Usuarios Activos
│   ├── 💰 Recaudos y CxC
│   ├── 📋 Cotizaciones (embudo)
│   ├── 👨‍💼 Rendimiento de Asesores
│   ├── 📦 Productos Más Vendidos
│   └── 🌍 Usuarios por Región/País
├── Constructor de Reportes:
│   ├── Seleccionar Métricas
│   ├── Seleccionar Dimensiones
│   ├── Filtros
│   ├── Rango de Fechas
│   └── Tipo de Gráfico
└── [Exportar] (PDF, Excel)
```

---

### **👑 ROL: CEO1, CEO2, CEO3, CEOM (Dirección)**

#### **Dashboard Ejecutivo:**

```
Header: (igual que anteriores)

Sidebar:
├── 📊 Dashboard Ejecutivo
├── 📈 Análisis Estratégico
├── 💼 Gestión Organizacional
├── 💰 Análisis Financiero
├── 👥 Gestión de Usuarios (completa)
├── 📋 Todas las Cotizaciones
├── 📁 Todos los Proyectos
├── 🎫 Autorizar Descuentos
├── 🔐 Autorizaciones Especiales
├── 📊 Reportes Ejecutivos
└── ⚙️ Configuración Global

Dashboard (Vista Principal):
├── KPIs Estratégicos:
│   ├── Ingresos Totales (mes/año)
│   ├── Crecimiento (% vs. periodo anterior)
│   ├── Usuarios Totales (activos/inactivos)
│   ├── Tasa de Conversión (global)
│   ├── Ticket Promedio
│   ├── LTV (Lifetime Value)
│   ├── Churn Rate
│   └── Margen de Rentabilidad
├── Gráficos Estratégicos:
│   ├── Evolución de Ingresos (tendencia)
│   ├── Distribución de Ingresos por Membresía
│   ├── Crecimiento de Usuarios
│   ├── Proyecciones Financieras
│   ├── ROI por Canal
│   └── Análisis de Competencia
└── Alertas Ejecutivas:
    ├── Autorizaciones Pendientes 🔴
    ├── Cambios de Membresía por Aprobar
    ├── Códigos de Descuento por Autorizar
    └── Métricas Críticas
```

#### **Autorizaciones Especiales (Vista):**

```
Panel de Autorizaciones:
├── Tabs:
│   ├── Cambios de Membresía 🔴
│   ├── Códigos de Descuento 🔴
│   ├── Reapertura de Cotizaciones 🔴
│   └── Historial de Autorizaciones
├── Tabla:
│   ├── ID Solicitud
│   ├── Tipo
│   ├── Solicitado Por
│   ├── Cliente/Detalle
│   ├── Fecha Solicitud
│   ├── Estado (PENDIENTE, APROBADO, RECHAZADO)
│   └── Acciones:
│       ├── [Ver Detalles]
│       ├── [✅ Aprobar]
│       ├── [❌ Rechazar]
│       └── [Ver Justificación]
└── Log de Auditoría (todas las autorizaciones)

Modal "Aprobar Cambio de Membresía":
├── Cliente actual
├── Membresía actual vs. nueva
├── Diferencia de precio
├── Justificación del asesor
├── Historial de membresías
├── Observaciones
└── [Aprobar] / [Rechazar]
```

---

## 🔐 **MATRIZ DE PERMISOS DETALLADA**

| Funcionalidad                  | USST | USPR | USPL | ASIN     | ASEX     | ADM1 | ADM2 | CEO |
| ------------------------------ | ---- | ---- | ---- | -------- | -------- | ---- | ---- | --- |
| **LANDING PAGE**               |
| Ver Landing Page               | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Cotizar (crear cotización)     | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Ver "Pago en Línea"            | ✅\* | ✅\* | ✅\* | ✅       | ✅       | ✅   | ✅   | ✅  |
| **COTIZACIONES**               |
| Ver sus cotizaciones           | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Crear cotización               | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Modificar su cotización        | ❌   | ❌   | ❌   | ❌       | ❌       | ❌   | ❌   | ❌  |
| Autorizar su cotización        | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Ver todas las cotizaciones     | ❌   | ❌   | ❌   | ✅\*\*   | ✅\*\*   | ✅   | ✅   | ✅  |
| Aprobar cotizaciones           | ❌   | ❌   | ❌   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Modificar cotizaciones         | ❌   | ❌   | ❌   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Eliminar cotizaciones          | ❌   | ❌   | ❌   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Abrir/Cerrar cotizaciones      | ❌   | ❌   | ❌   | ❌       | ❌       | ❌   | ✅   | ✅  |
| **PAGOS**                      |
| Ver sus pagos                  | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Pagar en línea                 | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Pago externo (comprobante)     | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Ver todos los pagos            | ❌   | ❌   | ❌   | ❌       | ❌       | ✅   | ✅   | ✅  |
| Verificar comprobantes         | ❌   | ❌   | ❌   | ❌       | ❌       | ✅   | ✅   | ✅  |
| Generar CxC mensuales          | ❌   | ❌   | ❌   | ❌       | ❌       | ✅   | ✅   | ✅  |
| **PROYECTOS**                  |
| Ver sus proyectos              | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Ver todos los proyectos        | ❌   | ❌   | ❌   | ✅\*\*   | ✅\*\*   | ✅   | ✅   | ✅  |
| Crear proyectos                | ❌   | ❌   | ❌   | ❌       | ❌       | ✅   | ✅   | ✅  |
| Asignar gestores               | ❌   | ❌   | ❌   | ❌       | ❌       | ✅   | ✅   | ✅  |
| Cerrar proyectos               | ❌   | ❌   | ❌   | ❌       | ❌       | ✅   | ✅   | ✅  |
| **USUARIOS**                   |
| Ver su perfil                  | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Editar su perfil               | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Ver todos los usuarios         | ❌   | ❌   | ❌   | ❌       | ❌       | ✅   | ✅   | ✅  |
| Aprobar usuarios nuevos        | ❌   | ❌   | ❌   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Cambiar rol de usuarios        | ❌   | ❌   | ❌   | ❌       | ❌       | ❌   | ✅   | ✅  |
| Activar/Desactivar usuarios    | ❌   | ❌   | ❌   | ❌       | ❌       | ✅   | ✅   | ✅  |
| **ASESORES**                   |
| Ver asesores                   | ❌   | ❌   | ❌   | ❌       | ❌       | ✅   | ✅   | ✅  |
| Crear asesores                 | ❌   | ❌   | ❌   | ❌       | ❌       | ✅   | ✅   | ✅  |
| Asignar clientes a asesores    | ❌   | ❌   | ❌   | ❌       | ❌       | ✅   | ✅   | ✅  |
| Ver comisiones                 | ❌   | ❌   | ❌   | ✅\*\*\* | ✅\*\*\* | ✅   | ✅   | ✅  |
| **PRODUCTOS Y MEMBRESÍAS**     |
| Ver catálogo                   | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Crear/Editar productos         | ❌   | ❌   | ❌   | ❌       | ❌       | ❌   | ✅   | ✅  |
| Activar/Desactivar productos   | ❌   | ❌   | ❌   | ❌       | ❌       | ❌   | ✅   | ✅  |
| Crear/Editar membresías        | ❌   | ❌   | ❌   | ❌       | ❌       | ❌   | ✅   | ✅  |
| **DESCUENTOS**                 |
| Aplicar código de descuento    | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Ver códigos de descuento       | ❌   | ❌   | ❌   | ❌       | ❌       | ✅   | ✅   | ✅  |
| Crear códigos de descuento     | ❌   | ❌   | ❌   | ❌       | ❌       | ❌   | ✅   | ✅  |
| Autorizar códigos de descuento | ❌   | ❌   | ❌   | ❌       | ❌       | ❌   | ❌   | ✅  |
| **AUTORIZACIONES ESPECIALES**  |
| Solicitar cambio de membresía  | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Autorizar cambio de membresía  | ❌   | ❌   | ❌   | ❌       | ❌       | ❌   | ✅   | ✅  |
| Abrir cotizaciones cerradas    | ❌   | ❌   | ❌   | ❌       | ❌       | ❌   | ✅   | ✅  |
| **REPORTES**                   |
| Ver reportes personales        | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Ver reportes operativos        | ❌   | ❌   | ❌   | ❌       | ❌       | ✅   | ✅   | ✅  |
| Ver reportes ejecutivos        | ❌   | ❌   | ❌   | ❌       | ❌       | ❌   | ❌   | ✅  |
| Exportar reportes              | ❌   | ❌   | ❌   | ✅       | ✅       | ✅   | ✅   | ✅  |
| **CONFIGURACIÓN**              |
| Configurar su perfil           | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Configurar notificaciones      | ✅   | ✅   | ✅   | ✅       | ✅       | ✅   | ✅   | ✅  |
| Configurar sistema             | ❌   | ❌   | ❌   | ❌       | ❌       | ❌   | ✅   | ✅  |

**Leyenda:**

- ✅ = Tiene permiso completo
- ❌ = No tiene permiso
- ✅\* = Solo si está autenticado
- ✅\*\* = Solo clientes/proyectos asignados
- ✅\*\*\* = Solo sus propias comisiones

---

## 💾 **GESTIÓN DE DATOS Y SESIONES**

### **Persistencia de Datos:**

#### **Si el usuario cierra el navegador durante el proceso:**

**Escenario 1: Durante el Registro**

```
- Si NO completó el registro → datos se pierden
- Si SÍ completó el registro → usuario creado pero cotización sin finalizar
- Solución: Guardar cotización en estado "BORRADOR" automáticamente
```

**Escenario 2: Durante la Cotización**

```
- Usuario autenticado → cotización se guarda automáticamente
- Estado: "ABIERTA" o "BORRADOR"
- Al regresar → puede continuar desde donde quedó
```

**Escenario 3: Durante el Pago**

```
- Si cierra antes de confirmar → Estado: "AUTORIZADA"
- Puede reintentar el pago desde "Pago en Línea"
- Si pago fue exitoso en Mercado Pago → webhook actualiza estado
```

### **Recomendaciones de Implementación:**

1. **Auto-guardado cada 30 segundos** en cotizaciones
2. **LocalStorage temporal** para datos de formulario
3. **Webhooks de Mercado Pago** para actualización asíncrona
4. **Logs de auditoría** para trazabilidad completa

---

## 🔔 **SISTEMA DE NOTIFICACIONES**

### **Canales de Notificación:**

- 📧 **Email** (principal)
- 📱 **WhatsApp** (opcional, futuro)
- 🔔 **In-app** (notificaciones en dashboard)

### **Eventos que Generan Notificaciones:**

#### **Para Clientes:**

1. **Registro exitoso** → Email de bienvenida
2. **Cotización generada** → Email con PDF
3. **Cotización aprobada por asesor** → Email + notificación
4. **PIN de autorización** → Email + SMS/WhatsApp
5. **Pago recibido** → Email con recibo
6. **Factura electrónica** → Email con PDF (24h)
7. **Documentos requeridos** → Email con lista
8. **Proyecto generado** → Email con detalles
9. **CxC generada** → Email con estado de cuenta
10. **Recordatorio de pago** → Email (3 días antes)
11. **Pago vencido** → Email de alerta

#### **Para Asesores:**

1. **Nueva cotización asignada** → Email + notificación
2. **Cliente autoriza cotización** → Email + notificación
3. **Pago recibido** → Email + notificación
4. **Documentos cargados por cliente** → Email + notificación
5. **Proyecto asignado** → Email con detalles

#### **Para Administradores:**

1. **Nuevo usuario registrado** → Notificación
2. **Nueva cotización** → Email al área Comercial
3. **Comprobante de pago externo** → Notificación a Contabilidad
4. **Documentos cargados** → Notificación a Gestión Comercial
5. **Pago verificado** → Notificación
6. **Solicitud de autorización** → Notificación a ADM2/CEO

#### **Para Dirección:**

1. **Solicitud de cambio de membresía** → Notificación
2. **Solicitud de código de descuento** → Notificación
3. **Métricas críticas** → Email diario/semanal
4. **Reportes ejecutivos** → Email semanal/mensual

---

## 📊 **LIQUIDACIÓN DE COTIZACIONES**

### **Formato de Visualización:**

```
╔══════════════════════════════════════════════════════════════╗
║                  COTIZACIÓN #COT-2025-00123                  ║
║                   AMAXOFT SOLUCIONES SAS                     ║
╠══════════════════════════════════════════════════════════════╣
║ Cliente: EMPRESA EJEMPLO SAS                                 ║
║ NIT: 900.123.456-7                                           ║
║ Fecha: 21 de Octubre de 2025                                 ║
╠══════════════════════════════════════════════════════════════╣
║ DESCRIPCIÓN                           VALOR       FRECUENCIA ║
╠══════════════════════════════════════════════════════════════╣
║ Membresía PRO                      $500.000         Mensual  ║
║   - Descuento 15% (PROMO2025)     -$75.000        (Rojo)    ║
║ Plan Premium                       $300.000         Mensual  ║
║ Software Contable                $1.200.000         Anual    ║
║ Software Administrativo            $800.000         Anual    ║
║ Comandero POS                      $150.000         Mensual  ║
╠══════════════════════════════════════════════════════════════╣
║ SUBTOTAL                         $2.875.000                  ║
║ IVA (19%)                          $546.250        (Azul)    ║
╠══════════════════════════════════════════════════════════════╣
║ TOTAL                            $3.421.250                  ║
╠══════════════════════════════════════════════════════════════╣
║ Total en Letras: TRES MILLONES CUATROCIENTOS VEINTIUN       ║
║                  MIL DOSCIENTOS CINCUENTA PESOS M/CTE        ║
╚══════════════════════════════════════════════════════════════╝

Cobro Mensual: $875.000 (IVA incluido)
Cobro Anual: $2.000.000 (IVA incluido)

Válida por 15 días a partir de la fecha de emisión.
```

### **Reglas de Cálculo:**

1. **Colores:**
   - Descuentos en **rojo** (valor negativo)
   - IVA en **azul** (19%)
   - Total en **negrita**

2. **Líneas Alternadas:**
   - Fondo gris claro/blanco para mejor lectura

3. **Formato de Moneda:**
   - Pesos colombianos ($)
   - Separador de miles (punto)
   - Sin decimales

4. **Frecuencia de Cobro:**
   - **Mensual:** Membresía + Planes + Servicios recurrentes
   - **Anual:** Software (licencias anuales)

---

## 🔐 **SEGURIDAD Y AUDITORÍA**

### **Log de Auditoría:**

```
Tabla: audit_logs
├── id
├── user_id (quien hizo la acción)
├── action (CREATE, UPDATE, DELETE, APPROVE, REJECT, etc.)
├── entity_type (USER, QUOTATION, PAYMENT, PROJECT, etc.)
├── entity_id
├── changes (JSON con valores anteriores y nuevos)
├── reason (motivo del cambio)
├── ip_address
├── user_agent
├── created_at
└── metadata (JSON con información adicional)
```

### **Acciones que se Auditan:**

- Creación de usuarios
- Aprobación de usuarios
- Cambios de rol
- Cambios de membresía
- Creación de cotizaciones
- Modificación de cotizaciones
- Aprobación de cotizaciones
- Autorización de cotizaciones
- Pagos recibidos
- Verificación de comprobantes
- Creación de proyectos
- Cambios de estado
- Aplicación de descuentos
- Autorizaciones especiales

---

## 🚀 **PLAN DE IMPLEMENTACIÓN**

### **FASE 1: FUNDAMENTOS (Semanas 1-2)**

✅ **Completado:**

- [x] Autenticación (Login/Register)
- [x] Roles básicos
- [x] Middleware de autorización
- [x] Dashboard básico

🔨 **Por hacer:**

- [ ] Finalizar sistema de roles y permisos
- [ ] Implementar vistas específicas por rol
- [ ] Sistema de notificaciones básico

---

### **FASE 2: COTIZACIONES Y LANDING PAGE (Semanas 3-4)**

- [ ] Refactorizar flujo de cotización en landing page
- [ ] Formulario de registro completo (nueva página)
- [ ] Generación automática de cotizaciones
- [ ] Vista "Pago en Línea" en landing page
- [ ] Avatar de usuario autenticado en landing page
- [ ] Estados de cotización
- [ ] Liquidación de cotizaciones (formato especificado)
- [ ] Generación de PDF de cotización
- [ ] Módulo de aprobación de asesores
- [ ] Modificación de cotizaciones por asesores

---

### **FASE 3: SISTEMA DE PAGOS (Semanas 5-6)**

- [ ] Integración con Mercado Pago
- [ ] Checkout en landing page
- [ ] Sistema de pago externo (upload de comprobantes)
- [ ] Verificación de pagos por Contabilidad
- [ ] Generación automática de CxC mensual
- [ ] Vista de pagos para clientes
- [ ] Vista de gestión de pagos para administradores

---

### **FASE 4: AUTORIZACIÓN Y PIN (Semana 7)**

- [ ] Sistema de envío de PIN (email + WhatsApp)
- [ ] Validación de PIN
- [ ] Expiración de PIN (tiempo límite)
- [ ] Límite de intentos
- [ ] Cambio de estado a AUTORIZADA

---

### **FASE 5: DOCUMENTACIÓN Y PROYECTOS (Semanas 8-9)**

- [ ] Sistema de carga de documentos legales
- [ ] Validación de documentos por admin
- [ ] Generación automática de proyectos
- [ ] Asignación de gestores de proyecto
- [ ] Plan de ejecución
- [ ] Cronograma de proyecto
- [ ] Acta de entrega

---

### **FASE 6: GESTIÓN DE ASESORES (Semana 10)**

- [ ] Módulo de registro de asesores
- [ ] Asignación de clientes a asesores
- [ ] Panel de métricas de asesores
- [ ] Sistema de comisiones
- [ ] Notificaciones a asesores

---

### **FASE 7: ADMINISTRACIÓN AVANZADA (Semanas 11-12)**

- [ ] Gestión de productos y membresías
- [ ] Códigos de descuento
- [ ] Autorizaciones especiales (cambio de membresía)
- [ ] Reportes y estadísticas
- [ ] Dashboard ejecutivo
- [ ] Log de auditoría completo

---

### **FASE 8: NOTIFICACIONES Y COMUNICACIÓN (Semana 13)**

- [ ] Sistema de notificaciones in-app
- [ ] Plantillas de email
- [ ] Integración con WhatsApp (futuro)
- [ ] Notificaciones push (opcional)

---

### **FASE 9: FACTURACIÓN ELECTRÓNICA (Semana 14)**

- [ ] Integración con API de DIAN
- [ ] Generación de factura electrónica
- [ ] Consecutivos de facturación
- [ ] Envío automático de facturas

---

### **FASE 10: TESTING Y AJUSTES (Semanas 15-16)**

- [ ] Testing end-to-end de todos los flujos
- [ ] Validación de permisos por rol
- [ ] Pruebas de carga
- [ ] Ajustes de UI/UX
- [ ] Optimización de rendimiento
- [ ] Corrección de bugs

---

## 📝 **RESUMEN DE CAMBIOS CRÍTICOS**

### **🔴 CAMBIOS INMEDIATOS NECESARIOS:**

1. **Landing Page:**
   - ✅ Botón "Cotizar" → Redirige a **nueva página** de registro (NO modal)
   - ✅ Formulario de registro **completo** (persona natural/jurídica)
   - ✅ Generación **automática** de cotización al registrarse
   - ✅ Avatar aparece en header tras registro
   - ✅ Nuevo menú "Pago en Línea" (solo usuarios autenticados)

2. **Login:**
   - ✅ **Eliminar opción de registro** desde login
   - ✅ Login solo para usuarios ya aprobados

3. **Flujo de Aprobación:**
   - ✅ Usuario se registra → Estado: PENDIENTE
   - ✅ Asesor/Admin aprueba → Usuario accede al dashboard
   - ✅ Cotización Estado: ABIERTA → Asesor aprueba → POR_AUTORIZAR

4. **Persistencia:**
   - ✅ Implementar auto-guardado de cotizaciones
   - ✅ LocalStorage para datos temporales
   - ✅ Recuperación de sesión al volver

---

## 🎯 **PRÓXIMOS PASOS INMEDIATOS**

### **1. Validación con el Cliente:**

- [ ] Revisar este documento completo
- [ ] Confirmar flujos y estados
- [ ] Aprobar diseño de vistas
- [ ] Definir prioridades

### **2. Diseño UI/UX:**

- [ ] Wireframes de cada vista por rol
- [ ] Prototipo interactivo
- [ ] Diseño de componentes
- [ ] Guía de estilos

### **3. Implementación:**

- [ ] Seguir plan de fases
- [ ] Testing continuo
- [ ] Documentación técnica
- [ ] Capacitación de usuarios

---

## 📚 **DOCUMENTOS DE REFERENCIA**

- [x] Especificaciones del cliente (incluidas en este documento)
- [ ] Wireframes y mockups (por crear)
- [ ] Diagramas de flujo (por crear)
- [ ] Documentación técnica API (por actualizar)
- [ ] Manual de usuario (por crear)

---

## ✅ **CHECKLIST DE VALIDACIÓN**

### **Funcionalidades Críticas:**

- [ ] Usuario se registra desde landing page (nueva página)
- [ ] Cotización se genera automáticamente
- [ ] Asesor aprueba usuario → acceso al dashboard
- [ ] Usuario ve sus cotizaciones en "Pago en Línea"
- [ ] Usuario autoriza cotización con PIN
- [ ] Usuario paga con Mercado Pago
- [ ] Sistema genera proyecto automáticamente
- [ ] Notificaciones funcionan en todos los puntos

### **Seguridad:**

- [ ] Permisos por rol funcionan correctamente
- [ ] Middleware protege rutas sensibles
- [ ] Logs de auditoría registran acciones críticas
- [ ] Datos sensibles están encriptados

### **UX/UI:**

- [ ] Avatar aparece tras registro
- [ ] Menú "Pago en Línea" solo para autenticados
- [ ] Estados visuales claros (badges de colores)
- [ ] Formularios con validación en tiempo real
- [ ] Mensajes de error/éxito claros

---

**Fecha de creación:** 21 de Octubre de 2025  
**Versión:** 1.0  
**Estado:** Documento de trabajo - Pendiente validación del cliente

---

## ✅ **RESPUESTAS CONFIRMADAS DEL CLIENTE**

### **1. Asignación de Asesores:**

- **Método A:** Asesor **toma la cotización** del listado de clientes
- **Método B:** Admin **asigna manualmente** un asesor específico
- Los asesores ven un **listado de clientes con sus cotizaciones y estados**

### **2. Tiempo de Aprobación:**

- ⏰ **Máximo 24 horas** para que el asesor apruebe una cotización
- Si no aprueba en 24h → Estado: **EXPIRADA** (requiere acción admin)

### **3. Sistema de PIN:**

- 🔐 PIN **tiene expiración** (tiempo por definir: ¿15 minutos?)
- 🔢 **Máximo 3 intentos** de ingreso
- Si falla 3 veces → Bloqueo temporal, requiere solicitar nuevo PIN

### **4. Mercado Pago:**

- 💳 Solo para **pagos únicos** (NO suscripciones)
- Las CxC mensuales se pagan individualmente cada mes
- No se usa la funcionalidad de suscripciones recurrentes de Mercado Pago

---

## ✅ **TODAS LAS CONFIRMACIONES FINALES DEL CLIENTE**

### **1. Cambio de Plan/Membresía: ✅ SÍ PERMITIDO**

- Cliente puede solicitar cambio de plan/membresía
- Requiere autorización de ADM1, ADM2 o CEO
- Ajuste de precio desde el próximo mes (NO prorrateado)
- Se registra en historial

### **2. Periodo de Gracia: ❌ NO HAY**

- Pago vencido = Acceso suspendido inmediatamente
- Sin periodo de gracia
- Reactivación: Pago + acción manual del admin

### **3. Múltiples Membresías: ❌ NO PERMITIDO**

- Un cliente = Una membresía activa
- No puede tener PRO + PLUS simultáneamente
- Para más servicios → Cambiar a membresía superior

### **4. Diferencia ADM1/ADM2 y CEOs: ⚖️ MISMOS PERMISOS**

- ADM1 = ADM2 (mismas funciones técnicas)
- CEO1 = CEO2 = CEO3 = CEOM (mismas funciones técnicas)
- Diferencia: Jerárquica/organizacional, no técnica
- CEO = Dueño de la compañía

### **5. Asesores ASIN vs ASEX: ⚖️ MISMOS PERMISOS**

- **ASIN (Interno):** Empleado directo (salario + comisiones)
- **ASEX (Externo):** Independiente (solo comisiones)
- En el sistema: Mismas capacidades y permisos
- Diferencia: Solo para cálculo de comisiones

### **6. Reasignación de Asesor: ✅ SÍ PERMITIDO**

- Cliente puede solicitar cambio
- Admin puede reasignar en cualquier momento
- Sin límite de reasignaciones
- Se registra en auditoría

### **7. Límite de Cotizaciones: ✅ MÁXIMO 3 ACTIVAS**

- Un cliente = Máximo 3 cotizaciones activas
- Estados "activos": ABIERTA, ASIGNADA, POR_AUTORIZAR, AUTORIZADA
- Si intenta crear más → Sistema bloquea

### **8. Notificaciones a Asesores: ✅ SISTEMA COMPLETO**

- Email en tiempo real (nueva cotización)
- Dashboard in-app con badges
- Recordatorios: 18h sin asignar, 6h antes de expirar

### **9. Expiración del PIN: ✅ 15 MINUTOS**

- Tiempo: 15 minutos
- Intentos: 3 máximo
- Bloqueo temporal tras 3 intentos
- Puede solicitar nuevo PIN sin límite

### **10. Escalamiento tras Expiración: ✅ SISTEMA DE 2 NIVELES**

- **Nivel 1 (24h):** Asesor → si no aprueba → EXPIRADA → Notifica ADM
- **Nivel 2 (24h):** ADM → si no resuelve → Notifica CEO
- **Total:** 48 horas máximo sin resolución
- CEO debe resolver obligatoriamente

---

**¡Este documento es la base completa para el desarrollo del sistema Amaxoft!** 🚀

¿Qué parte quieres que profundice o modifique?
