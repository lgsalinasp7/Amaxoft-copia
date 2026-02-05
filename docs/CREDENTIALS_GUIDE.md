# Guía de Credenciales - Mercado Pago

Esta guía te ayudará a obtener todas las credenciales necesarias para integrar Mercado Pago en tu aplicación.

## 📋 Credenciales Necesarias

Para usar Mercado Pago necesitas 3 conjuntos de credenciales:

### Credenciales de Test

- `NEXT_PUBLIC_MP_TEST_PUBLIC_KEY` - Public Key para frontend
- `MP_TEST_ACCESS_TOKEN` - Access Token para backend
- `MP_WEBHOOK_SECRET_TEST` - Secret para validar webhooks

### Credenciales de Producción

- `NEXT_PUBLIC_MP_PROD_PUBLIC_KEY` - Public Key para frontend
- `MP_PROD_ACCESS_TOKEN` - Access Token para backend
- `MP_WEBHOOK_SECRET_PROD` - Secret para validar webhooks

## 🚀 Paso a Paso: Obtener Credenciales

### Paso 1: Crear Cuenta de Desarrollador

1. Ve a [Mercado Pago Developers](https://www.mercadopago.com.co/developers)
2. Haz clic en **"Ingresar"** (esquina superior derecha)
3. Inicia sesión con tu cuenta de Mercado Pago (o créala si no tienes)
4. Acepta los términos y condiciones de desarrollador

### Paso 2: Crear una Aplicación

1. Una vez autenticado, ve al [Panel de Desarrolladores](https://www.mercadopago.com.co/developers/panel)
2. Haz clic en **"Crear aplicación"**
3. Completa los datos:
   - **Nombre**: `Amaxoft Admin` (o el nombre de tu proyecto)
   - **Modelo de integración**: Selecciona **"Pagos online y en sitio web"**
   - **Productos**: Selecciona **"Checkout Pro"** y **"Checkout API"**
4. Haz clic en **"Crear aplicación"**

### Paso 3: Obtener Credenciales de Test

1. En el [Panel](https://www.mercadopago.com.co/developers/panel), selecciona tu aplicación
2. En el menú lateral, haz clic en **"Credenciales"**
3. Verás dos pestañas: **"Producción"** y **"Prueba"**
4. Haz clic en **"Prueba"**
5. Copia las credenciales:
   - **Public Key**: Empieza con `TEST-` (ej: `TEST-abc123...`)
   - **Access Token**: Empieza con `TEST-` (ej: `TEST-123456...`)

**Agregar a `.env.local`:**

```env
NEXT_PUBLIC_MP_TEST_PUBLIC_KEY=TEST-abc123-your-public-key-here
MP_TEST_ACCESS_TOKEN=TEST-123456-your-access-token-here
```

### Paso 4: Configurar Webhook para Test

1. En el [Panel](https://www.mercadopago.com.co/developers/panel), selecciona tu aplicación
2. En el menú lateral, haz clic en **"Webhooks"**
3. Haz clic en **"Configurar webhooks"**
4. En **"URL de producción"** y **"URL de prueba"**, ingresa:
   - Para desarrollo local con ngrok: `https://tu-id.ngrok.io/api/webhooks/mercado-pago`
   - Para staging en Vercel: `https://your-app-staging.vercel.app/api/webhooks/mercado-pago`
5. Selecciona los **eventos** que quieres recibir:
   - ✅ `payment.created`
   - ✅ `payment.updated`
6. Haz clic en **"Guardar"**
7. **IMPORTANTE**: Copia el **"Secret"** que se muestra (solo se muestra una vez)

**Agregar a `.env.local`:**

```env
MP_WEBHOOK_SECRET_TEST=tu-secret-de-webhook-test
```

### Paso 5: Obtener Credenciales de Producción

⚠️ **IMPORTANTE**: Las credenciales de producción solo están disponibles después de completar la certificación de tu aplicación.

#### 5.1 Completar Información de Negocio

1. En el [Panel](https://www.mercadopago.com.co/developers/panel), selecciona tu aplicación
2. Ve a **"Producción"** en el menú
3. Completa la información requerida:
   - **Datos del negocio**: Razón social, NIT, dirección
   - **Información bancaria**: Cuenta para recibir pagos
   - **Documentación**: RUT, Cámara de Comercio, etc.
4. Envía la información para revisión

#### 5.2 Esperar Aprobación

- Mercado Pago revisará tu solicitud (usualmente 1-3 días hábiles)
- Recibirás un email cuando sea aprobada
- Una vez aprobada, tus credenciales de producción estarán disponibles

#### 5.3 Obtener Credenciales de Producción

1. Una vez aprobada tu cuenta, ve a **"Credenciales"** → **"Producción"**
2. Copia las credenciales:
   - **Public Key**: Empieza con `APP_USR-` (ej: `APP_USR-abc123...`)
   - **Access Token**: Empieza con `APP_USR-` (ej: `APP_USR-123456...`)

**Agregar a `.env.local`:**

```env
NEXT_PUBLIC_MP_PROD_PUBLIC_KEY=APP_USR-your-prod-public-key
MP_PROD_ACCESS_TOKEN=APP_USR-your-prod-access-token
```

#### 5.4 Configurar Webhook para Producción

1. Ve a **"Webhooks"** en el panel
2. Asegúrate de que la **"URL de producción"** apunte a tu dominio de producción:
   ```
   https://tudominio.com/api/webhooks/mercado-pago
   ```
3. Verifica que el **Secret** esté configurado
4. Si necesitas regenerar el secret, hazlo y actualiza tu `.env.local`

**Agregar a `.env.local`:**

```env
MP_WEBHOOK_SECRET_PROD=tu-secret-de-webhook-produccion
```

## 🔐 Seguridad de Credenciales

### ❌ NUNCA Hagas Esto

- ❌ Subir credenciales a Git o repositorios públicos
- ❌ Compartir tu Access Token en chats, emails o Slack
- ❌ Usar credenciales de producción en desarrollo
- ❌ Exponer credenciales de backend en el frontend
- ❌ Compartir tu Webhook Secret públicamente

### ✅ Buenas Prácticas

- ✅ Guardar credenciales solo en `.env.local`
- ✅ Agregar `.env.local` al `.gitignore`
- ✅ Usar credenciales de test en desarrollo
- ✅ Usar credenciales de producción solo en producción
- ✅ Regenerar credenciales si se filtran
- ✅ Solo exponer Public Keys en el frontend (es seguro)
- ✅ Mantener Access Tokens y Webhook Secrets solo en backend

## 🧪 Testing con Credenciales de Test

Una vez que tengas tus credenciales de test configuradas, puedes usar estas tarjetas de prueba:

### Tarjetas para Aprobar Pagos

**Mastercard**:

```
Número: 5031 7557 3453 0604
CVV: 123
Vencimiento: 11/25
Titular: APRO
```

**Visa**:

```
Número: 4509 9535 6623 3704
CVV: 123
Vencimiento: 11/25
Titular: APRO
```

### Tarjetas para Rechazar Pagos

**Fondos Insuficientes**:

```
Número: 4000 0000 0000 0002
CVV: 123
Vencimiento: 11/25
Titular: FUND
```

### Testing PSE

Para probar pagos con PSE:

1. Selecciona PSE como método de pago
2. Elige cualquier banco de prueba
3. El pago quedará en estado "pending"
4. Mercado Pago simulará la aprobación después de unos segundos

## 📝 Configuración Completa en `.env.local`

Después de obtener todas las credenciales, tu `.env.local` debería verse así:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/amaxoft_db"

# NextAuth
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Email Service
RESEND_API_KEY="re_your_api_key"
RESEND_FROM_EMAIL="noreply@yourdomain.com"

# Mercado Pago - Test Credentials
NEXT_PUBLIC_MP_TEST_PUBLIC_KEY=TEST-abc123-your-test-public-key
MP_TEST_ACCESS_TOKEN=TEST-123456-your-test-access-token
MP_WEBHOOK_SECRET_TEST=your-test-webhook-secret

# Mercado Pago - Production Credentials
NEXT_PUBLIC_MP_PROD_PUBLIC_KEY=APP_USR-abc123-your-prod-public-key
MP_PROD_ACCESS_TOKEN=APP_USR-123456-your-prod-access-token
MP_WEBHOOK_SECRET_PROD=your-prod-webhook-secret

# URLs
NEXT_PUBLIC_APP_URL=http://localhost:3000
APP_URL=http://localhost:3000

# Feature Flags
USE_REAL_MERCADOPAGO=false
VALIDATE_WEBHOOK_SIGNATURE=false
NODE_ENV=development
```

## 🔄 Configuración por Ambiente

### Desarrollo Local

```env
NODE_ENV=development
USE_REAL_MERCADOPAGO=false  # Usar mock
# No necesitas credenciales para mock
```

### Testing con SDK Real (Local)

```env
NODE_ENV=development
USE_REAL_MERCADOPAGO=true
NEXT_PUBLIC_MP_TEST_PUBLIC_KEY=TEST-xxx
MP_TEST_ACCESS_TOKEN=TEST-xxx
MP_WEBHOOK_SECRET_TEST=xxx
```

### Staging (Vercel)

```env
NODE_ENV=production
USE_REAL_MERCADOPAGO=true
VALIDATE_WEBHOOK_SIGNATURE=true
NEXT_PUBLIC_MP_TEST_PUBLIC_KEY=TEST-xxx
MP_TEST_ACCESS_TOKEN=TEST-xxx
MP_WEBHOOK_SECRET_TEST=xxx
NEXT_PUBLIC_APP_URL=https://your-app-staging.vercel.app
APP_URL=https://your-app-staging.vercel.app
```

### Producción

```env
NODE_ENV=production
USE_REAL_MERCADOPAGO=true
VALIDATE_WEBHOOK_SIGNATURE=true
NEXT_PUBLIC_MP_PROD_PUBLIC_KEY=APP_USR-xxx
MP_PROD_ACCESS_TOKEN=APP_USR-xxx
MP_WEBHOOK_SECRET_PROD=xxx
NEXT_PUBLIC_APP_URL=https://tudominio.com
APP_URL=https://tudominio.com
```

## 🆘 Troubleshooting

### No puedo ver mis credenciales de producción

**Solución**: Debes completar la certificación de tu aplicación primero. Ve a "Producción" en el panel y completa todos los datos solicitados.

### Olvidé copiar mi Webhook Secret

**Solución**:

1. Ve a "Webhooks" en el panel
2. Haz clic en "Regenerar secret"
3. Copia el nuevo secret
4. Actualiza tu `.env.local`
5. Actualiza las variables de entorno en Vercel (si aplica)

### Mis webhooks no están llegando

**Solución**:

1. Verifica que la URL del webhook esté correcta
2. Asegúrate de que la URL sea HTTPS (excepto en localhost con ngrok)
3. Verifica que tu servidor esté respondiendo con código 200
4. Revisa los logs en el panel de Mercado Pago (sección Webhooks)

### Error: "Invalid credentials"

**Solución**:

1. Verifica que estés usando las credenciales correctas (test o producción)
2. Asegúrate de copiar las credenciales completas (sin espacios extras)
3. Verifica que `NODE_ENV` esté configurado correctamente
4. Si recién regeneraste las credenciales, espera unos minutos

## 📚 Referencias

- [Panel de Desarrolladores](https://www.mercadopago.com.co/developers/panel)
- [Documentación de Credenciales](https://www.mercadopago.com.co/developers/es/docs/credentials)
- [Configurar Webhooks](https://www.mercadopago.com.co/developers/es/docs/your-integrations/notifications/webhooks)
- [Tarjetas de Prueba](https://www.mercadopago.com.co/developers/es/docs/your-integrations/test/cards)
- [Cuentas de Prueba](https://www.mercadopago.com.co/developers/es/docs/your-integrations/test/accounts)

## ✅ Checklist Final

- [ ] Cuenta de desarrollador creada
- [ ] Aplicación creada en el panel
- [ ] Credenciales de test obtenidas
- [ ] Webhook configurado para test
- [ ] Webhook secret de test copiado
- [ ] Variables agregadas a `.env.local`
- [ ] Testing con tarjetas de prueba funcionando
- [ ] Información de negocio completada (para producción)
- [ ] Certificación de aplicación aprobada (para producción)
- [ ] Credenciales de producción obtenidas
- [ ] Webhook configurado para producción
- [ ] Variables de producción en Vercel configuradas

¡Listo! Ahora tienes todas tus credenciales configuradas y puedes comenzar a procesar pagos con Mercado Pago.
