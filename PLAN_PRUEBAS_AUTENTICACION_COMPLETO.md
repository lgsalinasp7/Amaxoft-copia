# 🧪 Plan de Pruebas Completo - Autenticación y Flujos del Sistema

**Fecha de Creación**: 7 de Noviembre, 2025  
**Estado**: ✅ Base de Datos Poblada | ✅ Flujo de Registro Corregido  
**Herramientas**: Browser Manual + Prisma Studio + Postman/curl

---

## 📋 RESUMEN EJECUTIVO

Este documento proporciona un plan de pruebas **progresivo y completo** desde casos simples hasta complejos, validando:

- ✅ Autenticación (login/logout)
- ✅ Estados de usuario (sin compra, con compra)
- ✅ Protección del dashboard
- ✅ Flujos de cotización (con/sin membresía)
- ✅ Servicios opcionales
- ✅ Dashboard diferenciado por rol

---

## 🎯 FLUJO CORRECTO DEL SISTEMA

```
Usuario → Landing Page → Selecciona Membresía/Servicios →
Genera Cotización → [RegistrationModal si no autenticado] →
Cotización Generada → Asesor Asigna → Usuario Autoriza (PIN) →
Usuario Paga → Acceso al Dashboard
```

### ⚠️ IMPORTANTE

- ❌ **NO EXISTE** ruta `/register` directa
- ✅ **SOLO** registro a través del flujo de membresías
- ✅ **API endpoint** `/api/auth/register` se mantiene (usado por RegistrationModal)

---

## 🚀 PREPARACIÓN INICIAL

### 1. Base de Datos Poblada ✅

```bash
npm run db:seed-complete
```

**Resultado**:

- ✅ 17 usuarios creados (3 USST, 2 USPR, 2 USPL, 3 ASIN, 2 ASEX, 2 ADM, 3 CEO)
- ✅ 3 Membresías (BÁSICA, PRO, PLUS)
- ✅ 4 Planes de contrato
- ✅ 6 Productos
- ✅ 3 Cotizaciones de ejemplo

### 2. Servidor Corriendo

```bash
npm run dev
```

**Verificar**: `http://localhost:3000` responde

### 3. Prisma Studio (Opcional pero Recomendado)

```bash
npm run db:studio
```

**Abre**: `http://localhost:5555` para ver datos en tiempo real

---

## 📝 CREDENCIALES DE USUARIOS DE PRUEBA

**Password para TODOS**: `password123`

### Clientes (para pruebas básicas)

- `juan.perez@email.com` - USST (Estándar)
- `ana.martinez@laterraza.com` - USPR (Premium)
- `laura.sanchez@saludtotal.com` - USPL (Platinum)

### Asesores (para pruebas de asignación)

- `sofia.ramirez@amaxoft.com` - ASIN (Asesor Interno)
- `roberto.mendoza@freelance.com` - ASEX (Asesor Externo)

### Administradores (para pruebas admin)

- `admin.general@amaxoft.com` - ADM1 ⭐ RECOMENDADO

### CEO (para pruebas ejecutivas)

- `director.general@amaxoft.com` - CEO1 ⭐ RECOMENDADO

---

## 🧪 FASE 1: FUNDAMENTOS - Autenticación y Estados Básicos

### ✅ CASO 1.1: Usuario No Autenticado

**Objetivo**: Validar comportamiento sin sesión activa

**Pasos**:

1. Abrir navegador en modo incógnito
2. Ir a `http://localhost:3000/`
3. Verificar header

**✅ Resultado Esperado**:

- Solo botón "Iniciar Sesión" visible
- NO hay avatar de usuario
- NO hay opciones de "Dashboard" o "Pago en Línea"

**Prueba de protección**: 4. Intentar acceder directamente a `http://localhost:3000/dashboard`

**✅ Resultado Esperado**:

- Redirección automática a `/login`
- URL muestra `/login` o `/login?redirect=/dashboard`

---

### ✅ CASO 1.2: Ruta /register Bloqueada

**Objetivo**: Verificar que no existe acceso directo al registro

**Pasos**:

1. Intentar acceder a `http://localhost:3000/register`

**✅ Resultado Esperado**:

- Página 404 - "Página no encontrada"
- Link "Volver al inicio"

---

### ✅ CASO 1.3: Página de Términos y Políticas

**Objetivo**: Verificar que los enlaces fueron actualizados

**Pasos**:

1. Ir a `http://localhost:3000/terminos-condiciones`
2. Verificar botón "Volver"

**✅ Resultado Esperado**:

- Botón dice "Volver al inicio" (no "Volver al registro")
- Link va a `/` (no a `/register`)

**Repetir para**: `http://localhost:3000/politica-datos-personales`

---

### 🔥 CASO 1.4: Login con Usuario Existente SIN Compra

**Objetivo**: Validar login y redirección según estado de compra

**Credenciales**:

```
Email: juan.perez@email.com
Password: password123
```

**Pasos**:

1. Ir a `http://localhost:3000/login`
2. Ingresar email y contraseña
3. Click en "Iniciar Sesión"
4. Esperar respuesta

**✅ Resultado Esperado**:

- Login exitoso
- Toast de éxito: "¡Bienvenido de nuevo!"
- **REDIRIGIDO A**: `/` (landing page, NO al dashboard)
- Avatar visible en header
- Al hacer click en avatar, ver dropdown con:
  - Nombre: "Juan Pérez"
  - Email: juan.perez@email.com
  - Rol: "Usuario Estándar" (badge)
  - Opción: "Pago en Línea" ✅
  - NO opción: "Ir al Dashboard" ❌
  - Botón rojo al final: "Cerrar Sesión"

**Verificar en Base de Datos** (Prisma Studio):

```sql
-- Buscar usuario
SELECT * FROM "User" WHERE email = 'juan.perez@email.com';

-- Verificar:
hasCompletedPurchase = false ❌
purchaseDate = null
membershipId = null (o algún ID pero sin compra)
```

**Verificar en Navegador** (DevTools → Console):

```javascript
// Abrir Console (F12)
localStorage.getItem("accessToken"); // Debe tener un JWT
JSON.parse(localStorage.getItem("auth-storage")); // Ver estado completo
```

---

### 🔥 CASO 1.5: Protección del Dashboard - Usuario Sin Compra

**Objetivo**: Verificar middleware de protección

**Pre-requisito**: Estar logueado como `juan.perez@email.com`

**Pasos**:

1. Intentar acceder directamente a `http://localhost:3000/dashboard`
2. Observar lo que sucede

**✅ Resultado Esperado**:

- **NO** se carga el dashboard
- Redirección automática a `/`
- URL muestra: `/?message=complete-purchase&user=juan.perez@email.com`
- Mensaje visible en la página: "Para acceder al dashboard, completa tu proceso de compra en la sección 'Pago en Línea'"

---

### 🔥 CASO 1.6: Validaciones de Login - Casos Negativos

#### 1.6.1 Credenciales Incorrectas

**Pasos**:

1. Ir a `/login`
2. Email: `juan.perez@email.com`
3. Password: `contraseña_incorrecta`
4. Click "Iniciar Sesión"

**✅ Resultado Esperado**:

- Toast de error: "Error al iniciar sesión"
- Descripción: "Credenciales inválidas"
- NO se guarda token
- Permanece en `/login`

#### 1.6.2 Usuario Inexistente

**Pasos**:

1. Email: `noexiste@email.com`
2. Password: `cualquiera123`
3. Click "Iniciar Sesión"

**✅ Resultado Esperado**:

- Toast de error: "Credenciales inválidas"
- HTTP 401 en Network tab

#### 1.6.3 Campos Vacíos

**Pasos**:

1. Dejar campos vacíos
2. Click "Iniciar Sesión"

**✅ Resultado Esperado**:

- Toast: "Campos incompletos"
- No se hace petición al servidor

---

### 🔥 CASO 1.7: Logout - Limpieza de Sesión

**Objetivo**: Validar cierre de sesión correcto

**Pre-requisito**: Estar logueado

**Pasos**:

1. Estando logueado en landing page
2. Click en avatar (esquina superior derecha)
3. Click en "Cerrar Sesión" (botón rojo al final del dropdown)
4. Confirmar acción

**✅ Resultado Esperado**:

- Redirección a `/` (landing page pública)
- Header muestra solo "Iniciar Sesión" (sin avatar)
- localStorage limpio
- Cookies eliminadas

**Verificar en Console**:

```javascript
localStorage.getItem("accessToken"); // null
localStorage.getItem("auth-storage"); // null o estado vacío
```

**Verificar protección**: 5. Intentar acceder a `/dashboard`

**✅ Resultado**: Redirección a `/login` (sin sesión)

---

## 🧪 FASE 2: COTIZACIONES SIMPLES - Flujos de Compra

### 🔥 CASO 2.1: Cotización SIN Membresía - Solo Servicios

**Objetivo**: Validar flujo de compra de servicios independientes

**Usuario**: Crear nuevo o usar `maria.garcia@email.com`

**Pasos**:

#### Parte A: Selección de Servicios

1. Ir a landing page: `http://localhost:3000/`
2. Scroll hasta sección "Servicios"
3. Click en botón "Ver Servicios" (en cualquier card de servicios)
4. **Verificar**: Modal se abre directamente en tab "Servicios"
5. **Verificar**: Solo 2 tabs visibles: "Servicios" y "Cotización"
6. **Verificar**: NO hay tabs de "Membresía", "Planes", "Productos"

#### Parte B: Agregar Servicios

7. Click en categoría "Desarrollo Web"
8. Se abre ServiceModal (z-index superior)
9. Seleccionar servicios:
   - Landing Page: $500.000 (cantidad: 1)
   - Diseño Responsive: $200.000 (cantidad: 1)
10. Click "Añadir a Cotización"
11. ServiceModal se cierra
12. Volver a tab "Servicios" principal
13. **Verificar**: Servicios aparecen seleccionados con cantidades

#### Parte C: Ver Cotización

14. Click "Siguiente: Ver Cotización"
15. Modal cambia a tab "Cotización"
16. **Verificar cálculos**:

```
Subtotal Servicios: $700.000
IVA (19%): $133.000
Total a Pagar: $833.000

NO hay:
- Precio de membresía
- Descuentos
- Precio de productos
```

#### Parte D: Generar Cotización

17. Si NO estás autenticado:
    - Aparece WarningCard con mensaje de registro
    - Aparece RegistrationModal
    - Completa datos de registro
18. Si YA estás autenticado:
    - Directamente click "Generar Cotización"
19. Confirmar datos
20. Click "Generar Cotización"

**✅ Resultado Esperado**:

- Toast: "Cotización generada exitosamente"
- Email enviado con cotización
- Estado: "PENDING" o "AVAILABLE"
- Timer de 24 horas activado

**Verificar en Base de Datos**:

```sql
-- Última cotización creada
SELECT * FROM "Quotation"
WHERE "userId" = '[ID_DEL_USUARIO]'
ORDER BY "createdAt" DESC
LIMIT 1;

-- Verificar:
membershipId = null ✅
contractPlanId = null ✅
status = 'PENDING' o 'AVAILABLE'
totalAmount = 833000
```

```sql
-- Items de la cotización
SELECT * FROM "QuotationItem"
WHERE "quotationId" = '[ID_DE_COTIZACION]';

-- Verificar:
2 items con los servicios seleccionados
Precios correctos: 500000 y 200000
```

---

### 🔥 CASO 2.2: Cotización CON Membresía SIN Servicios

**Objetivo**: Validar que servicios son opcionales en flujo con membresía

**Usuario**: `carlos.lopez@tiendaelsol.com` / `password123`

**Pasos**:

#### Parte A: Selección de Membresía

1. Ir a landing page (logueado)
2. Scroll a sección "Membresías"
3. Click en "Seleccionar Plan" de membresía "BÁSICA"
4. Modal se abre en tab "Membresía"
5. **Verificar**: 5 tabs visibles: Membresía, Planes, Productos, Servicios, Cotización

#### Parte B: Configurar Membresía

6. Seleccionar plan de contrato: "Mensual"
7. Tab "Planes" marca selección
8. Click "Siguiente"
9. Tab cambia a "Productos"

#### Parte C: Seleccionar Productos

10. Seleccionar producto: "Amaxoft Almacén" (ejemplo)
11. Click "Siguiente"
12. Tab cambia a "Servicios"

#### Parte D: Omitir Servicios

13. **NO seleccionar ningún servicio**
14. **Verificar**: Botón "Siguiente: Ver Cotización" está HABILITADO
15. **Verificar**: Texto indica "Los servicios son opcionales"
16. Click "Siguiente: Ver Cotización"
17. Tab cambia a "Cotización"

#### Parte E: Revisar Cotización

18. **Verificar resumen**:

```
Membresía BÁSICA: $150.000
Productos: $300.000 (ejemplo)
Descuento Membresía (5%): -$15.000
Descuento Plan Mensual (0%): $0
Subtotal: $435.000
IVA (19%): $82.650
Total: $517.650

NO hay sección de servicios ✅
```

#### Parte F: Generar Cotización

19. Click "Generar Cotización"
20. Confirmar datos

**✅ Resultado Esperado**:

- Cotización generada exitosamente
- Email enviado
- Timer activado

**Verificar en BD**:

```sql
SELECT * FROM "Quotation"
WHERE "userId" = '[ID]'
ORDER BY "createdAt" DESC LIMIT 1;

-- Verificar:
membershipId != null ✅ (tiene membresía)
contractPlanId != null ✅ (tiene plan)
status = 'PENDING' o 'AVAILABLE'

SELECT * FROM "QuotationItem" WHERE "quotationId" = '[ID]';
-- Verificar:
Solo tiene items de productos, NO servicios ✅
```

---

### 🔥 CASO 2.3: Cotización CON Membresía Y Servicios Opcionales

**Objetivo**: Flujo completo con todos los elementos

**Usuario**: Continuar con usuario actual

**Pasos**:

1. Generar nueva cotización
2. Seleccionar membresía "PRO"
3. Plan: "Anual" (mayor descuento)
4. Productos: "Amaxoft Restaurante" + "Amaxoft Comandero"
5. Servicios: "Capacitación" ($100.000)
6. Ver cotización
7. Generar

**✅ Verificar Cálculos**:

```
Membresía PRO: $300.000
Productos: $600.000 (ejemplo)
Descuento Membresía (10%): -$60.000
Descuento Plan Anual (15%): -$90.000
Subtotal con descuentos: $450.000

Servicios (SIN descuento): $100.000

Base imponible: $850.000
IVA (19%): $161.500
Total: $1.011.500
```

**✅ Verificar en BD**:

- Cotización tiene membresía, plan y productos
- QuotationItems incluye productos Y servicios
- Descuentos calculados correctamente

---

### 🔥 CASO 2.4: Activar Acceso al Dashboard

**Objetivo**: Simular compra completada y habilitar dashboard

**Usuario**: `juan.perez@email.com` (del CASO 1.4)

**Opción A: Usar Endpoint de Prueba** (RECOMENDADO)

```bash
# En nueva terminal o Postman
curl -X POST http://localhost:3000/api/test/complete-purchase \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"juan.perez@email.com\"}"
```

**O en PowerShell**:

```powershell
$body = @{ email = "juan.perez@email.com" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/test/complete-purchase" -Method POST -Body $body -ContentType "application/json"
```

**Opción B: Directamente en Prisma Studio**

1. Abrir Prisma Studio: `npm run db:studio`
2. Tabla "User"
3. Buscar usuario por email
4. Editar campos:
   - `hasCompletedPurchase`: true ✅
   - `purchaseDate`: (fecha actual)
   - `membershipId`: ID de alguna membresía
5. Guardar cambios

**✅ Resultado Esperado**:

- Campo `hasCompletedPurchase` = true en BD

#### Verificar Acceso al Dashboard

6. **Refrescar página** (F5) si estás logueado
7. Click en avatar
8. **Verificar**: Ahora aparece opción "Ir al Dashboard"
9. Click "Ir al Dashboard"
10. **Resultado**: Dashboard se carga correctamente ✅

**Verificar en Dashboard**:

- Header muestra:
  - Avatar con nombre
  - CustomId: "USST-000XXX"
  - Badge de rol
- Sidebar con opciones de cliente
- 4 Cards visibles:
  1. Cotizaciones Activas
  2. Pagos Pendientes
  3. Proyectos en Curso
  4. Membresía Actual

---

### 🔥 CASO 2.5: Usuario Ya con Acceso Intenta Entrar

**Objetivo**: Validar login de usuario con compra

**Usuario**: `admin.general@amaxoft.com` (ya tiene acceso por seed)

**Pasos**:

1. Logout si estás logueado
2. Ir a `/login`
3. Email: `admin.general@amaxoft.com`
4. Password: `password123`
5. Click "Iniciar Sesión"

**✅ Resultado Esperado**:

- Login exitoso
- **REDIRIGIDO A**: `/dashboard` ✅ (directo al dashboard)
- Dashboard de administrador se carga:
  - 8 Cards completas
  - Métricas administrativas
  - Sidebar con opciones admin

---

### 🔥 CASO 1.7: Logout Completo

**Objetivo**: Validar limpieza correcta de sesión

**Pre-requisito**: Estar logueado

**Pasos**:

1. Click en avatar
2. Click en "Cerrar Sesión" (botón rojo)
3. Observar redirección

**✅ Resultado Esperado**:

- Redirección a `/` (landing pública)
- Header solo muestra "Iniciar Sesión"
- Sin avatar

**Verificar en Console**:

```javascript
localStorage.clear(); // Si no se limpió automáticamente
localStorage.length; // Debe ser 0 o sin items de auth
```

**Verificar protección**: 4. Intentar ir a `/dashboard`

**✅ Resultado**: Redirección a `/login`

---

## 🧪 FASE 3: FLUJOS AVANZADOS - Casos Complejos

### 🔥 CASO 3.1: Múltiples Servicios de Diferentes Categorías

**Objetivo**: Validar selección múltiple de servicios

**Pasos**:

1. Abrir modal de servicios (sin membresía)
2. Categoría "Desarrollo Web":
   - Landing Page: $500.000
   - E-commerce: $800.000
3. Categoría "Marketing Digital":
   - SEO: $300.000
   - Google Ads: $400.000
4. Ver cotización

**✅ Resultado Esperado**:

- 4 servicios en la cotización
- Subtotal: $2.000.000
- IVA: $380.000
- Total: $2.380.000

**Verificar BD**:

- QuotationItem tiene 4 registros
- Cada uno con su precio correcto

---

### 🔥 CASO 3.2: Flujo Completo - Desde Landing hasta Dashboard

**Escenario**: Usuario nuevo que nunca ha usado el sistema

**Pasos Completos**:

#### 1. Usuario Llega a Landing

- Ir a `http://localhost:3000/` (sin sesión)

#### 2. Explora Membresías

- Scroll a sección "Membresías"
- Lee características de cada plan

#### 3. Selecciona Membresía PRO

- Click "Seleccionar Plan" en PRO
- Modal se abre

#### 4. Configura su Cotización

- Tab "Membresía": Ya seleccionada PRO ✅
- Tab "Planes": Selecciona "Anual" (mejor descuento)
- Tab "Productos": Selecciona "Amaxoft Contabilidad"
- Tab "Servicios": Selecciona "Asesoría Contable" ($200.000)
- Tab "Cotización": Revisa totales

#### 5. Intenta Generar Cotización (No Autenticado)

- Click "Generar Cotización"
- Aparece WarningCard:
  > "Para generar tu cotización, necesitamos algunos datos personales requeridos por la ley..."
- Click "Continuar"
- Aparece RegistrationModal

#### 6. Se Registra (Persona Natural)

- Email: `nuevo.usuario@test.com`
- Password: `Test123456!`
- Teléfono: `+57 300 999 9999`
- Ciudad: Bogotá
- Departamento: Cundinamarca
- Dirección: Calle Test 123
- Nombre Completo: Usuario Nuevo Test
- Tipo Documento: Cédula
- Número: 1099999999
- Régimen: Simplificado
- Acepta políticas ✅
- Acepta términos ✅
- Click "Crear cuenta"

#### 7. Cotización se Genera Automáticamente

- Modal de registro se cierra
- Cotización se genera con datos completos
- Email enviado
- Toast de éxito

#### 8. Usuario Ahora Está Autenticado

- Avatar visible en header
- Dropdown muestra: "Pago en Línea" (NO dashboard)
- Estado: `hasCompletedPurchase = false`

#### 9. Simular Pago Completado

- Usar endpoint o Prisma Studio (CASO 2.4)
- Activar `hasCompletedPurchase = true`

#### 10. Acceder al Dashboard

- Refrescar página
- Click en avatar
- Ahora muestra "Ir al Dashboard"
- Click
- Dashboard se carga ✅

**✅ Resultado Final**:

- Usuario registrado ✅
- Cotización generada ✅
- Acceso al dashboard habilitado ✅
- Flujo completo exitoso ✅

---

## 🧪 FASE 4: DASHBOARD Y ROLES - Validación por Rol

### 🔥 CASO 4.1: Dashboard Cliente USST

**Usuario**: `juan.perez@email.com` (después de CASO 2.4)

**Verificar**:

- 4 Cards visibles:
  1. Cotizaciones Activas (número)
  2. Pagos Pendientes (monto)
  3. Proyectos en Curso (número)
  4. Membresía Actual (nombre + badge)
- Sidebar con 5-6 opciones:
  - Inicio
  - Mis Cotizaciones
  - Mis Pagos
  - Mis Proyectos
  - Soporte
- NO ve opciones de admin
- NO ve datos de otros usuarios

**Verificar Responsive**:

- Mobile (<640px): Menú hamburguesa, cards en 1 columna
- Tablet (640-1024px): Sidebar visible, cards en 2 columnas
- Desktop (>1024px): Sidebar fijo, cards en 4 columnas

---

### 🔥 CASO 4.2: Dashboard Asesor ASIN

**Usuario**: `sofia.ramirez@amaxoft.com` / `password123`

**Verificar**:

- 5 Elements:
  - 4 Cards normales:
    1. Clientes Asignados (número)
    2. Cotizaciones Pendientes (número + **TIMER ⏰**)
    3. Recaudos del Mes (monto COP)
    4. Comisiones Generadas (monto COP)
  - 1 AlertCard (destacada):
    - Título: "Cotizaciones Disponibles para Tomar"
    - Cantidad: número
    - Botón: "Ver Cotizaciones"

**Verificar Timer**:

- Formato: "23h 45m" o "12h 30m"
- Actualiza automáticamente
- Color cambia si queda poco tiempo (< 2h → rojo)

**Verificar Sidebar**:

- Opciones de asesor:
  - Inicio
  - Mis Clientes
  - Cotizaciones Asignadas
  - Cotizaciones Disponibles
  - Comisiones
  - Reportes

---

### 🔥 CASO 4.3: Dashboard Administrador ADM1

**Usuario**: `admin.general@amaxoft.com` / `password123`

**Verificar**:

- 8 Cards completas:
  1. Total Usuarios Activos
  2. Usuarios Pendientes Aprobación
  3. Cotizaciones Sin Asignar
  4. Cotizaciones Expiradas
  5. Recaudos del Mes
  6. CxC Pendientes
  7. Proyectos Activos
  8. Documentos Pendientes

**Verificar Funcionalidades**:

- Puede ver lista de todos los usuarios
- Puede aprobar usuarios pendientes
- Puede reasignar cotizaciones
- Puede ver métricas globales

---

### 🔥 CASO 4.4: Dashboard CEO1 (Diseño Premium)

**Usuario**: `director.general@amaxoft.com` / `password123`

**Verificar Diseño**:

- 4 Cards con **gradientes de colores**:
  1. Ingresos Totales → Gradiente azul 💙
  2. Crecimiento MoM → Gradiente verde 💚
  3. Usuarios Activos → Gradiente púrpura 💜
  4. Tasa de Conversión → Gradiente ámbar 🧡

- 1 AlertCard:
  - "Autorizaciones Pendientes"
  - Cantidad + botón de acción

**Verificar Formato de Números**:

- Grandes números: "1.5M", "250K"
- Porcentajes: "+15.3%" con ícono ↑ (verde) o ↓ (rojo)
- Monedas: "$1.500.000 COP"

---

## 🧪 FASE 5: EDGE CASES Y VALIDACIONES ESPECIALES

### 🔥 CASO 5.1: Rate Limiting en Login

**Objetivo**: Verificar protección contra fuerza bruta

**Pasos**:

1. Hacer 5 intentos de login con contraseña incorrecta:
   - Email: `juan.perez@email.com`
   - Password: `incorrecta123`
2. Hacer 6to intento

**✅ Resultado Esperado** (6to intento):

- HTTP 429 Too Many Requests
- Toast: "Demasiados intentos"
- Mensaje: "Intenta de nuevo en X minutos"

**Verificar en Console del Servidor**:

```
Rate limit exceeded for IP: [TU_IP]
Action: login
```

---

### 🔥 CASO 5.2: Cotización Sin Productos Ni Servicios

**Objetivo**: Validar que no se puede generar cotización vacía

**Pasos**:

1. Abrir modal de servicios (sin membresía)
2. NO seleccionar ningún servicio
3. Intentar click en "Siguiente: Ver Cotización"

**✅ Resultado Esperado**:

- Botón está DESHABILITADO (disabled)
- Texto indica: "Selecciona al menos un servicio"

**Flujo con Membresía**: 4. Abrir modal con membresía 5. Seleccionar membresía y plan 6. NO seleccionar productos 7. Intentar continuar

**✅ Resultado Esperado**:

- Botón "Siguiente" deshabilitado
- Requiere al menos 1 producto cuando hay membresía

---

### 🔥 CASO 5.3: Token JWT Expirado

**Objetivo**: Validar manejo de token expirado

**Pasos**:

1. Login exitoso
2. En DevTools Console:

```javascript
// Modificar token para que expire
const oldToken = localStorage.getItem("accessToken");
// Guardar token con fecha de expiración pasada (requiere decodificar y modificar)
```

3. Intentar acceder a `/dashboard`

**✅ Resultado Esperado**:

- Middleware detecta token expirado
- Redirección a `/login`
- Mensaje: "Tu sesión ha expirado"

---

### 🔥 CASO 5.4: Usuario Intenta Acceder a Dashboard de Otro Rol

**Objetivo**: Validar que los usuarios solo ven su dashboard

**Pasos**:

1. Login como USST: `juan.perez@email.com`
2. Intentar acceder a:
   - `/dashboard/admin` (si existe)
   - `/dashboard/ceo` (si existe)

**✅ Resultado Esperado**:

- Redirección o error 403
- Solo puede ver su propio dashboard

---

## 📊 CHECKLIST COMPLETO DE VALIDACIÓN

### ✅ Autenticación Base

- [ ] 1.1 - Usuario no autenticado ve landing pública
- [ ] 1.2 - Ruta `/register` muestra 404
- [ ] 1.3 - Links de términos van a inicio (no a register)
- [ ] 1.4 - Login exitoso con usuario sin compra → redirige a `/`
- [ ] 1.5 - Usuario sin compra NO puede acceder al dashboard
- [ ] 1.6 - Validaciones de login funcionan (credenciales incorrectas)
- [ ] 1.7 - Logout limpia sesión y redirige a `/`

### ✅ Estados de Usuario

- [ ] Usuario no autenticado: Solo "Iniciar Sesión"
- [ ] Usuario autenticado SIN compra: Avatar + "Pago en Línea"
- [ ] Usuario autenticado CON compra: Avatar + "Ir al Dashboard"
- [ ] Middleware bloquea dashboard sin compra
- [ ] Middleware permite dashboard con compra

### ✅ Cotizaciones - Sin Membresía

- [ ] 2.1 - Generar cotización solo con servicios
- [ ] Cálculo correcto (sin descuentos)
- [ ] IVA 19% aplicado
- [ ] Email enviado
- [ ] BD: membershipId = null, contractPlanId = null

### ✅ Cotizaciones - Con Membresía

- [ ] 2.2 - Cotización con membresía SIN servicios (opcionales)
- [ ] 2.3 - Cotización con membresía Y servicios
- [ ] Descuentos de membresía aplicados
- [ ] Descuentos de plan aplicados
- [ ] Servicios SIN descuento
- [ ] BD: membershipId y contractPlanId presentes

### ✅ Activación de Dashboard

- [ ] 2.4 - Endpoint `/api/test/complete-purchase` funciona
- [ ] Campo `hasCompletedPurchase` se actualiza
- [ ] Avatar muestra opción "Ir al Dashboard"
- [ ] Dashboard se carga correctamente

### ✅ Dashboard por Rol

- [ ] 4.1 - Cliente USST: 4 cards
- [ ] 4.2 - Asesor ASIN: 4 cards + 1 AlertCard + Timer
- [ ] 4.3 - Admin ADM1: 8 cards
- [ ] 4.4 - CEO1: 4 cards con gradientes + AlertCard

### ✅ Responsive

- [ ] Mobile: Menú hamburguesa, 1 columna
- [ ] Tablet: Sidebar fijo, 2 columnas
- [ ] Desktop: Sidebar visible, 4 columnas

### ✅ Edge Cases

- [ ] 5.1 - Rate limiting después de 5 intentos
- [ ] 5.2 - No se puede generar cotización vacía
- [ ] 5.3 - Token expirado redirige a login
- [ ] 5.4 - Usuario no puede ver dashboard de otro rol

---

## 🛠️ COMANDOS ÚTILES

### Servidor y Base de Datos

```bash
# Iniciar servidor
npm run dev

# Abrir Prisma Studio
npm run db:studio

# Ejecutar seed completo
npm run db:seed-complete

# Generar cliente Prisma
npx prisma generate
```

### Activar Usuarios para Dashboard

```bash
# PowerShell
$body = @{ email = "juan.perez@email.com" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/test/complete-purchase" -Method POST -Body $body -ContentType "application/json"

# Bash/curl
curl -X POST http://localhost:3000/api/test/complete-purchase \
  -H "Content-Type: application/json" \
  -d '{"email": "juan.perez@email.com"}'
```

### Verificar Estado en BD

```sql
-- Ver usuario específico
SELECT id, email, name, role, customId, hasCompletedPurchase, purchaseDate, membershipId
FROM "User"
WHERE email = 'juan.perez@email.com';

-- Ver todas las cotizaciones de un usuario
SELECT id, status, totalAmount, createdAt, membershipId, contractPlanId
FROM "Quotation"
WHERE "userId" = '[ID]'
ORDER BY createdAt DESC;

-- Ver items de una cotización
SELECT qi.*, p.name as productName, p.basePrice
FROM "QuotationItem" qi
LEFT JOIN "Product" p ON qi."productId" = p.id
WHERE qi."quotationId" = '[ID]';

-- Todos los usuarios con acceso al dashboard
SELECT email, name, role, customId, hasCompletedPurchase
FROM "User"
WHERE hasCompletedPurchase = true
ORDER BY role, customId;
```

---

## 🎯 URLS DE PRUEBA

- Landing: `http://localhost:3000/`
- Login: `http://localhost:3000/login`
- Dashboard: `http://localhost:3000/dashboard`
- Prisma Studio: `http://localhost:5555`
- Términos: `http://localhost:3000/terminos-condiciones`
- Políticas: `http://localhost:3000/politica-datos-personales`

---

## 📝 FORMATO DE REPORTE DE PRUEBAS

Después de cada caso, completa:

```markdown
### CASO X.X - [Nombre del Caso]

**Fecha**: [Fecha]
**Usuario**: [Email usado]
**Navegador**: [Chrome/Firefox/Safari/Edge]

**Resultado**: ✅ EXITOSO / ❌ FALLIDO

**Observaciones**:

- [Punto 1]
- [Punto 2]

**Capturas/Logs**:
[Si hay errores, incluir logs relevantes]

**Base de Datos**:
[Verificaciones en Prisma Studio]
```

---

## 🚨 SOLUCIÓN DE PROBLEMAS COMUNES

### Error: "Cannot find module '@prisma/client'"

```bash
npm install @prisma/client
npx prisma generate
```

### Error: "Database connection error"

- Verificar archivo `.env` tiene `DATABASE_URL`
- Verificar que la URL de Neon es correcta

### Error: "EPERM: operation not permitted" (Windows)

- Cerrar VSCode y todas las terminales
- Abrir PowerShell como Administrador
- Ejecutar comando

### Login no funciona

- Verificar que el usuario existe en BD (Prisma Studio)
- Verificar password: `password123` para usuarios del seed
- Verificar que `isActive = true`

### Dashboard no carga

- Verificar `hasCompletedPurchase = true` en BD
- Limpiar localStorage y volver a login
- Verificar en Console si hay errores

---

## ✅ ESTADO ACTUAL DEL SISTEMA

### Implementado y Funcional

- ✅ Flujo de autenticación base
- ✅ Protección de dashboard por compra
- ✅ Middleware de protección
- ✅ Sistema de roles
- ✅ Cotizaciones con/sin membresía
- ✅ Servicios opcionales
- ✅ Base de datos con seed completo
- ✅ Eliminada ruta de registro directo

### Por Probar

- ⏳ Login y logout completos
- ⏳ Flujos de cotización end-to-end
- ⏳ Sistema de asignación de asesores
- ⏳ Timer de 24 horas
- ⏳ Escalamiento automático
- ⏳ Dashboard por rol

---

**¡Sistema listo para pruebas completas!** 🚀

**Próximos pasos sugeridos**:

1. Completar FASE 1 (Casos 1.4 a 1.7) manualmente
2. Probar FASE 2 (Cotizaciones) completa
3. Validar FASE 4 (Dashboard por rol)
4. Documentar resultados en este archivo
