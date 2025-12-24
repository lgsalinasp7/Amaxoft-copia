# Configuración Multi-Tenant - Amaxoft ADM

Este documento describe cómo configurar el sistema multi-tenant para el producto ADM (Gestión Empresarial).

## Variables de Entorno Requeridas

Agrega las siguientes variables a tu archivo `.env`:

```env
# ============================================
# NEON DATABASE - Multi-Tenant Configuration
# ============================================

# API Key de Neon (obtener desde: https://console.neon.tech/app/settings/api-keys)
NEON_API_KEY=neon_api_key_xxxxxxxxxxxxxxxxxxxxxxxx

# ID del proyecto Neon (se encuentra en la URL del dashboard de Neon)
NEON_PROJECT_ID=project_id_xxxxxxxx

# Branch principal del proyecto Neon (generalmente "main" o "br-xxxxx")
NEON_MAIN_BRANCH_ID=br-xxxxxxxx

# ============================================
# IMPERSONATION (Acceso como Admin a Tenants)
# ============================================

# Secret para tokens de impersonación (generar uno seguro)
IMPERSONATION_SECRET=tu_secret_seguro_de_al_menos_32_caracteres

# ============================================
# TENANT CONFIGURATION
# ============================================

# URL base de la aplicación (para construir URLs de tenants)
NEXT_PUBLIC_APP_URL=https://tudominio.com

# Dominio base para subdomains de tenants
# En desarrollo: localhost:3000
# En producción: tudominio.com
TENANT_BASE_DOMAIN=tudominio.com
```

## Obtener Credenciales de Neon

### 1. API Key de Neon

1. Ve a [Neon Console](https://console.neon.tech)
2. Navega a **Settings** → **API Keys**
3. Click en **Create new API Key**
4. Copia la key generada (solo se muestra una vez)

### 2. Project ID de Neon

1. Ve a [Neon Console](https://console.neon.tech)
2. Selecciona tu proyecto
3. El ID está en la URL: `https://console.neon.tech/app/projects/[PROJECT_ID]`

### 3. Main Branch ID de Neon

1. Ve a tu proyecto en Neon Console
2. Navega a **Branches**
3. Copia el ID del branch principal (generalmente `main` o comienza con `br-`)

## Configuración en Vercel

### 1. Variables de Entorno

En el dashboard de Vercel:

1. Ve a tu proyecto → **Settings** → **Environment Variables**
2. Agrega todas las variables mencionadas arriba

### 2. Wildcard Subdomain

Para que funcionen los subdominios de tenants:

1. Ve a **Settings** → **Domains**
2. Agrega tu dominio principal (ej: `tudominio.com`)
3. Agrega el wildcard: `*.tudominio.com`
4. Configura los DNS en tu proveedor:
   - `A` record: `tudominio.com` → IP de Vercel
   - `CNAME` record: `*.tudominio.com` → `cname.vercel-dns.com`

### 3. Verificar Configuración DNS

```
# En terminal, verificar que el wildcard funciona:
nslookup test.tudominio.com
```

Debería resolver a los servidores de Vercel.

## Flujo de Creación de Tenant

### 1. Compra del Producto ADM

Cuando un cliente compra el producto "Gestión Empresarial ADM" (SKU: ADM-001):

```
Usuario → Landing Page → Selecciona ADM → Genera Cotización →
Paga → Se crea registro en tabla `tenants` con status PENDING
```

### 2. Aprovisionamiento por Admin

Un administrador de Amaxoft debe:

1. Ir a **Dashboard** → **Empresas**
2. Ver el tenant en estado "Pendiente"
3. Click en **"Aprovisionar"**

Esto ejecuta automáticamente:

- Crear branch en Neon (`neon-{slug}`)
- Ejecutar migraciones en el branch
- Guardar connection URL
- Cambiar status a ACTIVE

### 3. Acceso del Cliente

Una vez activo, el cliente puede acceder:

- URL: `https://{slug}.tudominio.com`
- Credenciales: Las mismas del usuario principal

### 4. Acceso de Admin (Impersonación)

Los administradores pueden:

1. Ir a **Dashboard** → **Empresas** → Ver empresa
2. Click en **"Acceder como Admin"**
3. Se abre nueva pestaña con sesión autenticada en el tenant

## Estructura de Base de Datos

### Base de Datos Principal (Amaxoft Admin)

Contiene:

- Usuarios, productos, cotizaciones, órdenes
- Tabla `tenants` con metadata de cada empresa

### Bases de Datos de Tenants (Neon Branches)

Cada tenant tiene su propio branch con:

- `usuarios_tenant` - Usuarios de la empresa
- `ordenes_trabajo` - Órdenes de trabajo (proyectos)
- `actividades` - Tareas de cada orden
- `recursos_humanos` / `recursos_materiales`
- `registros_horas`
- `plantillas`
- `actas_cierre`

## APIs Disponibles

### Gestión de Tenants (Admin)

```
GET    /api/tenants              # Lista todos los tenants
POST   /api/tenants              # Crea nuevo tenant
GET    /api/tenants/[id]         # Obtiene tenant por ID
PUT    /api/tenants/[id]         # Actualiza tenant
DELETE /api/tenants/[id]         # Elimina tenant

POST   /api/tenants/[id]/provision   # Aprovisiona BD
POST   /api/tenants/[id]/suspend     # Suspende tenant
POST   /api/tenants/[id]/reactivate  # Reactiva tenant
POST   /api/tenants/[id]/impersonate # Genera token de impersonación

GET    /api/tenants/summary      # Métricas de tenants
```

### APIs de Tenant (dentro del subdomain)

```
# Órdenes de Trabajo
GET    /api/tenant/ordenes
POST   /api/tenant/ordenes
GET    /api/tenant/ordenes/[id]
PUT    /api/tenant/ordenes/[id]
DELETE /api/tenant/ordenes/[id]

# Actividades
GET    /api/tenant/ordenes/[id]/actividades
POST   /api/tenant/ordenes/[id]/actividades
...

# Recursos, Plantillas, Reportes, etc.
```

## Troubleshooting

### Error: "NEON_API_KEY no configurada"

Verifica que la variable esté en `.env` y reinicia el servidor.

### Error: "Tenant no encontrado"

El middleware no pudo resolver el subdomain. Verifica:

1. El tenant existe y está ACTIVE
2. El DNS está configurado correctamente
3. El subdomain coincide con el `slug` del tenant

### Error: "Error creando branch en Neon"

1. Verifica que `NEON_API_KEY` tenga permisos suficientes
2. Verifica que `NEON_PROJECT_ID` sea correcto
3. Revisa los logs del servidor para más detalles

### El tenant se creó pero no tiene datos

El branch se creó pero las migraciones no se ejecutaron.

1. Ve a Neon Console → Branches
2. Verifica que el branch existe
3. Ejecuta manualmente las migraciones si es necesario

## Costos Estimados

### Neon

- **Plan Free**: 1 proyecto, branches ilimitados (pausan después de 5 min inactividad)
- **Plan Pro ($19/mes)**: Branches activos 24/7, mejor performance

### Vercel

- **Plan Pro ($20/mes)**: Wildcard domains, más recursos

### Total Estimado

- **Desarrollo**: $0 (planes free)
- **Producción (hasta 50 tenants)**: ~$40-60/mes
- **Producción (100+ tenants)**: Contactar a Neon/Vercel para pricing enterprise
