# ===========================================
# Script de Configuración de Variables de Entorno (PowerShell)
# ===========================================

param(
    [Parameter(Mandatory=$true)]
    [ValidateSet("development", "staging", "production")]
    [string]$Environment
)

# Función para mostrar mensajes
function Write-Info {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

Write-Info "Configurando ambiente: $Environment"

# Verificar que existe el template
$TemplateFile = "env.$Environment.template"
if (-not (Test-Path $TemplateFile)) {
    Write-Error "No se encontró el archivo template: $TemplateFile"
    exit 1
}

# Crear archivo .env.local
$EnvFile = ".env.local"
Write-Info "Creando archivo: $EnvFile"

# Copiar template a .env.local
Copy-Item $TemplateFile $EnvFile

# Reemplazar placeholders específicos del ambiente
$Content = Get-Content $EnvFile -Raw

switch ($Environment) {
    "development" {
        $Content = $Content -replace "postgresql://username:password@localhost:5432/amaxoft_dev", "postgresql://postgres:password@localhost:5432/amaxoft_dev"
        $Content = $Content -replace "http://localhost:3000", "http://localhost:3000"
    }
    "staging" {
        $Content = $Content -replace "https://amaxoft-admin-staging.vercel.app", "https://amaxoft-admin-luixpt3ke-amaxofts-projects.vercel.app"
    }
    "production" {
        $Content = $Content -replace "https://amaxoft-admin.vercel.app", "https://amaxoft-admin-kd3e4eygu-amaxofts-projects.vercel.app"
    }
}

Set-Content $EnvFile $Content

Write-Success "Archivo $EnvFile creado exitosamente"
Write-Info "Variables de entorno configuradas para: $Environment"

# Mostrar resumen
Write-Host ""
Write-Info "Resumen de configuración:"
Write-Host "  Ambiente: $Environment"
Write-Host "  Archivo: $EnvFile"
Write-Host "  Template: $TemplateFile"

# Mostrar variables importantes
Write-Host ""
Write-Info "Variables importantes configuradas:"
$ImportantVars = Get-Content $EnvFile | Where-Object { $_ -match "^(NODE_ENV|NEXT_PUBLIC_APP_ENV|NEXTAUTH_URL|DATABASE_URL)" }
$ImportantVars | Select-Object -First 5 | ForEach-Object { Write-Host "  $_" }

Write-Host ""
Write-Warning "IMPORTANTE: Revisa y actualiza las variables sensibles en $EnvFile"
Write-Warning "Especialmente: DATABASE_URL, NEXTAUTH_SECRET, JWT_SECRET"

Write-Success "Configuración completada para ambiente: $Environment"
