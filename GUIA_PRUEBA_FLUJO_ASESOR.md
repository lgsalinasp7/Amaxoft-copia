# Guía de Prueba - Flujo de Asesor

## 📋 Resumen

Esta guía te ayudará a probar el flujo completo de un asesor en el sistema, desde el acceso al dashboard hasta la gestión de cotizaciones.

---

## ✅ Estado Actual del Sistema

### **Acceso al Dashboard**

- ✅ Los asesores (`ASIN`, `ASEX`) tienen acceso al dashboard
- ✅ El middleware permite acceso automático (no requieren `hasCompletedPurchase`)
- ✅ Pueden ver el menú "Cotizaciones" en el sidebar

### **Vista de Cotizaciones para Asesores**

- ✅ Los asesores ven automáticamente:
  - **Sus cotizaciones asignadas** (todas las que tienen asignadas)
  - **Cotizaciones disponibles** (estado `OPEN` sin asignar)
- ✅ Los administradores ven TODAS las cotizaciones

### **Acciones Disponibles para Asesores**

- ✅ **Tomar cotización** (cotizaciones `OPEN`)
- ✅ **Contactar cliente** (cotizaciones `ASSIGNED` a ellos)
- ✅ **Generar PIN** (cotizaciones `PENDING_AUTHORIZATION` asignadas a ellos)
- ✅ **Confirmar pago** (cotizaciones `AUTHORIZED` asignadas a ellos)
- ✅ **Cerrar cotización** (cotizaciones `PAID` asignadas a ellos)

---

## 🧪 Pasos para Probar el Flujo de Asesor

### **Paso 1: Verificar Usuario Asesor en Base de Datos**

Los usuarios asesores se crean desde el módulo de **Clientes** en el dashboard (como administrador).

**Opciones:**

#### **Opción A: Crear Asesor desde Dashboard (Recomendado)**

1. Inicia sesión como administrador (`admin.general@amaxoft.com`)
2. Ve a **Dashboard → Clientes**
3. Haz clic en **"Crear Usuario"**
4. Completa el formulario:
   - **Nombre**: "Juan Asesor"
   - **Email**: "asesor1@amaxoft.com"
   - **Teléfono**: "3001234567"
   - **Rol**: `ASIN` (Asesor Interno) o `ASEX` (Asesor Externo)
   - **Password**: Genera automático o ingresa manualmente
   - **Estado**: Activo ✅
5. Guarda el usuario

#### **Opción B: Usar Asesores del Seed**

Si ejecutaste el seed (`npm run db:seed`), ya tienes 5 asesores creados con contraseñas:

**Asesores Internos (ASIN):**

1. **Email**: `sofia.ramirez@amaxoft.com` | **Password**: `password123` | **ID**: `ASIN-000001`
2. **Email**: `miguel.rojas@amaxoft.com` | **Password**: `password123` | **ID**: `ASIN-000002`
3. **Email**: `valentina.castro@amaxoft.com` | **Password**: `password123` | **ID**: `ASIN-000003`

**Asesores Externos (ASEX):** 4. **Email**: `roberto.mendoza@freelance.com` | **Password**: `password123` | **ID**: `ASEX-000001` 5. **Email**: `carolina.vargas@retail.com` | **Password**: `password123` | **ID**: `ASEX-000002`

**Todos tienen:**

- ✅ Perfil de `Advisor` creado automáticamente
- ✅ Contraseña configurada (`password123`)
- ✅ `isActive = true`
- ✅ `hasCompletedPurchase = true` (acceso al dashboard)

---

### **Paso 2: Iniciar Sesión como Asesor**

1. Ve a `/login`
2. Ingresa las credenciales del asesor:
   - **Email**: El email del asesor creado
   - **Password**: La contraseña configurada
3. Deberías ser redirigido automáticamente al dashboard

**Verificación:**

- ✅ Debes ver el sidebar con el menú "Cotizaciones"
- ✅ Tu nombre y rol deben aparecer en el header
- ✅ No deberías ver el menú "Productos" (solo para admins)

---

### **Paso 3: Ver Cotizaciones como Asesor**

1. Haz clic en **"Cotizaciones"** en el sidebar
2. Deberías ver:
   - **Cotizaciones asignadas a ti** (si las hay)
   - **Cotizaciones disponibles** (estado `OPEN` sin asignar)

**Lo que NO deberías ver:**

- ❌ Cotizaciones asignadas a otros asesores
- ❌ Cotizaciones en estados avanzados que no te corresponden

---

### **Paso 4: Tomar una Cotización Disponible**

1. Busca una cotización con estado **"Abierta"** (`OPEN`)
2. Haz clic en el botón de acción **"Tomar cotización"** (icono de mensaje)
3. Deberías ver un mensaje de éxito
4. La cotización debería cambiar a estado **"Asignada"** (`ASSIGNED`)
5. Ahora deberías ver acciones adicionales:
   - **Contactar cliente**
   - **Iniciar negociación**

**Verificación:**

- ✅ La cotización aparece en "Mis Cotizaciones Asignadas"
- ✅ El estado cambió a "Asignada"
- ✅ Aparece un timer de 24 horas

---

### **Paso 5: Generar PIN de Autorización**

1. Con una cotización asignada a ti, haz clic en **"Generar PIN"**
2. Se abrirá un modal con el PIN de 6 dígitos
3. Puedes copiar el PIN
4. Haz clic en **"Enviar PIN al Cliente"** para enviarlo por email

**Verificación:**

- ✅ El PIN se genera correctamente
- ✅ El PIN tiene 6 dígitos
- ✅ Puedes copiarlo al portapapeles
- ✅ El email se envía al cliente

---

### **Paso 6: Confirmar Pago**

1. Cuando una cotización esté en estado **"Autorizada"** (`AUTHORIZED`)
2. Haz clic en **"Confirmar pago"**
3. Confirma la acción
4. La cotización debería cambiar a estado **"Pagada"** (`PAID`)

---

### **Paso 7: Cerrar Cotización**

1. Con una cotización en estado **"Pagada"** (`PAID`)
2. Haz clic en **"Cerrar cotización"**
3. Confirma la acción
4. La cotización debería cambiar a estado **"Cerrada"** (`CLOSED`)

---

## 🔍 Verificaciones Adicionales

### **Verificar Filtrado Automático**

1. Como **Administrador**, crea varias cotizaciones:
   - Algunas asignadas al asesor de prueba
   - Algunas sin asignar (OPEN)
   - Algunas asignadas a otro asesor

2. Como **Asesor**, verifica que solo ves:
   - ✅ Tus cotizaciones asignadas
   - ✅ Cotizaciones OPEN disponibles
   - ❌ NO ves cotizaciones de otros asesores

### **Verificar Acciones por Estado**

| Estado                         | Acción Disponible para Asesor             |
| ------------------------------ | ----------------------------------------- |
| `OPEN`                         | ✅ Tomar cotización                       |
| `ASSIGNED` (a ti)              | ✅ Contactar cliente, Iniciar negociación |
| `PENDING_AUTHORIZATION` (a ti) | ✅ Generar PIN, Enviar PIN                |
| `AUTHORIZED` (a ti)            | ✅ Confirmar pago                         |
| `PAID` (a ti)                  | ✅ Entregar credenciales, Cerrar          |
| `ASSIGNED` (a otro)            | ❌ No deberías verla                      |
| `CLOSED`                       | ✅ Ver historial (solo lectura)           |

---

## 🐛 Solución de Problemas

### **Problema: El asesor no puede acceder al dashboard**

**Solución:**

1. Verifica que el usuario tenga rol `ASIN` o `ASEX`
2. Verifica que `isActive = true` en la base de datos
3. Verifica que el token JWT incluya el rol correcto

### **Problema: El asesor ve todas las cotizaciones**

**Solución:**

1. Verifica que el usuario tenga perfil de `Advisor` en la tabla `advisors`
2. Verifica que el endpoint `/api/quotations` esté filtrando correctamente
3. Revisa los logs del servidor para ver qué filtros se están aplicando

### **Problema: No puedo tomar cotizaciones**

**Solución:**

1. Verifica que la cotización esté en estado `OPEN`
2. Verifica que no esté asignada a otro asesor
3. Verifica que tengas perfil de `Advisor` activo

### **Problema: No aparecen acciones en las cotizaciones**

**Solución:**

1. Verifica que la cotización esté asignada a ti (`advisorId` coincide con tu `advisor.id`)
2. Verifica que el estado de la cotización permita la acción
3. Revisa la consola del navegador para errores

---

## 📝 Checklist de Validación

### **Acceso y Autenticación**

- [ ] El asesor puede iniciar sesión
- [ ] El asesor accede al dashboard sin problemas
- [ ] El sidebar muestra las opciones correctas para asesor

### **Vista de Cotizaciones**

- [ ] El asesor ve solo sus cotizaciones asignadas + disponibles
- [ ] No ve cotizaciones de otros asesores
- [ ] Los filtros funcionan correctamente
- [ ] La búsqueda funciona

### **Acciones de Cotización**

- [ ] Puede tomar cotizaciones disponibles (`OPEN`)
- [ ] Puede contactar clientes de sus cotizaciones asignadas
- [ ] Puede generar PIN para cotizaciones en `PENDING_AUTHORIZATION`
- [ ] Puede confirmar pago para cotizaciones `AUTHORIZED`
- [ ] Puede cerrar cotizaciones `PAID`

### **Flujo Completo**

- [ ] Tomar cotización → Asignada correctamente
- [ ] Generar PIN → PIN generado y enviado
- [ ] Confirmar pago → Estado cambia a PAID
- [ ] Cerrar cotización → Estado cambia a CLOSED

---

## 🎯 Próximos Pasos

Una vez validado el flujo de asesor, puedes continuar con:

1. **Flujo de Cliente**: Validar que los clientes puedan ver sus cotizaciones
2. **Flujo de Administrador**: Validar asignación manual de cotizaciones
3. **Notificaciones**: Verificar que se envíen notificaciones cuando se asignan cotizaciones
4. **Timer de 24 horas**: Validar que el timer funcione correctamente

---

## 📞 Notas Importantes

- Los asesores **NO** pueden asignar cotizaciones a otros asesores (solo admins)
- Los asesores **NO** pueden ver todas las cotizaciones (solo las suyas + disponibles)
- Los asesores **NO** pueden desestimar cotizaciones (solo admins)
- Los asesores **SÍ** pueden tomar cotizaciones disponibles automáticamente
- Los asesores **SÍ** pueden gestionar el flujo completo de sus cotizaciones asignadas

---

**Última actualización**: 2025-12-04
