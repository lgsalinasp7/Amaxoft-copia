# 📋 GUÍA PRE-LIMPIEZA: Qué Hacer ANTES de Limpiar el Historial de Git

## ⚠️ IMPORTANTE: LEE ESTO COMPLETO ANTES DE PROCEDER

Limpiar el historial de Git es una operación **IRREVERSIBLE** que afectará a todos los colaboradores. Sigue estos pasos EN ORDEN.

---

## 📊 ESTADO ACTUAL DEL REPOSITORIO

**Rama actual**: `main`  
**Ramas existentes**: `main`, `develop`, `staging`, `validacion-completa-desde-funcional`  
**Remote**: `origin` → `https://github.com/amaxoftcolombia-stack/amaxoft-admin.git`  
**Cambios pendientes**: 17 archivos modificados (archivos limpiados de credenciales)

---

## ✅ PASOS PREVIOS (HACER ANTES DE LIMPIAR)

### **PASO 1: Hacer Backup Completo del Repositorio** 🔴 CRÍTICO

**¿Por qué?** Si algo sale mal, necesitarás un backup para recuperar.

```powershell
# 1. Crear carpeta de backup
cd C:\proyectoRicardo
mkdir amaxoft-admin-backup-$(Get-Date -Format "yyyyMMdd-HHmmss")
cd amaxoft-admin-backup-*

# 2. Clonar repositorio completo (incluyendo todas las ramas)
git clone --mirror https://github.com/amaxoftcolombia-stack/amaxoft-admin.git
cd amaxoft-admin.git

# 3. Verificar que se clonó todo
git branch -a
```

**✅ Verificación**: Debes ver todas las ramas (main, develop, staging, etc.)

---

### **PASO 2: Commitear Cambios Actuales** 🔴 CRÍTICO

**¿Por qué?** Los archivos limpiados deben estar en un commit antes de limpiar el historial.

```powershell
# Volver al repositorio original
cd C:\proyectoRicardo\amaxoft-admin

# Agregar todos los cambios
git add .

# Hacer commit con mensaje descriptivo
git commit -m "security: remove exposed credentials from files and documentation

- Removed real DATABASE_URL passwords from example files
- Removed RESEND_API_KEY from documentation
- Updated scripts to use environment variables instead of hardcoded values
- Replaced credentials with secure placeholders

BREAKING: This commit removes exposed credentials. All credentials must be regenerated."
```

**✅ Verificación**: `git status` debe mostrar "nothing to commit"

---

### **PASO 3: Notificar al Equipo** 🔴 CRÍTICO

**¿Por qué?** Todos los colaboradores necesitarán hacer un `git clone` nuevo después.

**Mensaje a enviar al equipo:**

```
⚠️ IMPORTANTE: Limpieza de Historial de Git

Vamos a limpiar el historial de Git para remover credenciales expuestas.

IMPACTO:
- El historial de Git será reescrito
- Todos necesitarán hacer un nuevo git clone
- NO hacer git pull después de la limpieza

ACCIONES REQUERIDAS:
1. Guardar cualquier trabajo en progreso
2. Hacer commit de cambios pendientes
3. Esperar confirmación antes de trabajar

FECHA ESTIMADA: [FECHA]
```

**✅ Verificación**: Confirmar que todos los colaboradores están informados

---

### **PASO 4: Verificar que no hay PRs o Issues Abiertos** 🟡 IMPORTANTE

**¿Por qué?** Los PRs pueden tener referencias a commits antiguos.

1. Ve a: https://github.com/amaxoftcolombia-stack/amaxoft-admin
2. Revisa:
   - [ ] Pull Requests abiertos
   - [ ] Issues relacionados con credenciales
   - [ ] Deployments activos en Vercel

**✅ Verificación**: Lista de PRs/Issues que necesitan atención

---

### **PASO 5: Verificar Permisos de Administrador** 🔴 CRÍTICO

**¿Por qué?** Necesitas permisos para hacer force push.

```powershell
# Verificar que puedes hacer push
git remote show origin
```

**Requisitos:**

- [ ] Permisos de **Admin** en el repositorio de GitHub
- [ ] Acceso a todas las ramas (main, develop, staging)
- [ ] Confirmación de que puedes hacer force push

**✅ Verificación**: Probar con un branch de prueba (opcional)

---

### **PASO 6: Revocar Credenciales en Servicios Externos** 🔴 CRÍTICO

**HACER ESTO ANTES de limpiar Git**, porque las credenciales ya están expuestas.

#### 6.1 Neon Database

```
1. Accede: https://console.neon.tech
2. Proyecto: neondb
3. Settings → Database → Reset Password
4. Genera nueva password segura
5. Guarda la nueva DATABASE_URL (necesitarás actualizar Vercel después)
```

#### 6.2 Resend API Key

```
1. Accede: https://resend.com/api-keys
2. Busca: re_7ja6J9XK_JpUkevarVqPCADnADtvfZx6e
3. Click en "Revoke" o "Delete"
4. Genera nueva API key
5. Guarda la nueva key (necesitarás actualizar Vercel después)
```

#### 6.3 JWT Secrets (si son los reales)

```powershell
# Generar nuevos secrets
openssl rand -base64 32  # Para NEXTAUTH_SECRET
openssl rand -base64 32  # Para JWT_SECRET

# Guardar estos valores (necesitarás actualizar Vercel después)
```

**✅ Verificación**: Lista de nuevas credenciales guardadas en lugar seguro

---

### **PASO 7: Preparar Estrategia de Limpieza** 🟡 IMPORTANTE

**Opciones disponibles:**

#### **Opción A: BFG Repo-Cleaner** (Recomendado - Más Seguro)

- ✅ Más rápido
- ✅ Más fácil de usar
- ✅ Mejor para limpiar texto específico
- ⚠️ Requiere Java instalado

#### **Opción B: git filter-branch** (Nativo de Git)

- ✅ No requiere instalaciones adicionales
- ⚠️ Más lento
- ⚠️ Más complejo

#### **Opción C: Nueva Branch Limpia** (Alternativa Rápida)

- ✅ Más simple
- ✅ No toca el historial antiguo
- ⚠️ El historial antiguo sigue existiendo (pero en otra rama)

**Recomendación**: Opción A (BFG) si puedes instalarlo, Opción C si necesitas algo rápido.

---

### **PASO 8: Verificar Estado de Deployments** 🟡 IMPORTANTE

**¿Por qué?** Vercel puede tener deployments activos que referencian commits antiguos.

1. Ve a: https://vercel.com/dashboard
2. Proyecto: `amaxoft-admin`
3. Verifica:
   - [ ] Deployments activos
   - [ ] Variables de entorno configuradas
   - [ ] Dominios configurados

**Nota**: Después de limpiar Git, necesitarás hacer un nuevo deployment.

---

### **PASO 9: Crear Checklist Final** ✅

Antes de proceder, verifica:

- [ ] ✅ Backup completo del repositorio creado
- [ ] ✅ Todos los cambios commiteados
- [ ] ✅ Equipo notificado
- [ ] ✅ PRs/Issues revisados
- [ ] ✅ Permisos de administrador verificados
- [ ] ✅ Credenciales revocadas en Neon
- [ ] ✅ API Key de Resend revocada
- [ ] ✅ Nuevos secrets JWT generados
- [ ] ✅ Estrategia de limpieza seleccionada
- [ ] ✅ Estado de deployments verificado
- [ ] ✅ Ventana de mantenimiento coordinada (si aplica)

---

## 🚨 ADVERTENCIAS CRÍTICAS

### ⚠️ Lo que NO debes hacer:

1. **NO hacer git pull después de la limpieza** - Hará que el historial se vuelva a mezclar
2. **NO trabajar en el repositorio durante la limpieza** - Espera a que termine
3. **NO hacer force push sin backup** - Si algo falla, perderás datos
4. **NO limpiar si hay deployments críticos en producción** - Coordina primero

### ⚠️ Lo que SÍ debes hacer:

1. **SÍ hacer backup completo antes**
2. **SÍ notificar al equipo**
3. **SÍ revocar credenciales primero**
4. **SÍ verificar permisos**
5. **SÍ tener un plan de rollback**

---

## 📅 PLAN DE ACCIÓN SUGERIDO

### **Día 1: Preparación**

- [ ] Hacer backup
- [ ] Commitear cambios
- [ ] Notificar equipo
- [ ] Revocar credenciales

### **Día 2: Limpieza**

- [ ] Verificar checklist completo
- [ ] Ejecutar limpieza de Git
- [ ] Verificar que funcionó
- [ ] Actualizar Vercel con nuevas credenciales

### **Día 3: Verificación**

- [ ] Verificar que aplicación funciona
- [ ] Verificar que no hay credenciales en historial
- [ ] Notificar al equipo que pueden hacer nuevo clone

---

## 🎯 SIGUIENTE PASO

Una vez completados todos los pasos anteriores, estarás listo para ejecutar la limpieza del historial de Git.

**¿Listo para continuar?** Confirma que has completado todos los pasos del checklist y procederemos con la limpieza.

---

**Última actualización**: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
