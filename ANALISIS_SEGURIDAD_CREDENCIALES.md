# 🚨 ANÁLISIS DE SEGURIDAD: Credenciales Expuestas

## ⚠️ GRAVEDAD: CRÍTICA

Fecha de análisis: $(Get-Date -Format "yyyy-MM-dd")

---

## 📋 RESUMEN EJECUTIVO

Se encontraron **credenciales reales de producción** expuestas en múltiples archivos del repositorio Git. Aunque los archivos han sido limpiados, **las credenciales permanecen en el historial de Git**, lo que representa un riesgo de seguridad crítico.

---

## 🔍 CREDENCIALES ENCONTRADAS

### 1. **DATABASE_URL - Password de Neon**

- **Password expuesto**: `npg_5Duv4nORzILK`
- **Host**: `ep-shy-night-adsnwd3x-pooler.c-2.us-east-1.aws.neon.tech`
- **Riesgo**: Acceso completo a la base de datos de producción

### 2. **RESEND_API_KEY**

- **API Key expuesta**: `re_7ja6J9XK_JpUkevarVqPCADnADtvfZx6e`
- **Riesgo**: Uso malicioso del servicio de emails, spam, costos no autorizados

### 3. **JWT_SECRET y NEXTAUTH_SECRET**

- **Secrets expuestos**: `amaxoft-prod-secret-key-2024-CHANGE-THIS`
- **Riesgo**: Si estos son los secrets reales, pueden comprometer la autenticación

---

## 📁 ARCHIVOS AFECTADOS (LIMPIADOS)

Los siguientes archivos **han sido limpiados** pero las credenciales **aún están en el historial de Git**:

1. ✅ `env.example` - Limpiado
2. ✅ `CONFIGURACION_RESEND_VERCEL.md` - Limpiado
3. ✅ `CONFIGURACION_VARIABLES_VERCEL.md` - Limpiado
4. ✅ `scripts/setup-neon-database.js` - Limpiado
5. ✅ `scripts/setup-env.js` - Limpiado
6. ✅ `scripts/seed-mock-data.sh` - Limpiado
7. ✅ `env.production.example` - Limpiado
8. ✅ `env.development.example` - Limpiado

---

## ⚡ ACCIONES INMEDIATAS REQUERIDAS

### 🚨 PRIORIDAD 1: Revocar Credenciales (AHORA)

#### 1. **Neon Database - Cambiar Password**

```bash
# Pasos:
1. Accede a: https://console.neon.tech
2. Ve a tu proyecto: neondb
3. Settings → Database → Reset Password
4. Genera una nueva contraseña segura
5. Actualiza DATABASE_URL en Vercel con la nueva password
```

#### 2. **Resend - Revocar API Key**

```bash
# Pasos:
1. Accede a: https://resend.com/api-keys
2. Busca la key: re_7ja6J9XK_JpUkevarVqPCADnADtvfZx6e
3. Revoca la key inmediatamente
4. Genera una nueva API key
5. Actualiza RESEND_API_KEY en Vercel
```

#### 3. **JWT Secrets - Regenerar**

```bash
# Genera nuevos secrets seguros:
openssl rand -base64 32  # Para NEXTAUTH_SECRET
openssl rand -base64 32  # Para JWT_SECRET

# Actualiza en Vercel:
# - NEXTAUTH_SECRET
# - JWT_SECRET
```

**⚠️ IMPORTANTE**:

- Al cambiar los JWT secrets, **todos los usuarios deberán iniciar sesión nuevamente**
- Esto es normal y esperado para seguridad

---

### 🚨 PRIORIDAD 2: Limpiar Historial de Git

**PROBLEMA**: Las credenciales están en el historial de Git, incluso después de limpiar los archivos.

**SOLUCIÓN**: Usar `git filter-branch` o `BFG Repo-Cleaner` para limpiar el historial.

#### Opción A: BFG Repo-Cleaner (Recomendado)

```bash
# 1. Instalar BFG (requiere Java)
# Windows: choco install bfg
# O descargar desde: https://rtyley.github.io/bfg-repo-cleaner/

# 2. Crear archivo con credenciales a limpiar
echo "npg_5Duv4nORzILK" > passwords.txt
echo "re_7ja6J9XK_JpUkevarVqPCADnADtvfZx6e" >> passwords.txt

# 3. Clonar repositorio como mirror (para limpieza)
git clone --mirror https://github.com/tu-usuario/amaxoft-admin.git

# 4. Ejecutar BFG
bfg --replace-text passwords.txt amaxoft-admin.git

# 5. Forzar push (requiere permisos de administrador)
cd amaxoft-admin.git
git reflog expire --expire=now --all
git gc --prune=now --aggressive
git push --force
```

#### Opción B: git filter-branch (Alternativa)

```bash
# LIMPIA TODAS LAS RAMAS (Ejecutar en cada rama)
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch env.example CONFIGURACION_*.md scripts/*.js scripts/*.sh" \
  --prune-empty --tag-name-filter cat -- --all

# Limpiar referencias
git for-each-ref --format="delete %(refname)" refs/original | git update-ref --stdin
git reflog expire --expire=now --all
git gc --prune=now --aggressive

# Forzar push (requiere permisos de administrador)
git push origin --force --all
git push origin --force --tags
```

**⚠️ ADVERTENCIA**:

- Esto **reescribe el historial de Git**
- Todos los colaboradores necesitarán hacer un `git clone` nuevo
- Notifica a tu equipo antes de ejecutar

#### Opción C: Nueva Branch (Solución Rápida)

Si no puedes limpiar el historial inmediatamente:

```bash
# 1. Crear nueva branch desde el commit limpio
git checkout -b main-secure

# 2. Eliminar ramas antiguas con credenciales
git branch -D main  # Solo después de asegurar que main-secure funciona

# 3. Renombrar
git branch -m main-secure main

# 4. Forzar push
git push origin --force main
```

---

### 🚨 PRIORIDAD 3: Actualizar Vercel

Después de revocar y regenerar credenciales:

1. **Accede a Vercel Dashboard**
2. **Ve a Settings → Environment Variables**
3. **Actualiza todas las variables**:
   - `DATABASE_URL` (con nueva password)
   - `RESEND_API_KEY` (nueva key)
   - `NEXTAUTH_SECRET` (nuevo secret)
   - `JWT_SECRET` (nuevo secret)
4. **Redeploy** el proyecto

---

## ✅ VERIFICACIÓN POST-LIMPIEZA

### Checklist de Seguridad:

- [ ] ✅ Credenciales revocadas en Neon
- [ ] ✅ API Key de Resend revocada
- [ ] ✅ Nuevos secrets JWT generados
- [ ] ✅ Variables actualizadas en Vercel
- [ ] ✅ Historial de Git limpiado (o nueva branch creada)
- [ ] ✅ Archivos de ejemplo sin credenciales reales
- [ ] ✅ Scripts sin credenciales hardcodeadas
- [ ] ✅ Documentación sin credenciales
- [ ] ✅ `.gitignore` configurado correctamente
- [ ] ✅ Redeploy en Vercel completado

---

## 📊 ESTADO ACTUAL

### ✅ Completado:

- [x] Archivos limpiados de credenciales
- [x] `env.example` con placeholders seguros
- [x] Documentación actualizada
- [x] Scripts modificados para usar variables de entorno

### ⏳ Pendiente (CRÍTICO):

- [ ] Revocar credenciales en servicios externos
- [ ] Limpiar historial de Git
- [ ] Actualizar variables en Vercel
- [ ] Verificar que no hay más credenciales en otros archivos

---

## 🔒 PREVENCIÓN FUTURA

### 1. **Pre-commit Hooks**

Instalar `git-secrets` o `git-hooks` para prevenir commits de credenciales:

```bash
# Instalar git-secrets
brew install git-secrets  # macOS
# o
git clone https://github.com/awslabs/git-secrets.git

# Configurar
git secrets --install
git secrets --register-aws  # Detecta patrones de AWS
git secrets --add 'password\s*=\s*[^;]+'  # Detecta passwords
```

### 2. **GitHub Secrets Scanning**

- Habilitar GitHub Advanced Security (si tienes GitHub Enterprise)
- O usar herramientas como `truffleHog` para escanear repositorios

### 3. **Variables de Entorno**

- **NUNCA** hardcodear credenciales en código
- **SIEMPRE** usar variables de entorno
- **VERIFICAR** que `.env*` esté en `.gitignore`

### 4. **Code Review**

- Revisar todos los commits que tocan archivos de configuración
- Verificar que no haya credenciales en PRs

---

## 📞 PRÓXIMOS PASOS INMEDIATOS

1. **AHORA**: Revocar credenciales en Neon y Resend
2. **HOY**: Generar nuevos secrets y actualizar Vercel
3. **ESTA SEMANA**: Limpiar historial de Git o crear nueva branch
4. **CONTINUO**: Implementar pre-commit hooks y escaneo automático

---

## 📚 RECURSOS ÚTILES

- [GitHub: Removing sensitive data](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
- [BFG Repo-Cleaner](https://rtyley.github.io/bfg-repo-cleaner/)
- [OWASP: Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)

---

**Última actualización**: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
