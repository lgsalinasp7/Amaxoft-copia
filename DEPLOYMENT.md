# 🚀 Guía de Despliegue - Amaxoft Admin

Esta guía te ayudará a desplegar el proyecto Amaxoft en GitHub y Vercel.

## 📋 Prerrequisitos

- ✅ Cuenta en [GitHub](https://github.com)
- ✅ Cuenta en [Vercel](https://vercel.com)
- ✅ Node.js 18+ instalado
- ✅ Git configurado en tu máquina

## 🔄 Fase 1: GitHub (Control de Versiones)

### 1. Crear repositorio en GitHub

1. Ve a [github.com](https://github.com) y crea una cuenta si no tienes una
2. Haz clic en el botón "+" → "New repository"
3. Configuración:
   - **Repository name**: `amaxoft-admin`
   - **Description**: `Sistema completo de gestión administrativa con e-commerce y pasarelas de pago`
   - **Visibility**: Private (recomendado para proyectos privados)
   - **NO** marques "Add a README file" (ya tenemos uno)
4. Haz clic en "Create repository"

### 2. Conectar repositorio local con GitHub

```bash
# Reemplaza TU_USUARIO con tu nombre de usuario de GitHub
git remote add origin https://github.com/TU_USUARIO/amaxoft-admin.git
git branch -M main
git push -u origin main
```

### 3. Verificar en GitHub

1. Ve a tu repositorio en GitHub
2. Verifica que todos los archivos estén subidos
3. Revisa que no haya archivos sensibles (como `.env`)

## 🌐 Fase 2: Vercel (Despliegue Automático)

### 1. Crear cuenta en Vercel

1. Ve a [vercel.com](https://vercel.com)
2. Haz clic en "Sign Up"
3. **Recomendado**: Conecta con tu cuenta de GitHub
4. Completa el proceso de registro

### 2. Importar proyecto desde GitHub

1. En Vercel Dashboard, haz clic en "New Project"
2. Selecciona tu repositorio `amaxoft-admin`
3. Vercel detectará automáticamente que es un proyecto Next.js

### 3. Configurar variables de entorno

En la configuración del proyecto en Vercel, agrega estas variables:

```env
# Base de Datos (reemplaza con tus valores reales)
DATABASE_URL="postgresql://username:password@host:port/database"

# Supabase (reemplaza con tus valores reales)
NEXT_PUBLIC_SUPABASE_URL="your-supabase-url"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-supabase-service-role-key"

# Pasarelas de Pago (opcional por ahora)
STRIPE_SECRET_KEY="your-stripe-secret-key"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="your-stripe-publishable-key"
MERCADOPAGO_ACCESS_TOKEN="your-mercadopago-access-token"
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY="your-mercadopago-public-key"

# URL de la aplicación
NEXT_PUBLIC_APP_URL="https://tu-app.vercel.app"
```

### 4. Configurar build settings

Vercel detectará automáticamente la configuración, pero puedes verificar:

- **Framework Preset**: Next.js
- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`

### 5. Desplegar

1. Haz clic en "Deploy"
2. Vercel construirá y desplegará tu aplicación
3. Obtendrás una URL como: `https://amaxoft-admin-xyz.vercel.app`

## 🔧 Configuración Post-Despliegue

### 1. Configurar dominio personalizado (opcional)

1. En Vercel Dashboard → Settings → Domains
2. Agrega tu dominio personalizado
3. Configura los registros DNS según las instrucciones

### 2. Configurar base de datos

1. **Opción A - Supabase (Recomendado)**:
   - Crea un proyecto en [supabase.com](https://supabase.com)
   - Obtén las credenciales de conexión
   - Actualiza las variables de entorno en Vercel

2. **Opción B - PostgreSQL local**:
   - Usa un servicio como Railway, PlanetScale, o Neon
   - Configura las variables de entorno

### 3. Ejecutar migraciones de Prisma

```bash
# En tu máquina local, conecta a la base de datos de producción
npx prisma migrate deploy
npx prisma generate
```

## 🚨 Troubleshooting

### Error: "Module not found"

- Verifica que todas las dependencias estén en `package.json`
- Ejecuta `npm install` localmente para verificar

### Error: "Environment variables missing"

- Verifica que todas las variables estén configuradas en Vercel
- Asegúrate de que los nombres coincidan exactamente

### Error: "Database connection failed"

- Verifica la URL de la base de datos
- Asegúrate de que la base de datos esté accesible desde Vercel

### Error: "Build failed"

- Revisa los logs de build en Vercel
- Verifica que no haya errores de TypeScript
- Asegúrate de que todos los imports sean correctos

## 📊 Monitoreo

### 1. Analytics de Vercel

- Ve a tu proyecto en Vercel Dashboard
- Revisa las métricas de rendimiento
- Monitorea los errores en tiempo real

### 2. Logs

- En Vercel Dashboard → Functions
- Revisa los logs de las funciones serverless
- Monitorea el rendimiento

## 🔄 Actualizaciones

### Despliegue automático

- Cada vez que hagas push a `main` en GitHub
- Vercel automáticamente desplegará los cambios

### Despliegue manual

```bash
# Hacer cambios
git add .
git commit -m "Update: descripción de cambios"
git push origin main
```

## 🛡️ Seguridad

### Variables de entorno

- ✅ Nunca subas `.env` a GitHub
- ✅ Usa variables de entorno en Vercel
- ✅ Rota las claves regularmente

### Base de datos

- ✅ Usa conexiones SSL
- ✅ Configura firewalls apropiados
- ✅ Haz backups regulares

## 📞 Soporte

Si tienes problemas:

1. Revisa los logs en Vercel
2. Verifica la documentación de Next.js
3. Consulta la documentación de Vercel
4. Abre un issue en el repositorio

---

**¡Tu aplicación Amaxoft estará lista para producción! 🎉**
