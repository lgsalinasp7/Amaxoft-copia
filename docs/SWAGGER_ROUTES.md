# 📚 SWAGGER - Rutas de Documentación API

## ✅ URLs para Acceder a la Documentación

### **Desarrollo Local** (localhost:3000)

| Endpoint               | Descripción                                  | URL                                        |
| ---------------------- | -------------------------------------------- | ------------------------------------------ |
| **Hub Central**        | Centro de información de todos los endpoints | `http://localhost:3000/api/docs`           |
| **Swagger UI**         | Interfaz interactiva (RECOMENDADO)           | `http://localhost:3000/swagger-test`       |
| **JSON Specification** | Especificación OpenAPI en JSON               | `http://localhost:3000/api/swagger.json`   |
| **Swagger Vercel**     | Especificación optimizada para Vercel        | `http://localhost:3000/api/swagger-vercel` |

---

### **Producción** (tu dominio en Vercel)

| Endpoint               | Descripción                                  | URL                                                |
| ---------------------- | -------------------------------------------- | -------------------------------------------------- |
| **Hub Central**        | Centro de información de todos los endpoints | `https://tu-dominio.vercel.app/api/docs`           |
| **Swagger UI**         | Interfaz interactiva (RECOMENDADO)           | `https://tu-dominio.vercel.app/swagger-test`       |
| **JSON Specification** | Especificación OpenAPI en JSON               | `https://tu-dominio.vercel.app/api/swagger.json`   |
| **Swagger Vercel**     | Especificación optimizada para Vercel        | `https://tu-dominio.vercel.app/api/swagger-vercel` |

---

## 🎯 Recomendación: ¿Cuál usar?

### Para **Desarrollo Local**

👉 **`http://localhost:3000/swagger-test`**

- Interfaz interactiva y moderna
- Permite probar endpoints en tiempo real
- Mejor UX para exploración

### Para **Cliente Externo o Herramientas**

👉 **`/api/swagger-vercel`** (o `/api/swagger.json`)

- Especificación completa en JSON
- Compatible con Postman, Insomnia, etc.
- Endpoints desconocidos de tu API

### Para **Troubleshooting**

👉 **`/api/docs`**

- Hub central que lista TODOS los endpoints disponibles
- Información sobre política CORS
- Resumen de categorías de endpoints

---

## 🔐 Cambios de Seguridad Implementados

### **CORS Actualizado**

- ❌ **Antes**: `Access-Control-Allow-Origin: *` (abierto a todos)
- ✅ **Ahora**: Restringido a dominios permitidos:
  - **Desarrollo**: localhost + Vercel preview deployments
  - **Producción**: Solo tu dominio configurado

### **URL Base Corregida**

- ❌ **Antes**: Hardcoded a `amaxoft-admin-bzt1fxmdg-amaxofts-projects.vercel.app` (URL VIEJA)
- ✅ **Ahora**: Dinámico desde `NEXT_PUBLIC_APP_URL` o env vars de Vercel

---

## 🚀 Variables de Entorno Necesarias en Vercel

Para que los Swagger funcionen correctamente en producción, configurar en Vercel:

```env
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://tu-dominio-real.vercel.app
NEXT_PUBLIC_ADMIN_URL=https://admin.tu-dominio-real.vercel.app (opcional)
```

---

## 📋 Endpoints Principales Documentados

Todos estos endpoints están disponibles en la especificación Swagger:

- 🔐 **Authentication**: POST `/api/auth/login`, `/api/auth/register`, `/api/auth/logout`
- 👤 **Users**: GET/POST/PUT `/api/users`, `/api/users/profile`
- 📊 **Projects**: GET/POST/PUT `/api/projects`
- 💰 **Payments**: GET/POST `/api/payments`
- 📄 **Quotations**: GET/POST/PUT `/api/quotations`
- 🏢 **Tenants** (admin): GET/POST `/api/tenants`
- ❤️ **Health**: GET `/api/health`, `/api/health-detailed`

---

## ⚠️ Nota Importante

Si en producción **NO VES** los endpoints en Swagger:

1. Verifica que `NEXT_PUBLIC_APP_URL` esté correcta en Vercel
2. Abre la consola del navegador (F12) → Network → busca `/api/swagger-vercel`
3. Si ves error 403/401, es problema de CORS → revisa configuración en `src/lib/vercel-config.ts`
4. Si ves error 404, probablemente falta `/api/docs` route → ya creada ✅

---

## 🔗 Quick Links

- **Este archivo**: `docs/SWAGGER_ROUTES.md`
- **Configuración**: `src/lib/vercel-config.ts`
- **Swagger-Vercel**: `src/app/api/swagger-vercel/route.ts`
- **Swagger JSON**: `src/app/api/swagger.json/route.ts`
- **Docs Hub**: `src/app/api/docs/route.ts`
