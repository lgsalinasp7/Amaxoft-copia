# ⏰ SISTEMA DE ESCALAMIENTO DE COTIZACIONES

## Control de Tiempo y Alertas - Amaxoft

**Versión:** 1.0  
**Fecha:** 21 de Octubre de 2025  
**Estado:** ✅ Confirmado con Cliente

---

## 🎯 **OBJETIVO**

Garantizar que **ninguna cotización quede sin atención** mediante un sistema de escalamiento automático de 2 niveles con notificaciones progresivas.

---

## ⏱️ **LÍNEA DE TIEMPO COMPLETA**

```
HORA 0: Cliente se registra
├── Cotización creada: ABIERTA
├── Aparece en "Cotizaciones Disponibles"
└── ✉️ Notificación: Área Comercial

HORA 6: Primera alerta (sin asignar)
├── Estado: ABIERTA (sin asesor)
├── Alerta visual: 🟡 AMARILLO
└── ✉️ Email recordatorio: Asesores disponibles

HORA 18: Segunda alerta (urgente)
├── Estado: ABIERTA (sin asesor)
├── Alerta visual: 🔴 ROJO URGENTE
└── ✉️ Email urgente: Admin + Asesores

─────────────────────────────────────────────────────────────

HORA X: Asesor toma cotización o Admin asigna
├── Estado: ASIGNADA
├── ⏰ TIMER DE 24H INICIA AQUÍ
├── Alerta visual: 🟢 VERDE
└── ✉️ Notificaciones: Asesor + Cliente

─────────────────────────────────────────────────────────────

NIVEL 1: ASESOR (24 HORAS)
─────────────────────────────────────────────────────────────

HORA +12: Estado normal
├── Tiempo restante: 12 horas
├── Alerta visual: 🟢 VERDE
└── Sin notificaciones adicionales

HORA +18: Atención requerida
├── Tiempo restante: 6 horas
├── Alerta visual: 🟡 AMARILLO
└── ✉️ Email recordatorio: Asesor

HORA +22: Urgente
├── Tiempo restante: 2 horas
├── Alerta visual: 🔴 ROJO PARPADEANTE
└── ✉️ Email urgente: Asesor + Notificación push

HORA +24: EXPIRADA (Nivel 1)
├── Estado: EXPIRADA
├── Alerta visual: ⛔ EXPIRADA
├── ✉️ Notificaciones:
│   ├── ADM1/ADM2 (Email + Dashboard)
│   ├── Asesor (Email de advertencia)
│   └── CEO (Dashboard - Info)
└── Escalamiento automático a NIVEL 2

─────────────────────────────────────────────────────────────

NIVEL 2: ADMINISTRADOR (24 HORAS ADICIONALES)
─────────────────────────────────────────────────────────────

HORA +24 a +36: Admin debe resolver
├── Panel "Cotizaciones Expiradas" destacado
├── Contador: Tiempo desde expiración
├── Alerta visual: 🟡 AMARILLO
└── ✉️ Recordatorios cada 6 horas

HORA +42: Escalamiento a CEO
├── Quedan 6 horas para límite
├── Alerta visual: 🔴 ROJO CRÍTICO
└── ✉️ Email urgente: CEO

HORA +48: CRÍTICO (Nivel 2 expirado)
├── 48h desde asignación (24h asesor + 24h admin)
├── Alerta visual: ⛔ CRÍTICO - ACCIÓN INMEDIATA
├── ✉️ Notificaciones:
│   ├── CEO (Email + SMS)
│   ├── Admin (Alerta crítica)
│   └── Dashboard: Banner rojo superior
└── CEO DEBE RESOLVER OBLIGATORIAMENTE

─────────────────────────────────────────────────────────────
```

---

## 🎨 **ALERTAS VISUALES POR TIEMPO**

### **🟢 VERDE - Todo Normal**

```
┌─────────────────────────────────────────────────┐
│  ✅ Cotización COT-12345                       │
│  Cliente: Empresa ABC                          │
│  Asesor: Juan Pérez                            │
│                                                 │
│  ⏰ Tiempo restante: 18h 30min                 │
│  Estado: 🟢 NORMAL - Sin urgencia             │
│                                                 │
│  [Ver Detalle]  [Aprobar]  [Modificar]        │
└─────────────────────────────────────────────────┘

Condiciones: > 12 horas restantes
```

### **🟡 AMARILLO - Atención Requerida**

```
┌─────────────────────────────────────────────────┐
│  ⚠️ Cotización COT-12345                       │
│  Cliente: Empresa ABC                          │
│  Asesor: Juan Pérez                            │
│                                                 │
│  ⏰ Tiempo restante: 8h 45min                  │
│  Estado: 🟡 ATENCIÓN - Actuar pronto          │
│                                                 │
│  [📧 Recordar Asesor]  [Aprobar]  [Reasignar] │
└─────────────────────────────────────────────────┘

Condiciones: 6-12 horas restantes
```

### **🔴 ROJO - Urgente**

```
┌─────────────────────────────────────────────────┐
│  🚨 Cotización COT-12345  [PARPADEANDO]       │
│  Cliente: Empresa ABC                          │
│  Asesor: Juan Pérez                            │
│                                                 │
│  ⏰ Tiempo restante: 3h 12min ⚠️              │
│  Estado: 🔴 URGENTE - ¡Actuar YA!            │
│                                                 │
│  [🔔 Llamar Asesor]  [✅ Aprobar Manual]      │
│  [🔄 Reasignar Urgente]                        │
└─────────────────────────────────────────────────┘

Condiciones: < 6 horas restantes
```

### **⛔ EXPIRADA - Nivel 1 (Admin debe resolver)**

```
┌─────────────────────────────────────────────────┐
│  ⛔ Cotización COT-12345  [EXPIRADA]          │
│  Cliente: Empresa ABC                          │
│  Asesor: Juan Pérez (no actuó en 24h)         │
│                                                 │
│  ⏰ Expiró hace: 2 horas                       │
│  Estado: ⛔ EXPIRADA - Admin debe resolver    │
│                                                 │
│  Acciones Disponibles (Solo Admin):           │
│  [🔄 Reasignar]  [⏰ Extender 24h]            │
│  [✅ Aprobar Manual]  [❌ Cerrar]             │
└─────────────────────────────────────────────────┘

Condiciones: > 24 horas desde asignación
```

### **🔥 CRÍTICA - Nivel 2 (CEO debe resolver)**

```
┌─────────────────────────────────────────────────┐
│  🔥 Cotización COT-12345  [CRÍTICA]  🔥       │
│  Cliente: Empresa ABC                          │
│  Asesor: Juan Pérez → Admin: No resolvió      │
│                                                 │
│  ⏰ Sin resolver hace: 50 horas (>48h límite) │
│  Estado: 🔥 CRÍTICA - CEO debe actuar         │
│                                                 │
│  ⚠️ ESTA COTIZACIÓN SUPERÓ TODOS LOS LÍMITES  │
│                                                 │
│  Acciones CEO (Obligatorias):                  │
│  [✅ Aprobar y Asignar]  [❌ Cerrar]          │
│  [📞 Contactar Cliente Directamente]           │
└─────────────────────────────────────────────────┘

Condiciones: > 48 horas sin resolución
```

---

## 📧 **SISTEMA DE NOTIFICACIONES**

### **Nivel 1: Asesor (0-24h)**

#### **Al Asignar (Hora 0):**

```
Para: asesor@amaxoft.com
Asunto: Nueva cotización asignada - Empresa ABC

Hola Juan,

Se te ha asignado una nueva cotización:

📋 Cotización: COT-12345
🏢 Cliente: Empresa ABC
💰 Valor: $3.421.250
⏰ Tienes 24 horas para aprobar

[VER COTIZACIÓN]  [APROBAR AHORA]

---
Sistema Amaxoft
```

#### **A las 18 horas (6h restantes):**

```
Para: asesor@amaxoft.com
Asunto: ⚠️ Recordatorio: Cotización expira en 6 horas

Hola Juan,

Te quedan 6 horas para aprobar la cotización COT-12345

⏰ Tiempo restante: 6 horas
🏢 Cliente: Empresa ABC
💰 Valor: $3.421.250

⚠️ Si no apruebas en las próximas 6 horas, se escalará al administrador.

[APROBAR AHORA]  [CONTACTAR CLIENTE]

---
Sistema Amaxoft
```

#### **A las 22 horas (2h restantes):**

```
Para: asesor@amaxoft.com
Asunto: 🚨 URGENTE: Cotización expira en 2 horas

Hola Juan,

⚠️ SOLO QUEDAN 2 HORAS ⚠️

📋 Cotización: COT-12345
🏢 Cliente: Empresa ABC
⏰ Expira a las: 10:00 AM

🚨 Esta cotización se escalará al administrador si no actúas YA.

[APROBAR INMEDIATAMENTE]

---
Sistema Amaxoft
```

---

### **Nivel 2: Administrador (24-48h)**

#### **A las 24 horas (Expiración Nivel 1):**

```
Para: admin@amaxoft.com
Asunto: ⛔ Cotización EXPIRADA requiere tu intervención

Hola Admin,

La cotización COT-12345 ha EXPIRADO sin ser aprobada por el asesor.

📋 Cotización: COT-12345
🏢 Cliente: Empresa ABC
👤 Asesor: Juan Pérez (no actuó en 24h)
💰 Valor: $3.421.250
⏰ Expiró hace: 0 horas

Acciones disponibles:
- Reasignar a otro asesor
- Extender plazo 24h más
- Aprobar manualmente
- Cerrar/Desestimar

[RESOLVER AHORA]  [VER PANEL DE EXPIRADAS]

---
Sistema Amaxoft
```

#### **A las 42 horas (6h antes del límite):**

```
Para: admin@amaxoft.com, ceo@amaxoft.com
Asunto: 🔴 URGENTE: Cotización sin resolver hace 18 horas

Hola,

⚠️ La cotización COT-12345 lleva 18 horas EXPIRADA sin resolución.

📋 Cotización: COT-12345
🏢 Cliente: Empresa ABC
👤 Asesor original: Juan Pérez
⏰ Tiempo sin resolver: 18 horas
⏰ Tiempo antes de escalamiento a CEO: 6 horas

🚨 Si no se resuelve en las próximas 6 horas, se escalará como CRÍTICA al CEO.

[RESOLVER INMEDIATAMENTE]

---
Sistema Amaxoft
```

---

### **Nivel 3: CEO (>48h)**

#### **A las 48 horas (Escalamiento Crítico):**

```
Para: ceo@amaxoft.com
Asunto: 🔥 CRÍTICO: Cotización sin resolver hace 48 horas

[Estimado CEO],

🔥 SITUACIÓN CRÍTICA 🔥

Una cotización ha superado TODOS los límites de tiempo y requiere tu intervención INMEDIATA.

📋 Cotización: COT-12345
🏢 Cliente: Empresa ABC
💰 Valor: $3.421.250
👤 Asesor: Juan Pérez (expiró en 24h)
👤 Admin: No resolvió en 24h adicionales
⏰ Total sin resolver: 48 horas

⚠️ EL CLIENTE ESTÁ ESPERANDO HACE 48 HORAS ⚠️

Esta situación requiere tu atención INMEDIATA:
1. Aprobar y asignar personalmente
2. Contactar al cliente directamente
3. Cerrar si no es viable

[RESOLVER AHORA - ACCIÓN OBLIGATORIA]

---
Sistema Amaxoft - Alerta Crítica
```

---

## 🎛️ **PANEL DE CONTROL PARA ADMINISTRADORES**

### **Dashboard Admin - KPI Destacados:**

```
┌─────────────────────────────────────────────────────────────┐
│  📊 ESTADO DE COTIZACIONES - Vista Administrador           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────┐  ┌──────────────────┐               │
│  │ 🟢 Normales      │  │ 🟡 Atención      │               │
│  │    45            │  │    12            │               │
│  │ (<12h restantes) │  │ (6-12h restantes)│               │
│  └──────────────────┘  └──────────────────┘               │
│                                                              │
│  ┌──────────────────┐  ┌──────────────────┐               │
│  │ 🔴 Urgentes      │  │ ⛔ Expiradas     │               │
│  │    8             │  │    3   🔴        │               │
│  │ (<6h restantes)  │  │ (>24h sin aprobar)│               │
│  └──────────────────┘  └──────────────────┘               │
│                                                              │
│  ┌──────────────────────────────────────────┐              │
│  │ 🔥 CRÍTICAS (>48h)                      │              │
│  │    1   ⚠️ REQUIERE ATENCIÓN CEO         │              │
│  │                                           │              │
│  │ [VER COTIZACIÓN CRÍTICA]                 │              │
│  └──────────────────────────────────────────┘              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### **Tab "Cotizaciones Expiradas":**

```
┌──────────────────────────────────────────────────────────────┐
│  ⛔ COTIZACIONES EXPIRADAS - Requieren Intervención         │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  ⚠️ 3 cotizaciones requieren tu atención                   │
│                                                              │
│  ID       Cliente     Asesor    Expiró    Tiempo           │
│  ───────────────────────────────────────────────────────── │
│  COT-001  Emp A       Juan P.   10:00am   2h  🟡          │
│  COT-002  Emp B       María L.  09:00am   3h  🟡          │
│  COT-003  Emp C       Carlos R. 08:00am   4h  🟡          │
│                                                              │
│  Acciones:                                                  │
│  [Resolver Todo]  [Reasignar Masivo]  [Exportar Reporte]  │
│                                                              │
└──────────────────────────────────────────────────────────────┘

Por cada cotización:
┌─────────────────────────────────────────────┐
│  ⛔ COT-001                                 │
│  Cliente: Empresa A                         │
│  Asesor: Juan Pérez (sin acción en 24h)    │
│  Valor: $2.5M                               │
│  Expiró: Hace 2 horas                       │
│                                             │
│  [🔄 Reasignar]  [⏰ Extender]             │
│  [✅ Aprobar]    [❌ Cerrar]               │
└─────────────────────────────────────────────┘
```

---

## 📊 **MÉTRICAS Y REPORTES**

### **Dashboard Ejecutivo (CEO):**

```
┌─────────────────────────────────────────────────────────────┐
│  📈 MÉTRICAS DE GESTIÓN DE COTIZACIONES                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Tiempo Promedio de Aprobación:                            │
│  ▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░  12.5 horas (de 24h) ✅           │
│                                                              │
│  Tasa de Expiración:                                        │
│  ▓▓░░░░░░░░░░░░░░░░░░  8% (Meta: <10%) ✅                │
│                                                              │
│  Escalamientos a Admin:                                     │
│  ▓▓▓░░░░░░░░░░░░░░░░░  15% (Meta: <20%) ✅               │
│                                                              │
│  Escalamientos Críticos (CEO):                             │
│  ▓░░░░░░░░░░░░░░░░░░░  2% (Meta: <5%) ✅                 │
│                                                              │
└─────────────────────────────────────────────────────────────┘

Asesores con más expiraciones (último mes):
1. Carlos Ruiz - 8 expiraciones ⚠️
2. Juan Pérez - 5 expiraciones ⚠️
3. María López - 2 expiraciones ✅
```

---

## 🔧 **IMPLEMENTACIÓN TÉCNICA**

### **CRON Jobs Necesarios:**

```javascript
// 1. Actualizar estados de cotizaciones (cada 5 minutos)
cron.schedule("*/5 * * * *", async () => {
  await checkQuotationTimeouts();
});

// 2. Enviar notificaciones de 6h restantes (cada hora)
cron.schedule("0 * * * *", async () => {
  await sendSixHourReminders();
});

// 3. Enviar notificaciones de 2h restantes (cada 30 min)
cron.schedule("*/30 * * * *", async () => {
  await sendTwoHourUrgentAlerts();
});

// 4. Marcar como EXPIRADA (cada 10 minutos)
cron.schedule("*/10 * * * *", async () => {
  await markExpiredQuotations();
});

// 5. Escalar a CEO (cada hora)
cron.schedule("0 * * * *", async () => {
  await escalateToCEO();
});

// 6. Reporte diario de métricas (9:00 AM)
cron.schedule("0 9 * * *", async () => {
  await sendDailyMetricsReport();
});
```

### **Estados en Base de Datos:**

```typescript
// Tabla: quotations
{
  id: string;
  status: QuotationStatus; // ABIERTA, ASIGNADA, EXPIRADA, etc.
  assigned_at: DateTime | null; // Cuando se asignó el asesor
  expires_at: DateTime | null; // assigned_at + 24 horas
  escalation_level: number; // 0: Sin escalar, 1: Admin, 2: CEO
  escalated_at: DateTime | null; // Cuando se escaló
  // ...
}

// Tabla: quotation_notifications
{
  id: string;
  quotation_id: string;
  notification_type: string; // 'ASSIGNMENT', 'REMINDER_6H', 'URGENT_2H', 'EXPIRED', 'CRITICAL'
  sent_to: string; // Email del destinatario
  sent_at: DateTime;
  read_at: DateTime | null;
}
```

---

## ✅ **CHECKLIST DE VALIDACIÓN**

### **Para Desarrolladores:**

- [ ] CRON jobs configurados y funcionando
- [ ] Notificaciones por email operativas
- [ ] Notificaciones in-app con badges
- [ ] Estados visuales implementados (colores)
- [ ] Panel de cotizaciones expiradas
- [ ] Métricas en dashboard ejecutivo
- [ ] Logs de auditoría completos

### **Para QA:**

- [ ] Crear cotización y asignar asesor
- [ ] Verificar countdown de 24h funciona
- [ ] Verificar colores cambian correctamente (verde → amarillo → rojo)
- [ ] Dejar expirar y verificar estado EXPIRADA
- [ ] Verificar notificaciones llegan a tiempo
- [ ] Verificar escalamiento a admin funciona
- [ ] Dejar 48h sin resolver y verificar escalamiento a CEO
- [ ] Verificar acciones de admin (reasignar, extender, aprobar, cerrar)

---

**📅 Última actualización:** 21 de Octubre de 2025  
**✅ Estado:** Confirmado con cliente - Listo para implementación  
**👨‍💻 Responsable:** Equipo de Desarrollo Amaxoft
