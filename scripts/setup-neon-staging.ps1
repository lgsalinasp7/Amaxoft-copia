# ===========================================
# CONFIGURACIÓN DE BRANCH STAGING EN NEON (PowerShell)
# ===========================================

Write-Host "🌱 CONFIGURACIÓN DE BRANCH STAGING EN NEON" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""

# ===========================================
# PASO 1: VERIFICAR CONEXIÓN ACTUAL
# ===========================================
Write-Host "📋 PASO 1: Verificar conexión actual a Neon" -ForegroundColor Blue
Write-Host "-------------------------------------------" -ForegroundColor Blue

# Verificar si existe DATABASE_URL en .env.local
if (Test-Path ".env.local") {
    Write-Host "✅ Archivo .env.local encontrado" -ForegroundColor Green
    $CurrentDbUrl = Get-Content ".env.local" | Where-Object { $_ -match "DATABASE_URL" } | Select-Object -First 1
    if ($CurrentDbUrl) {
        $DbUrlValue = $CurrentDbUrl.Split('=')[1].Trim('"')
        Write-Host "🔗 Database URL actual: $DbUrlValue" -ForegroundColor Yellow
    }
} else {
    Write-Host "❌ Archivo .env.local no encontrado" -ForegroundColor Red
    Write-Host "💡 Ejecuta primero: powershell -ExecutionPolicy Bypass -File scripts/setup-environment.ps1 -Environment development" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "📋 PASO 2: Crear branch staging en Neon" -ForegroundColor Blue
Write-Host "---------------------------------------" -ForegroundColor Blue
Write-Host ""
Write-Host "🌐 Ve a: https://console.neon.tech/" -ForegroundColor Cyan
Write-Host ""
Write-Host "📝 Pasos a seguir:" -ForegroundColor White
Write-Host "1. Inicia sesión en tu cuenta de Neon" -ForegroundColor White
Write-Host "2. Selecciona tu proyecto AMAXOFT" -ForegroundColor White
Write-Host "3. Ve a la sección 'Branches'" -ForegroundColor White
Write-Host "4. Haz clic en 'Create Branch'" -ForegroundColor White
Write-Host "5. Configuración del branch:" -ForegroundColor White
Write-Host "   - Name: staging" -ForegroundColor Gray
Write-Host "   - Parent: main (o la rama principal)" -ForegroundColor Gray
Write-Host "   - Description: Branch para ambiente de staging" -ForegroundColor Gray
Write-Host "6. Haz clic en 'Create Branch'" -ForegroundColor White
Write-Host ""

# ===========================================
# PASO 3: CONFIGURAR VARIABLES DE ENTORNO
# ===========================================
Write-Host "📋 PASO 3: Configurar variables de entorno" -ForegroundColor Blue
Write-Host "-------------------------------------------" -ForegroundColor Blue
Write-Host ""
Write-Host "🔧 Después de crear el branch, necesitarás:" -ForegroundColor White
Write-Host ""
Write-Host "1. Copiar la nueva DATABASE_URL del branch staging" -ForegroundColor White
Write-Host "2. Actualizar el archivo env.staging.template con la nueva URL" -ForegroundColor White
Write-Host "3. Configurar las variables en Vercel para el ambiente staging" -ForegroundColor White
Write-Host ""

# ===========================================
# PASO 4: CONFIGURAR EN VERCEL
# ===========================================
Write-Host "📋 PASO 4: Configurar en Vercel" -ForegroundColor Blue
Write-Host "--------------------------------" -ForegroundColor Blue
Write-Host ""
Write-Host "🌐 Ve a: https://vercel.com/dashboard" -ForegroundColor Cyan
Write-Host ""
Write-Host "📝 Pasos a seguir:" -ForegroundColor White
Write-Host "1. Selecciona tu proyecto 'amaxoft-admin'" -ForegroundColor White
Write-Host "2. Ve a 'Settings' → 'Environment Variables'" -ForegroundColor White
Write-Host "3. Agrega las siguientes variables para 'Preview' (staging):" -ForegroundColor White
Write-Host ""
Write-Host "   DATABASE_URL = [URL del branch staging de Neon]" -ForegroundColor Gray
Write-Host "   NEXTAUTH_SECRET = [tu secret de NextAuth]" -ForegroundColor Gray
Write-Host "   JWT_SECRET = [tu secret de JWT]" -ForegroundColor Gray
Write-Host "   NODE_ENV = staging" -ForegroundColor Gray
Write-Host ""

# ===========================================
# PASO 5: PROBAR CONFIGURACIÓN
# ===========================================
Write-Host "📋 PASO 5: Probar configuración" -ForegroundColor Blue
Write-Host "-------------------------------" -ForegroundColor Blue
Write-Host ""
Write-Host "🧪 Para probar que todo funciona:" -ForegroundColor White
Write-Host ""
Write-Host "1. Haz un push a la rama staging:" -ForegroundColor White
Write-Host "   git checkout staging" -ForegroundColor Gray
Write-Host "   git push origin staging" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Verifica el deployment en Vercel" -ForegroundColor White
Write-Host "3. Prueba la conexión a la base de datos" -ForegroundColor White
Write-Host "4. Ejecuta el seeding de datos mock:" -ForegroundColor White
Write-Host "   npm run db:seed-mock:staging" -ForegroundColor Gray
Write-Host ""

# ===========================================
# INFORMACIÓN ADICIONAL
# ===========================================
Write-Host "📋 INFORMACIÓN ADICIONAL" -ForegroundColor Blue
Write-Host "------------------------" -ForegroundColor Blue
Write-Host ""
Write-Host "🔗 URLs importantes:" -ForegroundColor White
Write-Host "   - Neon Console: https://console.neon.tech/" -ForegroundColor Cyan
Write-Host "   - Vercel Dashboard: https://vercel.com/dashboard" -ForegroundColor Cyan
Write-Host "   - GitHub Actions: https://github.com/amaxoftcolombia-stack/amaxoft-admin/actions" -ForegroundColor Cyan
Write-Host ""
Write-Host "📊 Ambientes configurados:" -ForegroundColor White
Write-Host "   - Development: develop branch → Preview deployment" -ForegroundColor Gray
Write-Host "   - Staging: staging branch → Preview deployment" -ForegroundColor Gray
Write-Host "   - Production: main branch → Production deployment" -ForegroundColor Gray
Write-Host ""

Write-Host "✅ Script completado" -ForegroundColor Green
Write-Host "💡 Sigue los pasos manuales para completar la configuración" -ForegroundColor Yellow
