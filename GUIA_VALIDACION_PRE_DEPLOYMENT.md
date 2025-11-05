# ✅ Guía de Validación PRE-DEPLOYMENT

## 🎯 Regla de Oro

**⚠️ NUNCA hacer push a Vercel sin validar el build localmente primero**

```bash
npm run build
```

Si el build falla localmente, **TAMBIÉN fallará en Vercel** (pero con costos de tiempo y recursos).

---

## 📋 Checklist Pre-Deployment (OBLIGATORIO)

Antes de hacer `git push` o desplegar a Vercel, **SIEMPRE** ejecutar:

### 1. ✅ Validar Build Local

```bash
npm run build
```

**Resultado esperado:**

```
✓ Compiled successfully
✓ Linting and checking validity of types
✓ Collecting page data
✓ Generating static pages (47/47)
✓ Collecting build traces
✓ Finalizing page optimization
```

**Si falla:** ❌ **NO HACER PUSH**. Corregir errores primero.

### 2. ✅ Verificar Linter (opcional pero recomendado)

```bash
npm run lint
```

### 3. ✅ Verificar TypeScript (opcional pero recomendado)

```bash
npx tsc --noEmit
```

### 4. ✅ Probar Localmente

```bash
npm run dev
```

Verificar que todo funcione correctamente en http://localhost:3000

---

## 🐛 Errores Comunes y Soluciones

### Error 1: `.errors` vs `.issues` (Zod)

**Error:**

```
Property 'errors' does not exist on type 'ZodError'
```

**Causa:**
En Zod, los errores se acceden con `.issues`, no `.errors`

**Solución:**

```typescript
// ❌ INCORRECTO
details: validation.error.errors;

// ✅ CORRECTO
details: validation.error.issues;
```

---

### Error 2: Campos Opcionales en Prisma

**Error:**

```
Type 'string | undefined' is not assignable to type 'string'
```

**Causa:**
Campos definidos como opcionales en Zod pero requeridos (NOT NULL) en Prisma

**Ejemplo del error:**

```typescript
// Schema Zod
color: z.string().optional()  // Puede ser undefined

// Schema Prisma
color String  // NOT NULL, debe tener valor
```

**Solución:**
Proporcionar valores por defecto:

```typescript
const membership = await prisma.membership.create({
  data: {
    ...validation.data,
    // Valores por defecto para campos requeridos
    color: validation.data.color || "#166099",
    bgGradient: validation.data.bgGradient || "from-blue-500 to-blue-700",
  },
});
```

---

### Error 3: Import/Export de Módulos

**Error:**

```
Module not found: Can't resolve './components/...'
```

**Causa:**
Rutas de importación incorrectas o archivos movidos/eliminados

**Solución:**

1. Verificar que los archivos existan
2. Verificar las rutas de importación
3. Usar alias de importación (`@/`) consistentemente

---

### Error 4: Dependencias Faltantes

**Error:**

```
Module not found: Can't resolve 'some-package'
```

**Solución:**

```bash
npm install some-package
# o
npm install --save-dev some-package
```

Luego volver a ejecutar `npm run build`

---

## 🔧 Proceso de Corrección de Errores

### Paso 1: Ejecutar Build

```bash
npm run build
```

### Paso 2: Leer el Error Completo

Identificar:

- ✅ Archivo con error
- ✅ Línea específica
- ✅ Tipo de error (TypeScript, Linter, etc.)

### Paso 3: Corregir el Error

Aplicar la solución correspondiente según el tipo de error

### Paso 4: Validar Fix

```bash
npm run build
```

Repetir hasta que el build pase exitosamente

---

## 📊 Caso Real: Error Reciente Solucionado

### Problema Original

**Build fallaba con:**

```
Property 'errors' does not exist on type 'ZodError'
```

**Archivos afectados:**

- `src/app/api/memberships/route.ts`
- `src/app/api/memberships/[id]/route.ts`
- `src/app/api/products/route.ts`
- `src/app/api/products/[id]/route.ts`

### Corrección Aplicada

**Cambio en todos los archivos:**

```typescript
// ANTES ❌
details: validation.error.errors;

// DESPUÉS ✅
details: validation.error.issues;
```

### Segundo Error

**Build fallaba con:**

```
Type 'string | undefined' is not assignable to type 'string'
```

**Archivo afectado:**

- `src/app/api/memberships/route.ts` línea 222

### Corrección Aplicada

**Agregado de valores por defecto:**

```typescript
const membership = await prisma.membership.create({
  data: {
    ...validation.data,
    isActive: true,
    // Valores por defecto para campos requeridos en Prisma
    color: validation.data.color || "#166099",
    bgGradient: validation.data.bgGradient || "from-blue-500 to-blue-700",
  },
});
```

### Resultado

✅ **Build exitoso** después de 2 iteraciones de corrección

---

## 🚀 Flujo de Trabajo Recomendado

### 1. Desarrollo Local

```bash
# 1. Iniciar servidor de desarrollo
npm run dev

# 2. Hacer cambios en el código
# ...

# 3. Probar en localhost
# http://localhost:3000
```

### 2. Pre-Commit

```bash
# 1. Ejecutar linter
npm run lint

# 2. Ejecutar build
npm run build

# 3. Si todo pasa, hacer commit
git add .
git commit -m "Descripción de cambios"
```

### 3. Pre-Push

```bash
# 1. Validar build una vez más
npm run build

# 2. Si pasa, hacer push
git push origin develop
```

---

## ⏱️ Tiempos de Build

### Local (Tu Máquina)

- **Tiempo promedio:** 20-30 segundos
- **Costo:** $0
- **Iteraciones:** Ilimitadas

### Vercel (Cloud)

- **Tiempo promedio:** 45-60 segundos
- **Costo:** Consume minutos de build del plan
- **Límite:** Dependiendo del plan

**Conclusión:** ✅ Es **mucho más eficiente** validar localmente

---

## 📝 Script de Validación Automatizada (Opcional)

Puedes crear un script que valide todo automáticamente:

**`scripts/pre-push.sh`:**

```bash
#!/bin/bash

echo "🔍 Validando código antes del push..."

echo "1️⃣ Ejecutando linter..."
npm run lint || exit 1

echo "2️⃣ Ejecutando build..."
npm run build || exit 1

echo "✅ Todas las validaciones pasaron. Listo para push!"
```

**Uso:**

```bash
chmod +x scripts/pre-push.sh
./scripts/pre-push.sh && git push
```

---

## 🎓 Lecciones Aprendidas

### ✅ Hacer Siempre

1. Ejecutar `npm run build` antes de push
2. Leer los errores completos (no solo la primera línea)
3. Corregir errores uno por uno
4. Verificar schemas de Zod vs Prisma coincidan
5. Usar valores por defecto para campos opcionales
6. Probar funcionalidad crítica en localhost

### ❌ Nunca Hacer

1. Push sin validar build
2. Ignorar warnings del linter
3. Asumir que "compilará en Vercel"
4. Hacer múltiples cambios sin probar
5. Confiar solo en el editor (puede estar desactualizado)

---

## 🔄 Workflow Visual

```
┌─────────────────┐
│  Hacer Cambios  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  npm run build  │ ◄─── PUNTO CRÍTICO
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌───────┐ ┌──────┐
│ ✅ OK │ │ ❌ ERROR │
└───┬───┘ └───┬──┘
    │         │
    │         ▼
    │    ┌──────────┐
    │    │ Corregir │
    │    └────┬─────┘
    │         │
    │         └──────┐
    │                │
    ▼                ▼
┌─────────────────────┐
│   git commit/push   │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│  Deploy en Vercel   │
└─────────────────────┘
         │
         ▼
    ✅ Exitoso
```

---

## 📊 Estadísticas de Tiempo

### Sin Validación Local

```
Cambio → Push → Build Vercel (falla) → Corregir → Push → Build Vercel
Tiempo total: ~5-10 minutos por error
```

### Con Validación Local

```
Cambio → Build Local (falla) → Corregir → Build Local (OK) → Push → Deploy
Tiempo total: ~2-3 minutos por error
```

**Ahorro:** ⚡ **50-70% de tiempo** usando validación local

---

## 🎯 Resumen Ejecutivo

### 1 Regla Simple

```bash
# Antes de CUALQUIER git push:
npm run build
```

### Si Build Pasa ✅

→ Hacer push con confianza

### Si Build Falla ❌

→ Corregir errores PRIMERO
→ NO hacer push hasta que pase

---

## 🆘 Ayuda Rápida

### Build Falla - ¿Qué Hacer?

1. **Leer el error completo** (no solo la primera línea)
2. **Identificar archivo y línea**
3. **Buscar en esta guía** el tipo de error
4. **Aplicar solución**
5. **Ejecutar `npm run build` de nuevo**
6. **Repetir hasta que pase**

### Build Pasa - ¿Qué Hacer?

1. **Hacer commit:**

   ```bash
   git add .
   git commit -m "Descripción"
   ```

2. **Hacer push:**

   ```bash
   git push origin develop
   ```

3. **Verificar deployment en Vercel:**
   - Dashboard de Vercel
   - Logs de deployment
   - URL de producción

---

## ✅ Estado Actual

**Fecha:** 2025-10-20

**Último Build:** ✅ **EXITOSO**

**Archivos Corregidos:**

- `src/app/api/memberships/route.ts` (`.errors` → `.issues`, valores por defecto)
- `src/app/api/memberships/[id]/route.ts` (`.errors` → `.issues`)
- `src/app/api/products/route.ts` (`.errors` → `.issues`)
- `src/app/api/products/[id]/route.ts` (`.errors` → `.issues`)

**Listo para:** 🚀 **DEPLOYMENT a Vercel**

---

## 📞 Contacto

Si encuentras un error que no está documentado aquí, agrégalo a esta guía para referencia futura.

**Recuerda:** ⚠️ **Build local PRIMERO, deployment DESPUÉS**
