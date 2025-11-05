# ===========================================
# ACTUALIZAR VARIABLES DE ENTORNO PARA STAGING
# ===========================================

param(
    [Parameter(Mandatory=$true)]
    [string]$StagingDatabaseUrl
)

Write-Host "ACTUALIZANDO VARIABLES DE ENTORNO PARA STAGING" -ForegroundColor Green
Write-Host "==============================================" -ForegroundColor Green
Write-Host ""

# Verificar que se proporcione la URL
if ([string]::IsNullOrEmpty($StagingDatabaseUrl)) {
    Write-Host "Error: Debes proporcionar la DATABASE_URL del branch staging" -ForegroundColor Red
    Write-Host "Uso: .\update-staging-env.ps1 -StagingDatabaseUrl 'postgresql://...'" -ForegroundColor Yellow
    exit 1
}

Write-Host "DATABASE_URL proporcionada:" -ForegroundColor Blue
Write-Host $StagingDatabaseUrl -ForegroundColor Gray
Write-Host ""

# Actualizar env.staging.template
$StagingTemplateFile = "env.staging.template"
if (Test-Path $StagingTemplateFile) {
    Write-Host "Actualizando $StagingTemplateFile..." -ForegroundColor Blue
    
    $Content = Get-Content $StagingTemplateFile -Raw
    $Content = $Content -replace 'DATABASE_URL="postgresql://username:password@staging-host:5432/amaxoft_staging"', "DATABASE_URL=`"$StagingDatabaseUrl`""
    
    Set-Content $StagingTemplateFile $Content
    Write-Host "Archivo $StagingTemplateFile actualizado" -ForegroundColor Green
} else {
    Write-Host "Archivo $StagingTemplateFile no encontrado" -ForegroundColor Red
}

# Crear .env.local para staging
Write-Host ""
Write-Host "Creando .env.local para staging..." -ForegroundColor Blue
Copy-Item $StagingTemplateFile ".env.local"
Write-Host "Archivo .env.local creado para staging" -ForegroundColor Green

# Mostrar resumen
Write-Host ""
Write-Host "RESUMEN DE CONFIGURACION:" -ForegroundColor Blue
Write-Host "-------------------------" -ForegroundColor Blue
Write-Host "Archivo actualizado: $StagingTemplateFile" -ForegroundColor White
Write-Host "Archivo creado: .env.local" -ForegroundColor White
Write-Host "DATABASE_URL: $StagingDatabaseUrl" -ForegroundColor White
Write-Host ""

Write-Host "PROXIMOS PASOS:" -ForegroundColor Yellow
Write-Host "1. Configurar las variables en Vercel Dashboard" -ForegroundColor White
Write-Host "2. Hacer push a la rama staging" -ForegroundColor White
Write-Host "3. Verificar el deployment" -ForegroundColor White
Write-Host "4. Probar la conexion a la base de datos" -ForegroundColor White
Write-Host ""

Write-Host "Configuracion completada" -ForegroundColor Green
