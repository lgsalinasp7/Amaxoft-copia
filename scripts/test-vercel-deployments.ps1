# ===========================================
# PRUEBA COMPLETA DE DEPLOYMENTS VERCEL
# ===========================================

Write-Host "PRUEBA COMPLETA DE DEPLOYMENTS VERCEL" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""

# ===========================================
# DEPLOYMENTS ACTIVOS IDENTIFICADOS
# ===========================================
Write-Host "DEPLOYMENTS ACTIVOS IDENTIFICADOS:" -ForegroundColor Blue
Write-Host "===================================" -ForegroundColor Blue
Write-Host ""

Write-Host "1. STAGING (staging branch):" -ForegroundColor Yellow
Write-Host "   URL: https://amaxoft-admin-luixpt3ke-amaxofts-projects.vercel.app" -ForegroundColor Cyan
Write-Host "   Estado: READY" -ForegroundColor Green
Write-Host "   Commit: feat: activar deployment de staging para verificar configuración" -ForegroundColor Gray
Write-Host ""

Write-Host "2. PRODUCTION (main branch):" -ForegroundColor Yellow
Write-Host "   URL: https://amaxoft-admin-kd3e4eygu-amaxofts-projects.vercel.app" -ForegroundColor Cyan
Write-Host "   Estado: READY" -ForegroundColor Green
Write-Host "   Commit: Merge branch 'develop'" -ForegroundColor Gray
Write-Host ""

Write-Host "3. DEVELOPMENT (develop branch):" -ForegroundColor Yellow
Write-Host "   URL: https://amaxoft-admin-fg0xqqdg1-amaxofts-projects.vercel.app" -ForegroundColor Cyan
Write-Host "   Estado: READY" -ForegroundColor Green
Write-Host "   Commit: fix: agregar swagger-fixed con todas las rutas y actualizar test-simple" -ForegroundColor Gray
Write-Host ""

# ===========================================
# ENDPOINTS A PROBAR
# ===========================================
Write-Host "ENDPOINTS A PROBAR EN CADA DEPLOYMENT:" -ForegroundColor Blue
Write-Host "======================================" -ForegroundColor Blue
Write-Host ""

$Endpoints = @(
    "/api/health",
    "/api/test-simple", 
    "/api/debug-swagger",
    "/api/swagger-fixed",
    "/api/swagger.json",
    "/api/swagger-ui"
)

Write-Host "Endpoints de prueba:" -ForegroundColor White
foreach ($endpoint in $Endpoints) {
    Write-Host "  - $endpoint" -ForegroundColor Gray
}
Write-Host ""

# ===========================================
# SCRIPT DE PRUEBA AUTOMATICA
# ===========================================
Write-Host "SCRIPT DE PRUEBA AUTOMATICA:" -ForegroundColor Blue
Write-Host "============================" -ForegroundColor Blue
Write-Host ""

$Deployments = @(
    @{
        Name = "STAGING"
        URL = "https://amaxoft-admin-luixpt3ke-amaxofts-projects.vercel.app"
        Branch = "staging"
    },
    @{
        Name = "PRODUCTION" 
        URL = "https://amaxoft-admin-kd3e4eygu-amaxofts-projects.vercel.app"
        Branch = "main"
    },
    @{
        Name = "DEVELOPMENT"
        URL = "https://amaxoft-admin-fg0xqqdg1-amaxofts-projects.vercel.app"
        Branch = "develop"
    }
)

Write-Host "Probar cada deployment:" -ForegroundColor White
Write-Host ""

foreach ($deployment in $Deployments) {
    Write-Host "Probando $($deployment.Name) ($($deployment.Branch)):" -ForegroundColor Yellow
    Write-Host "URL Base: $($deployment.URL)" -ForegroundColor Cyan
    
    foreach ($endpoint in $Endpoints) {
        $FullUrl = "$($deployment.URL)$endpoint"
        Write-Host "  Probando: $FullUrl" -ForegroundColor Gray
        
        try {
            $Response = Invoke-WebRequest -Uri $FullUrl -Method GET -TimeoutSec 10 -UseBasicParsing
            if ($Response.StatusCode -eq 200) {
                Write-Host "    ✅ OK (200)" -ForegroundColor Green
            } else {
                Write-Host "    ⚠️  Status: $($Response.StatusCode)" -ForegroundColor Yellow
            }
        } catch {
            Write-Host "    ❌ Error: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    Write-Host ""
}

# ===========================================
# COMANDOS MANUALES PARA PROBAR
# ===========================================
Write-Host "COMANDOS MANUALES PARA PROBAR:" -ForegroundColor Blue
Write-Host "==============================" -ForegroundColor Blue
Write-Host ""

Write-Host "Puedes probar manualmente en tu navegador:" -ForegroundColor White
Write-Host ""

foreach ($deployment in $Deployments) {
    Write-Host "$($deployment.Name) ($($deployment.Branch)):" -ForegroundColor Yellow
    Write-Host "  Base: $($deployment.URL)" -ForegroundColor Cyan
    Write-Host "  Health: $($deployment.URL)/api/health" -ForegroundColor Gray
    Write-Host "  Test: $($deployment.URL)/api/test-simple" -ForegroundColor Gray
    Write-Host "  Swagger: $($deployment.URL)/api/swagger-fixed" -ForegroundColor Gray
    Write-Host ""
}

# ===========================================
# VERIFICACION DE FUNCIONALIDAD
# ===========================================
Write-Host "VERIFICACION DE FUNCIONALIDAD:" -ForegroundColor Blue
Write-Host "==============================" -ForegroundColor Blue
Write-Host ""

Write-Host "Para cada deployment, verifica:" -ForegroundColor White
Write-Host "1. ✅ La página principal carga correctamente" -ForegroundColor Gray
Write-Host "2. ✅ Los endpoints de API responden" -ForegroundColor Gray
Write-Host "3. ✅ Swagger muestra la documentación" -ForegroundColor Gray
Write-Host "4. ✅ No hay errores en la consola del navegador" -ForegroundColor Gray
Write-Host "5. ✅ Las variables de entorno están configuradas" -ForegroundColor Gray
Write-Host ""

Write-Host "PROXIMOS PASOS:" -ForegroundColor Blue
Write-Host "===============" -ForegroundColor Blue
Write-Host ""

Write-Host "Después de verificar los deployments:" -ForegroundColor White
Write-Host "1. Configurar variables de entorno en Vercel" -ForegroundColor Gray
Write-Host "2. Configurar secrets en GitHub Actions" -ForegroundColor Gray
Write-Host "3. Probar el seeding de datos mock" -ForegroundColor Gray
Write-Host "4. Activar los workflows de CI/CD" -ForegroundColor Gray
Write-Host ""

Write-Host "SCRIPT COMPLETADO" -ForegroundColor Green
Write-Host "Prueba los deployments y reporta cualquier problema" -ForegroundColor Yellow
