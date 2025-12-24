# Configuración Multi-Tenant - Amaxoft ADM

Este documento describe cómo configurar el sistema multi-tenant para el producto ADM (Gestión Empresarial).

## ✅ Estado Actual del Sistema

El sistema multi-tenant está **CONFIGURADO Y FUNCIONANDO** con los siguientes recursos:

| Recurso           | Valor                              | Estado         |
| ----------------- | ---------------------------------- | -------------- |
| Neon Project ID   | `plain-shape-31663852`             | ✅ Activo      |
| Neon Main Branch  | `br-green-cake-ahwwshfx`           | ✅ Activo      |
| Neon Organization | `org-aged-sound-67724576`          | ✅ Activo      |
| Vercel Team ID    | `team_MlVjALQunsaQSFQPmNj1rWB8`    | ✅ Activo      |
| Vercel Project    | `prj_wgqpHjTs4wwB8S33I0vVBJW2yVa2` | ✅ Activo      |
| Dominio Principal | `amaxoft.com`                      | ✅ Configurado |

## Variables de Entorno Requeridas

Agrega las siguientes variables a tu archivo `.env.local`:

```env
# ============================================
# NEON DATABASE - Multi-Tenant Configuration
# ============================================

# API Key de Neon (obtener desde: https://console.neon.tech/app/settings/api-keys)
# ⚠️ IMPORTANTE: Debes crear esta API Key manualmente
NEON_API_KEY=neon_api_key_xxxxxxxxxxxxxxxxxxxxxxxx

# ID del proyecto Neon (YA CONOCIDO)
NEON_PROJECT_ID=plain-shape-31663852

# Branch principal del proyecto Neon (YA CONOCIDO)
NEON_MAIN_BRANCH_ID=br-green-cake-ahwwshfx

# ============================================
# IMPERSONATION (Acceso como Admin a Tenants)
# ============================================

# Secret para tokens de impersonación (generar uno seguro)
# Puedes generar uno con: openssl rand -hex 32
IMPERSONATION_SECRET=tu_secret_seguro_de_al_menos_32_caracteres

# ============================================
# TENANT CONFIGURATION
# ============================================

# URL base de la aplicación
NEXT_PUBLIC_APP_URL=https://amaxoft.com

# Dominio base para subdomains de tenants
# En desarrollo: localhost:3000
# En producción: amaxoft.com
TENANT_BASE_DOMAIN=amaxoft.com
```

## Obtener Credenciales de Neon

### ✅ Project ID y Branch ID (YA CONOCIDOS)

No necesitas buscar estos valores, ya están identificados:

- **Project ID**: `plain-shape-31663852`
- **Main Branch ID**: `br-green-cake-ahwwshfx`

### ⚠️ API Key de Neon (ÚNICO PASO MANUAL REQUERIDO)

1. Ve a [Neon Console - API Keys](https://console.neon.tech/app/settings/api-keys)
2. Click en **Create new API Key**
3. Nombre sugerido: `amaxoft-admin-multi-tenant`
4. Copia la key generada (solo se muestra una vez)
5. Pégala en tu archivo `.env.local` como `NEON_API_KEY`

## Configuración en Vercel

### ✅ Dominios Actuales Configurados

El proyecto ya tiene configurados:

- `amaxoft.com` (dominio principal)
- `amaxoft-admin.vercel.app`
- `amaxoft-admin-amaxofts-projects.vercel.app`

### 1. Variables de Entorno

En el dashboard de Vercel:

1. Ve a [tu proyecto](https://vercel.com/amaxofts-projects/amaxoft-admin/settings/environment-variables)
2. Agrega las siguientes variables:

| Variable               | Valor                                | Entornos                         |
| ---------------------- | ------------------------------------ | -------------------------------- |
| `NEON_API_KEY`         | `(tu API key de Neon)`               | Production, Preview, Development |
| `NEON_PROJECT_ID`      | `plain-shape-31663852`               | Production, Preview, Development |
| `NEON_MAIN_BRANCH_ID`  | `br-green-cake-ahwwshfx`             | Production, Preview, Development |
| `IMPERSONATION_SECRET` | `(generar con openssl rand -hex 32)` | Production, Preview, Development |
| `TENANT_BASE_DOMAIN`   | `amaxoft.com`                        | Production                       |
| `TENANT_BASE_DOMAIN`   | `localhost:3000`                     | Development, Preview             |

### 2. Wildcard Subdomain (REQUERIDO)

Para que funcionen los subdominios de tenants (ej: `empresa-demo.amaxoft.com`):

1. Ve a [Settings → Domains](https://vercel.com/amaxofts-projects/amaxoft-admin/settings/domains)
2. Agrega el wildcard: `*.amaxoft.com`
3. En tu proveedor de DNS (donde compraste `amaxoft.com`), agrega:
   - `CNAME` record: `*` → `cname.vercel-dns.com`

### 3. Verificar Configuración DNS

```bash
# En PowerShell, verificar que el wildcard funciona:
nslookup empresa-test.amaxoft.com
```

Debería resolver a los servidores de Vercel (76.76.21.21 o similar).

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

- URL: `https://{slug}.amaxoft.com` (ej: `https://brasaybarril.amaxoft.com`)
- Credenciales: Las mismas del usuario principal que compró el ADM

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

---

## 🚀 Checklist de Configuración

### Configuración Local (Desarrollo)

- [ ] Crear API Key en [Neon Console](https://console.neon.tech/app/settings/api-keys)
- [ ] Agregar variables a `.env.local`:
  ```env
  NEON_API_KEY=tu_api_key_aqui
  NEON_PROJECT_ID=plain-shape-31663852
  NEON_MAIN_BRANCH_ID=br-green-cake-ahwwshfx
  IMPERSONATION_SECRET=tu_secret_aqui
  TENANT_BASE_DOMAIN=localhost:3000
  ```
- [ ] Reiniciar el servidor de desarrollo (`npm run dev`)
- [ ] Probar en `http://localhost:3000/dashboard/empresas`

### Configuración Producción (Vercel)

- [ ] Agregar variables de entorno en [Vercel Dashboard](https://vercel.com/amaxofts-projects/amaxoft-admin/settings/environment-variables)
- [ ] Configurar wildcard domain `*.amaxoft.com` en [Domains](https://vercel.com/amaxofts-projects/amaxoft-admin/settings/domains)
- [ ] Configurar registro CNAME `*` → `cname.vercel-dns.com` en tu proveedor DNS
- [ ] Esperar propagación DNS (hasta 48 horas)
- [ ] Verificar con `nslookup test.amaxoft.com`

### Probar el Sistema

1. Ve a `/dashboard/empresas`
2. Crea un tenant de prueba
3. Haz clic en "Aprovisionar"
4. Verifica que el branch se creó en [Neon Branches](https://console.neon.tech/app/projects/plain-shape-31663852/branches)
5. Accede al subdomain del tenant (ej: `empresa-demo.amaxoft.com`)
