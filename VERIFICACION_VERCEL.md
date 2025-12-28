# ✅ Guía de Verificación: Variables de Entorno en Vercel

Esta guía te ayuda a verificar que todas las variables de Mercado Pago estén correctamente configuradas en Vercel.

---

## 🔍 Cómo Verificar en Vercel Dashboard

### Paso 1: Acceder a las Variables de Entorno

1. Ve a [Vercel Dashboard](https://vercel.com/dashboard)
2. Selecciona tu proyecto: **amaxoft-admin**
3. Ve a **Settings** → **Environment Variables**

---

## 📋 Checklist de Variables Requeridas

### ✅ Variables para PRODUCCIÓN

Deben estar configuradas con el entorno **Production** seleccionado:

| Variable                         | Valor Esperado                                                                | ¿Tiene `NEXT_PUBLIC_`? | Estado       |
| -------------------------------- | ----------------------------------------------------------------------------- | ---------------------- | ------------ |
| `NODE_ENV`                       | `production`                                                                  | ❌ No                  | ⬜ Verificar |
| `USE_REAL_MERCADOPAGO`           | `true`                                                                        | ❌ No                  | ⬜ Verificar |
| `NEXT_PUBLIC_MP_PROD_PUBLIC_KEY` | `APP_USR-47ea6542-e733-4ee6-a2c7-d608e66176a7`                                | ✅ Sí                  | ⬜ Verificar |
| `MP_PROD_ACCESS_TOKEN`           | `APP_USR-5766254406546662-122211-719e9a22a9a0c8bb6d660b5f3f1d038a-3068718221` | ❌ No                  | ⬜ Verificar |
| `MP_WEBHOOK_SECRET_PROD`         | `(tu-webhook-secret)`                                                         | ❌ No                  | ⬜ Verificar |
| `NEXT_PUBLIC_APP_URL`            | `https://tudominio.com`                                                       | ✅ Sí                  | ⬜ Verificar |
| `APP_URL`                        | `https://tudominio.com`                                                       | ❌ No                  | ⬜ Verificar |

### ✅ Variables para PREVIEW/DEVELOPMENT (Opcional)

Pueden estar configuradas con **Preview** y **Development** seleccionados:

| Variable                         | Valor Esperado                                                             | ¿Tiene `NEXT_PUBLIC_`? | Estado       |
| -------------------------------- | -------------------------------------------------------------------------- | ---------------------- | ------------ |
| `NEXT_PUBLIC_MP_TEST_PUBLIC_KEY` | `TEST-31f799bd-893c-4229-ba93-afe018e6c55c`                                | ✅ Sí                  | ⬜ Verificar |
| `MP_TEST_ACCESS_TOKEN`           | `TEST-5766254406546662-122211-24ed19c851e0d4c800c919fb2193038e-3068718221` | ❌ No                  | ⬜ Verificar |

---

## 🔐 Verificaciones de Seguridad

### ✅ CORRECTO: Variables Públicas (pueden exponerse)

Estas variables **SÍ deben tener** `NEXT_PUBLIC_` porque están diseñadas para ser públicas:

- ✅ `NEXT_PUBLIC_MP_PROD_PUBLIC_KEY`
- ✅ `NEXT_PUBLIC_MP_TEST_PUBLIC_KEY`
- ✅ `NEXT_PUBLIC_APP_URL`

**Nota**: Vercel mostrará una advertencia amarilla para estas variables. **Es normal y seguro ignorarla** porque las Public Keys de Mercado Pago están diseñadas para ser públicas.

### ❌ INCORRECTO: Variables Secretas (NUNCA deben exponerse)

Estas variables **NO deben tener** `NEXT_PUBLIC_`:

- ❌ `MP_PROD_ACCESS_TOKEN` (sin `NEXT_PUBLIC_`)
- ❌ `MP_TEST_ACCESS_TOKEN` (sin `NEXT_PUBLIC_`)
- ❌ `MP_WEBHOOK_SECRET_PROD` (sin `NEXT_PUBLIC_`)
- ❌ `MP_WEBHOOK_SECRET_TEST` (sin `NEXT_PUBLIC_`)

**⚠️ Si alguna de estas tiene `NEXT_PUBLIC_`, elimínala inmediatamente y créala de nuevo sin el prefijo.**

---

## 📝 Pasos de Verificación Manual

### 1. Verificar Variables de Producción

En Vercel Dashboard → Settings → Environment Variables:

- [ ] Busca `NODE_ENV` → Debe ser `production` para Production
- [ ] Busca `USE_REAL_MERCADOPAGO` → Debe ser `true` para Production
- [ ] Busca `NEXT_PUBLIC_MP_PROD_PUBLIC_KEY` → Debe tener el valor correcto
- [ ] Busca `MP_PROD_ACCESS_TOKEN` → Debe tener el valor correcto (sin `NEXT_PUBLIC_`)
- [ ] Busca `MP_WEBHOOK_SECRET_PROD` → Debe estar configurado (si no, configúralo)
- [ ] Busca `NEXT_PUBLIC_APP_URL` → Debe ser tu dominio de producción
- [ ] Busca `APP_URL` → Debe ser tu dominio de producción

### 2. Verificar Seguridad

- [ ] **NO debe existir** `NEXT_PUBLIC_MP_PROD_ACCESS_TOKEN`
- [ ] **NO debe existir** `NEXT_PUBLIC_MP_TEST_ACCESS_TOKEN`
- [ ] **NO debe existir** `NEXT_PUBLIC_MP_WEBHOOK_SECRET_PROD`
- [ ] **NO debe existir** `NEXT_PUBLIC_MP_WEBHOOK_SECRET_TEST`

### 3. Verificar Entornos

Para cada variable, verifica que esté asignada al entorno correcto:

- **Production**: Variables de producción deben estar solo en `Production`
- **Preview/Development**: Variables de test pueden estar en `Preview` y `Development`

---

## 🚨 Errores Comunes

### Error 1: Variable con `NEXT_PUBLIC_` que no debería tenerlo

**Síntoma**: Ves `NEXT_PUBLIC_MP_PROD_ACCESS_TOKEN` en Vercel

**Solución**:

1. Elimina la variable incorrecta
2. Crea una nueva variable `MP_PROD_ACCESS_TOKEN` (sin `NEXT_PUBLIC_`)
3. Asigna el mismo valor
4. Selecciona solo `Production`

### Error 2: Variable sin `NEXT_PUBLIC_` que debería tenerlo

**Síntoma**: Ves `MP_PROD_PUBLIC_KEY` (sin `NEXT_PUBLIC_`)

**Solución**:

1. Elimina la variable incorrecta
2. Crea una nueva variable `NEXT_PUBLIC_MP_PROD_PUBLIC_KEY` (con `NEXT_PUBLIC_`)
3. Asigna el mismo valor
4. Selecciona `Production`

### Error 3: Advertencia amarilla en Public Key

**Síntoma**: Vercel muestra advertencia para `NEXT_PUBLIC_MP_PROD_PUBLIC_KEY`

**Solución**: **Ignora la advertencia**. Es normal y seguro porque las Public Keys están diseñadas para ser públicas.

---

## ✅ Resumen de Configuración Correcta

### Variables Públicas (Frontend) - Con `NEXT_PUBLIC_`

```env
NEXT_PUBLIC_MP_PROD_PUBLIC_KEY=APP_USR-47ea6542-e733-4ee6-a2c7-d608e66176a7
NEXT_PUBLIC_APP_URL=https://tudominio.com
```

### Variables Secretas (Backend) - Sin `NEXT_PUBLIC_`

```env
MP_PROD_ACCESS_TOKEN=APP_USR-5766254406546662-122211-719e9a22a9a0c8bb6d660b5f3f1d038a-3068718221
MP_WEBHOOK_SECRET_PROD=tu-webhook-secret-produccion
```

---

## 🔗 Enlaces Útiles

- [Vercel Dashboard - Environment Variables](https://vercel.com/dashboard)
- [Panel de Mercado Pago - Webhooks](https://www.mercadopago.com.co/developers/panel)
- [Documentación de Mercado Pago - Credenciales](https://www.mercadopago.com.co/developers/es/docs/credentials)

---

## 📞 Si Necesitas Ayuda

1. Ejecuta el script de verificación local: `npx tsx scripts/verify-vercel-env.ts`
2. Compara con esta guía
3. Verifica manualmente en Vercel Dashboard
4. Si encuentras discrepancias, corrígelas siguiendo esta guía
