# 🔧 Configuración de Variables de Entorno en Vercel

## 🎯 Objetivo

Configurar las variables de entorno de Neon en Vercel para que la base de datos funcione correctamente en producción.

## ✅ Variables de Neon Verificadas (Activas)

Las siguientes variables están funcionando en Neon:

- ✅ **Host**: `ep-shy-night-adsnwd3x-pooler.c-2.us-east-1.aws.neon.tech`
- ✅ **Usuario**: `neondb_owner`
- ✅ **Database**: `neondb`
- ✅ **Conexión**: Verificada y funcionando

## 📋 Variables a Configurar en Vercel

### 1. Variables de Base de Datos (REQUERIDAS)

```bash
# Variable principal para Prisma
# Obtén tu DATABASE_URL desde el dashboard de Neon: https://console.neon.tech
DATABASE_URL=postgresql://username:password@host:port/database?sslmode=require&pgbouncer=true&connect_timeout=15

# Variable alternativa sin pooling (opcional)
# Obtén tu DATABASE_URL_UNPOOLED desde el dashboard de Neon
DATABASE_URL_UNPOOLED=postgresql://username:password@host:port/database?sslmode=require
```

### 2. Variables de Autenticación (REQUERIDAS)

```bash
# Genera secrets seguros con: openssl rand -base64 32
NEXTAUTH_SECRET=your-secure-secret-key-here-CHANGE-THIS
JWT_SECRET=your-secure-jwt-secret-key-here-CHANGE-THIS
NEXTAUTH_URL=https://amaxoft-admin-40r49oecp-amaxofts-projects.vercel.app
```

### 3. Variables de Entorno General (REQUERIDAS)

```bash
NODE_ENV=production
```

### 4. Variables de Neon Auth (SI LAS USAS)

```bash
NEXT_PUBLIC_STACK_PROJECT_ID=****************************
NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY=****************************************
STACK_SECRET_SERVER_KEY=***********************
```

## 🚀 Pasos para Configurar en Vercel

### Opción A: Desde el Dashboard de Vercel (RECOMENDADO)

1. **Acceder al proyecto**:
   - Ve a [https://vercel.com](https://vercel.com)
   - Selecciona el proyecto `amaxoft-admin`

2. **Ir a Settings**:
   - Click en la pestaña **Settings** (arriba)
   - En el menú lateral, selecciona **Environment Variables**

3. **Agregar cada variable**:
   - Click en **Add New**
   - **Key**: `DATABASE_URL`
   - **Value**: `[Obtén tu DATABASE_URL desde el dashboard de Neon: https://console.neon.tech]`
   - **Environments**: Selecciona `Production`, `Preview`, y `Development`
   - Click en **Save**

4. **Repetir para todas las variables**:
   - `DATABASE_URL_UNPOOLED`
   - `NEXTAUTH_SECRET`
   - `JWT_SECRET`
   - `NEXTAUTH_URL`
   - `NODE_ENV`
   - (Opcional) Variables de Neon Auth

### Opción B: Desde Vercel CLI

```bash
# Instalar Vercel CLI (si no lo tienes)
npm i -g vercel

# Login en Vercel
vercel login

# Configurar variables
vercel env add DATABASE_URL production
# Pegar el valor cuando lo pida

vercel env add NEXTAUTH_SECRET production
# Pegar el valor cuando lo pida

vercel env add JWT_SECRET production
# Pegar el valor cuando lo pida

vercel env add NEXTAUTH_URL production
# Pegar el valor cuando lo pida

vercel env add NODE_ENV production
# Escribir: production
```

### Opción C: Importar desde archivo .env

1. **Crear archivo temporal** `vercel-env.txt`:

```bash
# Obtén estos valores desde tus servicios respectivos
DATABASE_URL="postgresql://username:password@host:port/database?sslmode=require&pgbouncer=true&connect_timeout=15"
DATABASE_URL_UNPOOLED="postgresql://username:password@host:port/database?sslmode=require"
# Genera con: openssl rand -base64 32
NEXTAUTH_SECRET="your-secure-secret-key-here-CHANGE-THIS"
JWT_SECRET="your-secure-jwt-secret-key-here-CHANGE-THIS"
NEXTAUTH_URL="https://amaxoft-admin-40r49oecp-amaxofts-projects.vercel.app"
NODE_ENV="production"
```

2. **Copiar y pegar** manualmente en el Dashboard de Vercel

## 🔄 Redeploy Después de Configurar

Después de agregar las variables, **DEBES HACER UN REDEPLOY**:

### Opción 1: Desde Dashboard

1. Ve a **Deployments**
2. Click en el deployment más reciente
3. Click en el botón de menú (3 puntos)
4. Selecciona **Redeploy**

### Opción 2: Desde CLI

```bash
vercel --prod
```

### Opción 3: Hacer un nuevo push

```bash
git commit --allow-empty -m "chore: trigger redeploy con variables de entorno"
git push origin main
```

## ✅ Verificar que Funciona

Después del redeploy, prueba:

```bash
curl https://amaxoft-admin-40r49oecp-amaxofts-projects.vercel.app/api/health
```

**Resultado esperado**:

```json
{
  "success": true,
  "message": "Sistema AMAXOFT funcionando correctamente",
  "services": {
    "database": {
      "status": "healthy",
      "connection": "connected",
      "tables": 35
    }
  }
}
```

## 🚨 Problemas Comunes

### Error: "Can't reach database server"

- ✅ **Solución**: Verifica que `DATABASE_URL` esté correctamente configurada
- ✅ **Verifica**: Que tenga `?sslmode=require&pgbouncer=true&connect_timeout=15`

### Error: "NEXTAUTH_SECRET is not defined"

- ✅ **Solución**: Agrega `NEXTAUTH_SECRET` y `JWT_SECRET`
- ✅ **Genera nuevos secrets** si es necesario:

```bash
# En tu terminal local
openssl rand -base64 32
```

### Error: "Database timeout"

- ✅ **Solución**: Usa la URL con pooling (la primera)
- ✅ **Verifica**: Que tengas `connect_timeout=15` en la URL

### Variables no se aplican

- ✅ **Solución**: Hacer un redeploy completo
- ⚠️ **Nota**: Las variables solo se aplican en nuevos deployments

## 📊 Checklist de Configuración

- [ ] DATABASE_URL configurada en Production
- [ ] DATABASE_URL configurada en Preview
- [ ] DATABASE_URL configurada en Development
- [ ] NEXTAUTH_SECRET configurada
- [ ] JWT_SECRET configurada
- [ ] NEXTAUTH_URL configurada
- [ ] NODE_ENV=production configurada
- [ ] Redeploy realizado
- [ ] Health check devuelve success: true
- [ ] Base de datos reporta status: "healthy"

## 🎯 Próximo Paso

**Después de configurar las variables**:

1. ✅ Guardar todas las variables en Vercel
2. ✅ Hacer un redeploy
3. ✅ Probar el endpoint `/api/health`
4. ✅ Verificar que Swagger funciona
5. ✅ Probar login en la aplicación

---

**¿Necesitas ayuda adicional?**

- Si tienes problemas, revisa los logs del deployment en Vercel
- Puedes ver los logs en: `https://vercel.com/amaxofts-projects/amaxoft-admin`
