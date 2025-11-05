# ===========================================
# CONFIGURACION DE BRANCH STAGING EN NEON
# ===========================================

Write-Host "CONFIGURACION DE BRANCH STAGING EN NEON" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# ===========================================
# PASO 1: VERIFICAR CONEXION ACTUAL
# ===========================================
Write-Host "PASO 1: Verificar conexion actual a Neon" -ForegroundColor Blue
Write-Host "----------------------------------------" -ForegroundColor Blue

if (Test-Path ".env.local") {
    Write-Host "Archivo .env.local encontrado" -ForegroundColor Green
} else {
    Write-Host "Archivo .env.local no encontrado" -ForegroundColor Red
    Write-Host "Ejecuta primero: powershell -ExecutionPolicy Bypass -File scripts/setup-environment.ps1 -Environment development" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "PASO 2: Crear branch staging en Neon" -ForegroundColor Blue
Write-Host "------------------------------------" -ForegroundColor Blue
Write-Host ""
Write-Host "Ve a: https://console.neon.tech/" -ForegroundColor Cyan
Write-Host ""
Write-Host "Pasos a seguir:" -ForegroundColor White
Write-Host "1. Inicia sesion en tu cuenta de Neon" -ForegroundColor White
Write-Host "2. Selecciona tu proyecto AMAXOFT" -ForegroundColor White
Write-Host "3. Ve a la seccion 'Branches'" -ForegroundColor White
Write-Host "4. Haz clic en 'Create Branch'" -ForegroundColor White
Write-Host "5. Configuracion del branch:" -ForegroundColor White
Write-Host "   - Name: staging" -ForegroundColor Gray
Write-Host "   - Parent: main (o la rama principal)" -ForegroundColor Gray
Write-Host "   - Description: Branch para ambiente de staging" -ForegroundColor Gray
Write-Host "6. Haz clic en 'Create Branch'" -ForegroundColor White
Write-Host ""

Write-Host "PASO 3: Configurar variables de entorno" -ForegroundColor Blue
Write-Host "---------------------------------------" -ForegroundColor Blue
Write-Host ""
Write-Host "Despues de crear el branch, necesitaras:" -ForegroundColor White
Write-Host ""
Write-Host "1. Copiar la nueva DATABASE_URL del branch staging" -ForegroundColor White
Write-Host "2. Actualizar el archivo env.staging.template con la nueva URL" -ForegroundColor White
Write-Host "3. Configurar las variables en Vercel para el ambiente staging" -ForegroundColor White
Write-Host ""

Write-Host "PASO 4: Configurar en Vercel" -ForegroundColor Blue
Write-Host "---------------------------" -ForegroundColor Blue
Write-Host ""
Write-Host "Ve a: https://vercel.com/dashboard" -ForegroundColor Cyan
Write-Host ""
Write-Host "Pasos a seguir:" -ForegroundColor White
Write-Host "1. Selecciona tu proyecto 'amaxoft-admin'" -ForegroundColor White
Write-Host "2. Ve a 'Settings' -> 'Environment Variables'" -ForegroundColor White
Write-Host "3. Agrega las siguientes variables para 'Preview' (staging):" -ForegroundColor White
Write-Host ""
Write-Host "   DATABASE_URL = [URL del branch staging de Neon]" -ForegroundColor Gray
Write-Host "   NEXTAUTH_SECRET = [tu secret de NextAuth]" -ForegroundColor Gray
Write-Host "   JWT_SECRET = [tu secret de JWT]" -ForegroundColor Gray
Write-Host "   NODE_ENV = staging" -ForegroundColor Gray
Write-Host ""

Write-Host "PASO 5: Probar configuracion" -ForegroundColor Blue
Write-Host "---------------------------" -ForegroundColor Blue
Write-Host ""
Write-Host "Para probar que todo funciona:" -ForegroundColor White
Write-Host ""
Write-Host "1. Haz un push a la rama staging:" -ForegroundColor White
Write-Host "   git checkout staging" -ForegroundColor Gray
Write-Host "   git push origin staging" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Verifica el deployment en Vercel" -ForegroundColor White
Write-Host "3. Prueba la conexion a la base de datos" -ForegroundColor White
Write-Host "4. Ejecuta el seeding de datos mock:" -ForegroundColor White
Write-Host "   npm run db:seed-mock:staging" -ForegroundColor Gray
Write-Host ""

Write-Host "INFORMACION ADICIONAL" -ForegroundColor Blue
Write-Host "---------------------" -ForegroundColor Blue
Write-Host ""
Write-Host "URLs importantes:" -ForegroundColor White
Write-Host "   - Neon Console: https://console.neon.tech/" -ForegroundColor Cyan
Write-Host "   - Vercel Dashboard: https://vercel.com/dashboard" -ForegroundColor Cyan
Write-Host "   - GitHub Actions: https://github.com/amaxoftcolombia-stack/amaxoft-admin/actions" -ForegroundColor Cyan
Write-Host ""
Write-Host "Ambientes configurados:" -ForegroundColor White
Write-Host "   - Development: develop branch -> Preview deployment" -ForegroundColor Gray
Write-Host "   - Staging: staging branch -> Preview deployment" -ForegroundColor Gray
Write-Host "   - Production: main branch -> Production deployment" -ForegroundColor Gray
Write-Host ""

Write-Host "Script completado" -ForegroundColor Green
Write-Host "Sigue los pasos manuales para completar la configuracion" -ForegroundColor Yellow
