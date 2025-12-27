# 🚀 Guía Completa: Implementación y Pruebas de Mercado Pago

Esta guía te explica paso a paso cómo probar Mercado Pago **sin necesidad de desplegar a producción** y cómo configurarlo para producción.

---

## 📋 Índice

1. [Pruebas en Desarrollo Local](#1-pruebas-en-desarrollo-local)
2. [Pruebas en Vercel (Staging)](#2-pruebas-en-vercel-staging)
3. [Configuración para Producción](#3-configuración-para-producción)
4. [Tarjetas de Prueba](#4-tarjetas-de-prueba)
5. [Troubleshooting](#5-troubleshooting)

---

## 1. Pruebas en Desarrollo Local

### ✅ Opción A: Usar Modo Mock (Sin Credenciales)

**Ventaja**: No necesitas credenciales, funciona inmediatamente para desarrollo.

**Configuración en `.env.local`:**

```env
# Desactivar Mercado Pago real (usa mock)
USE_REAL_MERCADOPAGO=false
NODE_ENV=development
```

**Cómo funciona:**

- El sistema usa un simulador de pagos
- No se procesan pagos reales
- Perfecto para desarrollo de UI y flujos

---

### ✅ Opción B: Usar SDK Real de Mercado Pago (Modo Test)

**Ventaja**: Pruebas reales con el SDK de Mercado Pago usando credenciales de prueba (no cobra dinero real).

#### Paso 1: Obtener Credenciales de Test

1. Ve a [Mercado Pago Developers](https://www.mercadopago.com.co/developers)
2. Inicia sesión con tu cuenta de Mercado Pago
3. Ve al [Panel de Desarrolladores](https://www.mercadopago.com.co/developers/panel)
4. Crea una aplicación nueva o selecciona una existente
5. Ve a **"Credenciales"** → Pestaña **"Prueba"**
6. Copia:
   - **Public Key** (empieza con `TEST-`)
   - **Access Token** (empieza con `TEST-`)

#### Paso 2: Configurar Variables de Entorno

Crea o edita `.env.local`:

```env
# Activar Mercado Pago real (modo test)
USE_REAL_MERCADOPAGO=true
NODE_ENV=development

# Credenciales de TEST (no cobran dinero real)
NEXT_PUBLIC_MP_TEST_PUBLIC_KEY=TEST-tu-public-key-aqui
MP_TEST_ACCESS_TOKEN=TEST-tu-access-token-aqui

# URLs locales
NEXT_PUBLIC_APP_URL=http://localhost:3000
APP_URL=http://localhost:3000

# Webhook Secret (opcional para desarrollo local)
MP_WEBHOOK_SECRET_TEST=tu-webhook-secret-test
```

#### Paso 3: Configurar Webhook Local (Opcional)

Para recibir notificaciones de Mercado Pago en desarrollo local, necesitas exponer tu servidor local:

**Opción 1: Usar ngrok (Recomendado)**

1. Instala ngrok: https://ngrok.com/download
2. Ejecuta: `ngrok http 3000`
3. Copia la URL HTTPS (ej: `https://abc123.ngrok.io`)
4. En el Panel de Mercado Pago → **"Webhooks"** → **"URL de prueba"**:
   ```
   https://abc123.ngrok.io/api/webhooks/mercado-pago
   ```
5. Copia el **Secret** que se muestra y agrégalo a `.env.local`:
   ```env
   MP_WEBHOOK_SECRET_TEST=tu-secret-aqui
   ```

**Opción 2: Usar localtunnel**

```bash
npx localtunnel --port 3000
```

#### Paso 4: Probar el Pago

1. Inicia el servidor: `npm run dev`
2. Ve a la aplicación y completa el flujo hasta el pago
3. Usa las **tarjetas de prueba** (ver sección 4)
4. El pago se procesará en modo test (no se cobra dinero real)

---

## 2. Pruebas en Vercel (Staging)

### ✅ Configurar Deployment en Vercel con Credenciales de Test

**Ventaja**: Pruebas en un entorno similar a producción sin necesidad de certificación.

#### Paso 1: Configurar Variables en Vercel

1. Ve a tu proyecto en [Vercel Dashboard](https://vercel.com/dashboard)
2. Ve a **Settings** → **Environment Variables**
3. Agrega las siguientes variables:

**Para Preview/Development:**

```
USE_REAL_MERCADOPAGO = true
NODE_ENV = production
NEXT_PUBLIC_MP_TEST_PUBLIC_KEY = TEST-tu-public-key
MP_TEST_ACCESS_TOKEN = TEST-tu-access-token
MP_WEBHOOK_SECRET_TEST = tu-webhook-secret-test
NEXT_PUBLIC_APP_URL = https://tu-app-preview.vercel.app
APP_URL = https://tu-app-preview.vercel.app
```

**Para Production:**

```
USE_REAL_MERCADOPAGO = true
NODE_ENV = production
NEXT_PUBLIC_MP_PROD_PUBLIC_KEY = APP_USR-tu-public-key-prod
MP_PROD_ACCESS_TOKEN = APP_USR-tu-access-token-prod
MP_WEBHOOK_SECRET_PROD = tu-webhook-secret-prod
NEXT_PUBLIC_APP_URL = https://tudominio.com
APP_URL = https://tudominio.com
```

#### Paso 2: Configurar Webhook en Mercado Pago

1. En el Panel de Mercado Pago → **"Webhooks"**
2. **URL de prueba**: `https://tu-app-staging.vercel.app/api/webhooks/mercado-pago`
3. **URL de producción**: `https://tudominio.com/api/webhooks/mercado-pago`
4. Selecciona eventos:
   - ✅ `payment.created`
   - ✅ `payment.updated`
5. Copia los Secrets y agrégalos a Vercel

#### Paso 3: Desplegar y Probar

1. Haz push a tu repositorio
2. Vercel desplegará automáticamente
3. Prueba el flujo de pago con tarjetas de test

---

## 3. Configuración para Producción

### ⚠️ Requisitos Previos

Para usar credenciales de **producción**, necesitas:

1. ✅ Cuenta de Mercado Pago verificada
2. ✅ Aplicación creada en el Panel de Desarrolladores
3. ✅ Información de negocio completada
4. ✅ Certificación aprobada por Mercado Pago

### Paso 1: Completar Certificación

1. Ve al [Panel de Desarrolladores](https://www.mercadopago.com.co/developers/panel)
2. Selecciona tu aplicación
3. Ve a **"Producción"** → **"Certificación"**
4. Completa:
   - Datos del negocio (razón social, NIT, dirección)
   - Información bancaria (cuenta para recibir pagos)
   - Documentación (RUT, Cámara de Comercio)
5. Envía para revisión
6. Espera aprobación (1-3 días hábiles)

### Paso 2: Obtener Credenciales de Producción

Una vez aprobada:

1. Ve a **"Credenciales"** → Pestaña **"Producción"**
2. Copia:
   - **Public Key** (empieza con `APP_USR-`)
   - **Access Token** (empieza con `APP_USR-`)

### Paso 3: Configurar en Vercel

1. Ve a **Settings** → **Environment Variables**
2. Agrega las credenciales de producción:
   ```
   NEXT_PUBLIC_MP_PROD_PUBLIC_KEY = APP_USR-tu-public-key-prod
   MP_PROD_ACCESS_TOKEN = APP_USR-tu-access-token-prod
   MP_WEBHOOK_SECRET_PROD = tu-webhook-secret-prod
   ```
3. Asegúrate de que `NODE_ENV=production` esté configurado

### Paso 4: Configurar Webhook de Producción

1. En el Panel de Mercado Pago → **"Webhooks"**
2. **URL de producción**: `https://tudominio.com/api/webhooks/mercado-pago`
3. Copia el Secret y agrégalo a Vercel

---

## 4. Tarjetas de Prueba

Mercado Pago proporciona tarjetas de prueba para simular diferentes escenarios:

### ✅ Tarjetas que Aproban el Pago

**Visa:**

```
Número: 4509 9535 6623 3704
CVV: 123
Vencimiento: Cualquier fecha futura (ej: 11/25)
Nombre: APRO
```

**Mastercard:**

```
Número: 5031 7557 3453 0604
CVV: 123
Vencimiento: Cualquier fecha futura
Nombre: APRO
```

### ❌ Tarjetas que Rechazan el Pago

**Visa:**

```
Número: 4013 5406 8274 6260
CVV: 123
Vencimiento: Cualquier fecha futura
Nombre: OTHE
```

### ⏳ Tarjetas que Quedan Pendientes

**Visa:**

```
Número: 4013 5406 8274 6260
CVV: 123
Vencimiento: Cualquier fecha futura
Nombre: CONT
```

### 📋 Más Tarjetas de Prueba

Consulta la documentación oficial:
https://www.mercadopago.com.co/developers/es/docs/checkout-api/testing

---

## 5. Troubleshooting

### ❌ Error: "Mercado Pago access token no configurado"

**Solución:**

1. Verifica que las variables estén en `.env.local` (local) o en Vercel (producción)
2. Reinicia el servidor después de agregar variables
3. Verifica que los nombres de las variables sean exactos:
   - `MP_TEST_ACCESS_TOKEN` (no `MP_ACCESS_TOKEN`)

### ❌ Error: "Public Key no configurada"

**Solución:**

1. Verifica que `NEXT_PUBLIC_MP_TEST_PUBLIC_KEY` esté configurada
2. Las variables que empiezan con `NEXT_PUBLIC_` deben estar disponibles en el cliente
3. Reinicia el servidor

### ❌ El Payment Brick no se muestra

**Solución:**

1. Verifica la consola del navegador para errores
2. Asegúrate de que `USE_REAL_MERCADOPAGO=true`
3. Verifica que la Public Key sea válida y empiece con `TEST-` o `APP_USR-`
4. Revisa la red en DevTools para ver si hay errores al crear la preferencia

### ❌ Webhook no recibe notificaciones

**Solución:**

1. Verifica que la URL del webhook sea accesible públicamente
2. Usa ngrok para desarrollo local
3. Verifica que el endpoint `/api/webhooks/mercado-pago` exista
4. Revisa los logs del servidor para ver si llegan las notificaciones

### ❌ El pago se procesa pero no se actualiza en la BD

**Solución:**

1. Verifica que el webhook esté configurado correctamente
2. Revisa los logs del endpoint `/api/payments/process-brick`
3. Verifica que el usuario tenga `hasCompletedPurchase: true` después del pago

---

## 📝 Checklist de Configuración

### Para Desarrollo Local (Test)

- [ ] Crear cuenta en Mercado Pago Developers
- [ ] Crear aplicación en el Panel
- [ ] Obtener credenciales de TEST
- [ ] Configurar `.env.local` con credenciales
- [ ] Configurar `USE_REAL_MERCADOPAGO=true`
- [ ] (Opcional) Configurar ngrok para webhooks
- [ ] Probar con tarjetas de prueba

### Para Producción

- [ ] Completar certificación de aplicación
- [ ] Obtener credenciales de PRODUCCIÓN
- [ ] Configurar variables en Vercel
- [ ] Configurar webhook de producción
- [ ] Verificar que `NODE_ENV=production`
- [ ] Probar con tarjeta de prueba primero
- [ ] Hacer una transacción real pequeña para verificar

---

## 🔗 Enlaces Útiles

- [Panel de Desarrolladores](https://www.mercadopago.com.co/developers/panel)
- [Documentación de Checkout API](https://www.mercadopago.com.co/developers/es/docs/checkout-api)
- [Tarjetas de Prueba](https://www.mercadopago.com.co/developers/es/docs/checkout-api/testing)
- [Webhooks](https://www.mercadopago.com.co/developers/es/docs/your-integrations/notifications/webhooks)
- [ngrok](https://ngrok.com/) - Para exponer servidor local

---

## 💡 Recomendaciones

1. **Siempre prueba primero en modo TEST** antes de usar producción
2. **Usa ngrok para desarrollo local** si necesitas probar webhooks
3. **Mantén las credenciales seguras** - nunca las subas a Git
4. **Revisa los logs** del servidor para debugging
5. **Prueba todos los escenarios**: aprobado, rechazado, pendiente

---

## 🎯 Resumen Rápido

### Para Probar AHORA (Sin Desplegar):

1. Obtén credenciales de TEST del Panel de Mercado Pago
2. Agrega a `.env.local`:
   ```env
   USE_REAL_MERCADOPAGO=true
   NEXT_PUBLIC_MP_TEST_PUBLIC_KEY=TEST-xxx
   MP_TEST_ACCESS_TOKEN=TEST-xxx
   ```
3. Reinicia el servidor: `npm run dev`
4. Prueba con tarjetas de prueba (ver sección 4)

### Para Producción:

1. Completa certificación en Mercado Pago
2. Obtén credenciales de PRODUCCIÓN
3. Configura en Vercel Environment Variables
4. Configura webhook de producción
5. Prueba con tarjeta de prueba primero
6. Luego prueba con transacción real pequeña
