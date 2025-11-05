# 🎯 Estrategia de Limpieza para Desarrollo

## 📌 Contexto

- **Fase**: Desarrollo y pruebas
- **Estado**: Aún no en producción
- **Objetivo**: Limpiar historial de Git sin interrumpir el desarrollo
- **Credenciales**: NO revocar ahora (solo limpiar del historial)

---

## ✅ QUÉ HACER (Estrategia Simple)

### **OPCIÓN RECOMENDADA: Limpiar Solo el Historial de Git**

**Ventajas:**

- ✅ No requiere revocar credenciales (estás en desarrollo)
- ✅ No pierdes datos de prueba
- ✅ Puedes seguir trabajando normalmente
- ✅ Las credenciales quedan fuera del historial público
- ✅ Cuando vayas a producción, ahí cambias todo

**Desventajas:**

- ⚠️ Las credenciales antiguas siguen funcionando (pero están solo en tu .env.local)
- ⚠️ Si alguien clona el repo antiguo, verá las credenciales en el historial

---

## 🚀 PROCESO SIMPLIFICADO (3 Pasos)

### **PASO 1: Commitear Cambios de Limpieza** ✅

Primero, guardar los archivos que ya limpiaste:

```powershell
# Agregar solo los archivos de seguridad (sin los otros cambios)
git add env.example
git add env.production.example
git add env.development.example
git add CONFIGURACION_RESEND_VERCEL.md
git add CONFIGURACION_VARIABLES_VERCEL.md
git add scripts/setup-neon-database.js
git add scripts/setup-env.js
git add scripts/seed-mock-data.sh
git add ANALISIS_SEGURIDAD_CREDENCIALES.md

# Commit
git commit -m "security: remove exposed credentials from repository files"
```

### **PASO 2: Limpiar Historial de Git** 🔧

**Opción A: Usar BFG Repo-Cleaner (Recomendado - Más Simple)**

```powershell
# 1. Crear archivo con texto a reemplazar
@"
npg_5Duv4nORzILK
re_7ja6J9XK_JpUkevarVqPCADnADtvfZx6e
"@ | Out-File -FilePath passwords.txt -Encoding utf8

# 2. Clonar repositorio como mirror (requiere clonar en otra carpeta)
cd C:\proyectoRicardo
git clone --mirror https://github.com/amaxoftcolombia-stack/amaxoft-admin.git amaxoft-admin-clean.git
cd amaxoft-admin-clean.git

# 3. Si tienes BFG instalado:
bfg --replace-text ..\passwords.txt .

# 4. Limpiar y forzar push
git reflog expire --expire=now --all
git gc --prune=now --aggressive
git push --force
```

**Opción B: git filter-branch (Nativo - Sin Instalar Nada)**

```powershell
# Reemplazar credenciales en TODO el historial
git filter-branch --force --tree-filter '
if [ -f env.example ]; then
    sed -i "s/npg_5Duv4nORzILK/[REDACTED]/g" env.example
    sed -i "s/re_7ja6J9XK_JpUkevarVqPCADnADtvfZx6e/[REDACTED]/g" env.example
fi
if [ -f CONFIGURACION_RESEND_VERCEL.md ]; then
    sed -i "s/re_7ja6J9XK_JpUkevarVqPCADnADtvfZx6e/[REDACTED]/g" CONFIGURACION_RESEND_VERCEL.md
fi
if [ -f CONFIGURACION_VARIABLES_VERCEL.md ]; then
    sed -i "s/npg_5Duv4nORzILK/[REDACTED]/g" CONFIGURACION_VARIABLES_VERCEL.md
fi
if [ -f scripts/setup-neon-database.js ]; then
    sed -i "s/npg_5Duv4nORzILK/[REDACTED]/g" scripts/setup-neon-database.js
fi
' --prune-empty --tag-name-filter cat -- --all
```

**Opción C: Nueva Branch Limpia (MÁS SIMPLE - Recomendada para Desarrollo)** ⭐

```powershell
# 1. Crear nueva branch desde el commit limpio actual
git checkout -b main-clean

# 2. Verificar que está limpia
git log --all --grep="password\|api.*key\|secret" -i

# 3. Eliminar referencia a main antigua localmente
git branch -D main

# 4. Renombrar main-clean a main
git branch -m main-clean main

# 5. Forzar push (esto reemplaza main en GitHub)
git push origin main --force
```

### **PASO 3: Verificar** ✅

```powershell
# Verificar que no hay credenciales en el historial
git log --all -p | Select-String -Pattern "npg_5Duv4nORzILK|re_7ja6J9XK"

# Si no encuentra nada, está limpio
```

---

## 🎯 RECOMENDACIÓN PARA TU CASO

**Como estás en desarrollo y solo trabajas tú (o equipo pequeño):**

### **OPCIÓN MÁS SIMPLE: Nueva Branch Limpia**

**Ventajas:**

- ✅ No requiere instalar nada
- ✅ No requiere reescribir todo el historial
- ✅ Puedes seguir trabajando inmediatamente
- ✅ El historial antiguo sigue existiendo en otra rama (pero no se usa)
- ✅ Cuando vayas a producción, haces el cambio completo de credenciales

**Proceso:**

1. **Commitear cambios actuales** (los archivos limpiados)
2. **Crear nueva branch limpia** desde el commit actual
3. **Hacerla la branch principal** (main)
4. **Listo** - Puedes seguir trabajando

**Nota:** El historial antiguo con credenciales seguirá existiendo técnicamente, pero:

- No estará en la branch principal
- No será visible en GitHub (si haces force push)
- No afectará tu trabajo diario
- Cuando vayas a producción, ahí sí cambias todas las credenciales

---

## 📋 CHECKLIST SIMPLIFICADO

- [ ] Commitear archivos limpiados
- [ ] Crear nueva branch limpia (o limpiar historial)
- [ ] Verificar que funciona
- [ ] Continuar desarrollando normalmente
- [ ] **Cuando vayas a producción**: Cambiar todas las credenciales

---

## ⚠️ IMPORTANTE

**Para producción (cuando llegue el momento):**

1. Cambiar todas las credenciales (BD, Resend, JWT)
2. Actualizar variables en Vercel
3. Hacer un reseteo completo de seguridad
4. Implementar pre-commit hooks para prevenir esto

**Por ahora (desarrollo):**

- ✅ Limpiar el historial de Git
- ✅ Continuar desarrollando
- ✅ No perder datos de prueba

---

## 🚀 ¿Listo para Proceder?

Si estás de acuerdo, puedo ayudarte a:

1. Commitear los archivos limpiados
2. Crear la nueva branch limpia
3. Hacerla la principal

¿Procedemos con la Opción C (Nueva Branch Limpia)?
