# 🔐 Guía Completa: Configuración de Google OAuth

## 📋 Resumen

Esta guía te ayudará a configurar **Google OAuth** para tu aplicación. **Es Google OAuth** (el servicio de autenticación de Google), y estás usando **NextAuth.js** como biblioteca para implementarlo.

---

## 🎯 Paso 1: Configurar Google Cloud Console

### 1.1 Acceder a Google Cloud Console

1. Ve a: **https://console.cloud.google.com**
2. Inicia sesión con tu cuenta de Google
3. Si es tu primera vez, acepta los términos de servicio

### 1.2 Crear o Seleccionar Proyecto

1. En la parte superior, haz clic en el selector de proyectos
2. Haz clic en **"New Project"** (Nuevo Proyecto)
3. Nombre del proyecto: `Amaxoft Admin` (o el nombre que prefieras)
4. Haz clic en **"Create"**
5. Espera a que se cree el proyecto (puede tardar unos segundos)
6. Selecciona el proyecto recién creado

### 1.3 Habilitar Google Identity API

1. En el menú lateral izquierdo, ve a **"APIs & Services"** > **"Library"**
2. En el buscador, escribe: **"Google Identity"** o **"Google+ API"**
3. Selecciona **"Google Identity Services API"** o **"Google+ API"**
4. Haz clic en **"Enable"** (Habilitar)
5. Espera a que se habilite (aparecerá un checkmark verde)

### 1.4 Configurar Pantalla de Consentimiento OAuth

1. En el menú lateral, ve a **"APIs & Services"** > **"OAuth consent screen"**
2. Selecciona **"External"** (para usuarios externos)
3. Haz clic en **"Create"**

#### Información de la Aplicación:

- **App name**: `Amaxoft Admin` (o el nombre que prefieras)
- **User support email**: Tu email de soporte
- **App logo**: (Opcional) Puedes subir un logo
- **App domain**: (Opcional)
- **Application home page**: `https://tu-dominio.vercel.app` (o tu dominio)
- **Privacy policy link**: (Opcional pero recomendado)
- **Terms of service link**: (Opcional pero recomendado)
- **Authorized domains**: Agrega tu dominio (ej: `amaxoft.com`)

4. Haz clic en **"Save and Continue"**

#### Scopes (Permisos):

1. Haz clic en **"Add or Remove Scopes"**
2. Selecciona estos scopes:
   - ✅ `email`
   - ✅ `profile`
   - ✅ `openid`
3. Haz clic en **"Update"**
4. Haz clic en **"Save and Continue"**

#### Test Users (Opcional):

- Si tu app está en modo "Testing", puedes agregar usuarios de prueba aquí
- Haz clic en **"Save and Continue"**

#### Resumen:

1. Revisa la información
2. Haz clic en **"Back to Dashboard"**

### 1.5 Crear Credenciales OAuth 2.0

1. En el menú lateral, ve a **"APIs & Services"** > **"Credentials"**
2. Haz clic en **"Create Credentials"** (arriba)
3. Selecciona **"OAuth client ID"**

#### Si te pide configurar la pantalla de consentimiento:

- Ya deberías haberla configurado en el paso anterior
- Si no, vuelve al paso 1.4

#### Configuración del Cliente OAuth:

1. **Application type**: Selecciona **"Web application"**
2. **Name**: `Amaxoft Admin Web Client` (o el nombre que prefieras)

3. **Authorized JavaScript origins** (Orígenes JavaScript autorizados):

   ```
   http://localhost:3000
   https://tu-dominio.vercel.app
   ```

   ⚠️ **IMPORTANTE**: Reemplaza `tu-dominio.vercel.app` con tu dominio real de producción

4. **Authorized redirect URIs** (URIs de redirección autorizadas):

   ```
   http://localhost:3000/api/auth/google/callback
   https://tu-dominio.vercel.app/api/auth/google/callback
   ```

   ⚠️ **IMPORTANTE**: Reemplaza `tu-dominio.vercel.app` con tu dominio real de producción

5. Haz clic en **"Create"**

### 1.6 Obtener Credenciales

Después de crear el cliente OAuth, verás un modal con:

- **Your Client ID**: `123456789-abcdefghijklmnop.apps.googleusercontent.com`
  - ✅ **Copia este valor** - Lo necesitarás para `GOOGLE_CLIENT_ID`

- **Your Client Secret**: `GOCSPX-abcdefghijklmnopqrstuvwxyz`
  - ✅ **Copia este valor** - Lo necesitarás para `GOOGLE_CLIENT_SECRET`
  - ⚠️ **IMPORTANTE**: Solo se muestra UNA VEZ. Si lo pierdes, tendrás que crear nuevas credenciales.

6. Haz clic en **"OK"**

---

## 🔧 Paso 2: Configurar Variables de Entorno

### 2.1 Crear o Editar `.env.local`

Crea un archivo `.env.local` en la raíz de tu proyecto (si no existe) o edítalo si ya existe.

### 2.2 Agregar Variables de Google OAuth

Abre `.env.local` y agrega estas variables:

```env
# Google OAuth
# Reemplaza estos valores con los que obtuviste de Google Cloud Console
GOOGLE_CLIENT_ID="tu-client-id-aqui.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="tu-client-secret-aqui"
NEXT_PUBLIC_GOOGLE_CLIENT_ID="tu-client-id-aqui.apps.googleusercontent.com"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="kRYQh6QnZs+Itx2qHlpmASQ6UDMeub+r0ZyO42tSZG0="
```

### 2.3 Generar NEXTAUTH_SECRET (si necesitas uno nuevo)

Si necesitas generar un nuevo `NEXTAUTH_SECRET`, usa uno de estos métodos:

#### Opción 1: Node.js (Recomendado para Windows)

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

#### Opción 2: PowerShell (Windows)

```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

#### Opción 3: OpenSSL (Linux/Mac)

```bash
openssl rand -base64 32
```

**Ya tienes un secret generado**: `kRYQh6QnZs+Itx2qHlpmASQ6UDMeub+r0ZyO42tSZG0=`

---

## ✅ Paso 3: Verificar Configuración

### 3.1 Verificar Variables de Entorno

Asegúrate de que tu `.env.local` tenga:

- ✅ `GOOGLE_CLIENT_ID` - Con tu Client ID de Google
- ✅ `GOOGLE_CLIENT_SECRET` - Con tu Client Secret de Google
- ✅ `NEXT_PUBLIC_GOOGLE_CLIENT_ID` - Mismo valor que `GOOGLE_CLIENT_ID`
- ✅ `NEXTAUTH_URL` - URL de tu aplicación (localhost para desarrollo)
- ✅ `NEXTAUTH_SECRET` - Secret generado aleatoriamente

### 3.2 Verificar Redirect URIs en Google Cloud Console

1. Ve a **Google Cloud Console** > **APIs & Services** > **Credentials**
2. Haz clic en tu OAuth Client ID creado
3. Verifica que los **Authorized redirect URIs** incluyan:
   - `http://localhost:3000/api/auth/google/callback` (desarrollo)
   - `https://tu-dominio.vercel.app/api/auth/google/callback` (producción)

---

## 🚀 Paso 4: Configurar para Producción (Vercel)

Cuando despliegues a producción en Vercel:

### 4.1 Agregar Variables en Vercel

1. Ve a tu proyecto en **Vercel Dashboard**
2. Ve a **Settings** > **Environment Variables**
3. Agrega estas variables:

```
GOOGLE_CLIENT_ID=tu-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=tu-client-secret
NEXT_PUBLIC_GOOGLE_CLIENT_ID=tu-client-id.apps.googleusercontent.com
NEXTAUTH_URL=https://tu-dominio.vercel.app
NEXTAUTH_SECRET=tu-secret-generado
```

### 4.2 Actualizar Redirect URIs en Google Cloud Console

1. Ve a **Google Cloud Console** > **APIs & Services** > **Credentials**
2. Haz clic en tu OAuth Client ID
3. Agrega el redirect URI de producción:
   ```
   https://tu-dominio.vercel.app/api/auth/google/callback
   ```
4. Haz clic en **"Save"**

---

## 🔍 Resumen de URLs Importantes

### Google Cloud Console:

- **Dashboard**: https://console.cloud.google.com
- **OAuth Consent Screen**: https://console.cloud.google.com/apis/credentials/consent
- **Credentials**: https://console.cloud.google.com/apis/credentials

### Tu Aplicación:

- **Desarrollo**: `http://localhost:3000`
- **Producción**: `https://tu-dominio.vercel.app`

### Callback URLs:

- **Desarrollo**: `http://localhost:3000/api/auth/google/callback`
- **Producción**: `https://tu-dominio.vercel.app/api/auth/google/callback`

---

## ❓ Preguntas Frecuentes

### ¿Es Google OAuth o NextAuth?

- **Google OAuth** es el servicio de autenticación de Google
- **NextAuth.js** es la biblioteca que usas para implementar Google OAuth en tu aplicación Next.js
- Ambos trabajan juntos: NextAuth se comunica con Google OAuth para autenticar usuarios

### ¿Necesito pagar por Google OAuth?

- ✅ **No**, Google OAuth es **gratuito** para uso estándar
- Solo pagas si excedes los límites de uso (muy raro para aplicaciones normales)

### ¿Qué pasa si pierdo el Client Secret?

- Tendrás que crear nuevas credenciales OAuth en Google Cloud Console
- El Client Secret solo se muestra una vez cuando lo creas

### ¿Puedo usar las mismas credenciales para desarrollo y producción?

- ✅ **Sí**, puedes usar las mismas credenciales
- Solo asegúrate de agregar ambos redirect URIs (localhost y producción) en Google Cloud Console

---

## ✅ Checklist Final

Antes de probar la autenticación con Google, verifica:

- [ ] Proyecto creado en Google Cloud Console
- [ ] Google Identity API habilitada
- [ ] Pantalla de consentimiento OAuth configurada
- [ ] Credenciales OAuth 2.0 creadas
- [ ] Redirect URIs configuradas (localhost y producción)
- [ ] Variables agregadas a `.env.local`
- [ ] `NEXTAUTH_SECRET` generado y agregado
- [ ] Variables agregadas a Vercel (para producción)

---

## 🎉 ¡Listo!

Una vez completados estos pasos, tu aplicación estará lista para usar Google OAuth. Los usuarios podrán hacer clic en "Continuar con Google" y serán redirigidos a Google para autenticarse.


