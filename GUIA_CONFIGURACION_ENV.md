# 🔧 Guía de Configuración de Variables de Entorno

## ⚠️ Problema Detectado

Tu archivo `.env.local` tiene valores de ejemplo en lugar de valores reales. Necesitas reemplazarlos con tus credenciales reales.

---

## 📋 Variables que Necesitas Corregir

### 1. **DATABASE_URL** ❌

**Problema actual:**

```env
DATABASE_URL="postgresql://username:password@host:port/database..."
```

**Solución:**

1. **Ve a tu dashboard de Neon**: https://console.neon.tech
2. **Selecciona tu proyecto**
3. **Copia la Connection String** (debería verse así):

```
postgresql://usuario:contraseña@ep-jolly-morning-ahqdm7y6-pooler.c-3.us-east-1.aws.neon.tech:5432/neondb?sslmode=require
```

4. **Agrega los parámetros adicionales** para evitar errores de timeout:

```env
DATABASE_URL="postgresql://usuario:contraseña@ep-jolly-morning-ahqdm7y6-pooler.c-3.us-east-1.aws.neon.tech:5432/neondb?sslmode=require&pgbouncer=true&connect_timeout=60&pool_timeout=20&connection_limit=10&statement_cache_size=0"
```

**Parámetros importantes:**

- `sslmode=require`: SSL obligatorio para conexiones seguras
- `pgbouncer=true`: Optimiza la conexión para PgBouncer (Neon)
- `connect_timeout=60`: Tiempo máximo para establecer conexión (60 segundos)
- `pool_timeout=20`: Tiempo máximo para obtener conexión del pool (20 segundos)
- `connection_limit=10`: Número máximo de conexiones en el pool
- `statement_cache_size=0`: **CRÍTICO** Desactiva prepared statements (necesario con PgBouncer)

**Ejemplo completo:**

```env
DATABASE_URL="postgresql://neondb_owner:TuPassword123@ep-jolly-morning-ahqdm7y6-pooler.c-3.us-east-1.aws.neon.tech:5432/neondb?sslmode=require&pgbouncer=true&connect_timeout=60&pool_timeout=20&connection_limit=10&statement_cache_size=0"
```

**⚠️ IMPORTANTE:** Estos parámetros previenen el error:

```
prisma:error Error in PostgreSQL connection: Error { kind: Closed, cause: None }
```

Este error ocurre cuando PostgreSQL cierra conexiones inactivas o cuando PgBouncer tiene problemas con prepared statements. Los parámetros anteriores aseguran una reconexión automática y desactivan el caché de statements.

**⚠️ Importante:**

- Si tu contraseña tiene caracteres especiales (`@`, `#`, `%`, etc.), deben estar **codificados** (URL encoded)
- El puerto debe estar presente (generalmente `:5432` para PostgreSQL)
- Usa comillas dobles alrededor de toda la URL

---

### 2. **NEXTAUTH_URL** ❌

**Problema actual:**
Probablemente está vacío o tiene un valor inválido.

**Solución:**

Para desarrollo local:

```env
NEXTAUTH_URL="http://localhost:3000"
```

Para producción (cuando despliegues):

```env
NEXTAUTH_URL="https://tu-dominio.vercel.app"
```

---

## ✅ Variables que Ya Están Correctas

Estas variables ya están configuradas correctamente:

- ✅ `JWT_SECRET`
- ✅ `NEXTAUTH_SECRET`
- ✅ `GOOGLE_CLIENT_ID`
- ✅ `GOOGLE_CLIENT_SECRET`
- ✅ `NEXT_PUBLIC_GOOGLE_CLIENT_ID`

---

## 🔍 Cómo Obtener tu DATABASE_URL de Neon

### Opción 1: Desde el Dashboard

1. Ve a https://console.neon.tech
2. Inicia sesión
3. Selecciona tu proyecto
4. Ve a la sección **"Connection Details"** o **"Connection String"**
5. Copia la cadena de conexión completa
6. Asegúrate de que incluya:
   - Usuario
   - Contraseña
   - Host
   - Puerto (`:5432`)
   - Nombre de la base de datos

### Opción 2: Construirla Manualmente

Si tienes los datos por separado:

```
postgresql://[USUARIO]:[CONTRASEÑA]@[HOST]:[PUERTO]/[BASE_DE_DATOS]?sslmode=require&pgbouncer=true&connect_timeout=60&pool_timeout=20&connection_limit=10&statement_cache_size=0
```

**Ejemplo:**

- Usuario: `neondb_owner`
- Contraseña: `MiPassword123!`
- Host: `ep-jolly-morning-ahqdm7y6-pooler.c-3.us-east-1.aws.neon.tech`
- Puerto: `5432`
- Base de datos: `neondb`

**Resultado:**

```env
DATABASE_URL="postgresql://neondb_owner:MiPassword123!@ep-jolly-morning-ahqdm7y6-pooler.c-3.us-east-1.aws.neon.tech:5432/neondb?sslmode=require&pgbouncer=true&connect_timeout=60&pool_timeout=20&connection_limit=10&statement_cache_size=0"
```

---

## 🔐 Codificación de Caracteres Especiales en Contraseñas

Si tu contraseña tiene caracteres especiales, codifícalos así:

| Carácter      | Código URL |
| ------------- | ---------- |
| `@`           | `%40`      |
| `#`           | `%23`      |
| `%`           | `%25`      |
| `&`           | `%26`      |
| `+`           | `%2B`      |
| `=`           | `%3D`      |
| `?`           | `%3F`      |
| `/`           | `%2F`      |
| `:`           | `%3A`      |
| ` ` (espacio) | `%20`      |

**Ejemplo:**

- Contraseña original: `Mi@Pass#123`
- Contraseña codificada: `Mi%40Pass%23123`
- DATABASE_URL: `postgresql://user:Mi%40Pass%23123@host:5432/db`

---

## ✅ Verificación

Después de corregir tu `.env.local`:

1. **Ejecuta el script de verificación:**

   ```bash
   node scripts/check-env.js
   ```

2. **Deberías ver:**

   ```
   ✅ DATABASE_URL: Configurado correctamente (puerto: 5432)
   ✅ NEXTAUTH_URL: http://localhost:3000
   ```

3. **Reinicia el servidor:**
   ```bash
   # Detén el servidor (Ctrl+C)
   npm run dev
   ```

---

## 🆘 Si Aún Tienes Problemas

1. **Verifica que no haya espacios extra** antes o después de los valores
2. **Asegúrate de usar comillas dobles** alrededor de valores con caracteres especiales
3. **Verifica que el archivo se llame exactamente** `.env.local` (no `.env.local.txt`)
4. **Reinicia el servidor** después de cada cambio
5. **Limpia la caché de Next.js:**
   ```bash
   rm -rf .next
   npm run dev
   ```

---

## 📝 Ejemplo Completo de `.env.local`

```env
# Base de Datos
DATABASE_URL="postgresql://usuario:contraseña@ep-jolly-morning-ahqdm7y6-pooler.c-3.us-east-1.aws.neon.tech:5432/neondb?sslmode=require&pgbouncer=true&connect_timeout=60&pool_timeout=20&connection_limit=10&statement_cache_size=0"

# Autenticación
JWT_SECRET="tu-jwt-secret-aqui-minimo-32-caracteres"
NEXTAUTH_SECRET="tu-nextauth-secret-aqui-minimo-32-caracteres"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth
GOOGLE_CLIENT_ID="765024478816-ds90in0faj8dhodft1i46lbcjt5v4nh7.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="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"
NEXT_PUBLIC_GOOGLE_CLIENT_ID="765024478816-ds90in0faj8dhodft1i46lbcjt5v4nh7.apps.googleusercontent.com"

# Resend Email Service
RESEND_API_KEY="tu-resend-api-key"
RESEND_FROM_EMAIL="noreply@updates.amaxoft.com"
RESEND_FROM_NAME="Amaxoft"
```

---

## 🎯 Próximos Pasos

1. ✅ Corrige `DATABASE_URL` con tus credenciales reales de Neon
2. ✅ Corrige `NEXTAUTH_URL` a `http://localhost:3000`
3. ✅ Ejecuta `node scripts/check-env.js` para verificar
4. ✅ Reinicia el servidor con `npm run dev`
5. ✅ Prueba la aplicación
