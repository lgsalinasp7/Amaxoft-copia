# ===========================================
# PRUEBA DEPLOYMENTS DESPUES DEL FIX
# ===========================================

Write-Host "PRUEBA DEPLOYMENTS DESPUES DEL FIX" -ForegroundColor Green
Write-Host "===================================" -ForegroundColor Green
Write-Host ""

Write-Host "Fix aplicado: Agregadas rutas publicas al middleware" -ForegroundColor Blue
Write-Host "- /api/swagger-fixed" -ForegroundColor Gray
Write-Host "- /api/test-simple" -ForegroundColor Gray
Write-Host ""

Write-Host "Esperando que Vercel procese los nuevos deployments..." -ForegroundColor Yellow
Write-Host "Esto puede tomar 2-3 minutos..." -ForegroundColor Yellow
Write-Host ""

# Esperar 30 segundos
Start-Sleep -Seconds 30

Write-Host "Iniciando pruebas..." -ForegroundColor Blue
Write-Host ""

# ===========================================
# DEPLOYMENTS A PROBAR
# ===========================================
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

$Endpoints = @(
    "/api/health",
    "/api/test-simple", 
    "/api/debug-swagger",
    "/api/swagger-fixed"
)

$Results = @{}

foreach ($deployment in $Deployments) {
    Write-Host "Probando $($deployment.Name) ($($deployment.Branch)):" -ForegroundColor Yellow
    Write-Host "URL Base: $($deployment.URL)" -ForegroundColor Cyan
    
    $Results[$deployment.Name] = @{}
    
    foreach ($endpoint in $Endpoints) {
        $FullUrl = "$($deployment.URL)$endpoint"
        Write-Host "  Probando: $FullUrl" -ForegroundColor Gray
        
        try {
            $Response = Invoke-WebRequest -Uri $FullUrl -Method GET -TimeoutSec 15 -UseBasicParsing
            if ($Response.StatusCode -eq 200) {
                Write-Host "    ✅ OK (200)" -ForegroundColor Green
                $Results[$deployment.Name][$endpoint] = "SUCCESS"
            } else {
                Write-Host "    ⚠️  Status: $($Response.StatusCode)" -ForegroundColor Yellow
                $Results[$deployment.Name][$endpoint] = "WARNING_$($Response.StatusCode)"
            }
        } catch {
            Write-Host "    ❌ Error: $($_.Exception.Message)" -ForegroundColor Red
            $Results[$deployment.Name][$endpoint] = "ERROR"
        }
    }
    Write-Host ""
}

# ===========================================
# RESUMEN DE RESULTADOS
# ===========================================
Write-Host "RESUMEN DE RESULTADOS:" -ForegroundColor Blue
Write-Host "=====================" -ForegroundColor Blue
Write-Host ""

foreach ($deployment in $Deployments) {
    Write-Host "$($deployment.Name) ($($deployment.Branch)):" -ForegroundColor Yellow
    
    $SuccessCount = 0
    $TotalCount = $Endpoints.Count
    
    foreach ($endpoint in $Endpoints) {
        $Result = $Results[$deployment.Name][$endpoint]
        if ($Result -eq "SUCCESS") {
            Write-Host "  ✅ $endpoint" -ForegroundColor Green
            $SuccessCount++
        } elseif ($Result -like "WARNING_*") {
            Write-Host "  ⚠️  $endpoint ($Result)" -ForegroundColor Yellow
        } else {
            Write-Host "  ❌ $endpoint ($Result)" -ForegroundColor Red
        }
    }
    
    $Percentage = [math]::Round(($SuccessCount / $TotalCount) * 100, 1)
    Write-Host "  Resultado: $SuccessCount/$TotalCount ($Percentage%)" -ForegroundColor Cyan
    Write-Host ""
}

# ===========================================
# PROXIMOS PASOS
# ===========================================
Write-Host "PROXIMOS PASOS:" -ForegroundColor Blue
Write-Host "===============" -ForegroundColor Blue
Write-Host ""

Write-Host "Si las pruebas son exitosas:" -ForegroundColor White
Write-Host "1. ✅ Los deployments están funcionando correctamente" -ForegroundColor Green
Write-Host "2. 🔄 Configurar variables de entorno en Vercel" -ForegroundColor Yellow
Write-Host "3. 🔄 Configurar secrets en GitHub Actions" -ForegroundColor Yellow
Write-Host "4. 🔄 Probar el seeding de datos mock" -ForegroundColor Yellow
Write-Host "5. 🔄 Activar los workflows de CI/CD" -ForegroundColor Yellow
Write-Host ""

Write-Host "Si hay errores:" -ForegroundColor White
Write-Host "1. 🔍 Revisar logs de Vercel" -ForegroundColor Gray
Write-Host "2. 🔍 Verificar configuración del middleware" -ForegroundColor Gray
Write-Host "3. 🔍 Comprobar variables de entorno" -ForegroundColor Gray
Write-Host ""

Write-Host "URLs para probar manualmente:" -ForegroundColor Blue
Write-Host "=============================" -ForegroundColor Blue
Write-Host ""

foreach ($deployment in $Deployments) {
    Write-Host "$($deployment.Name):" -ForegroundColor Yellow
    Write-Host "  Swagger: $($deployment.URL)/api/swagger-fixed" -ForegroundColor Cyan
    Write-Host "  Test: $($deployment.URL)/api/test-simple" -ForegroundColor Cyan
    Write-Host "  Health: $($deployment.URL)/api/health" -ForegroundColor Cyan
    Write-Host ""
}

Write-Host "SCRIPT COMPLETADO" -ForegroundColor Green
