# Script PowerShell para crear cuentas de prueba en Mercado Pago
# Documentación: https://www.mercadopago.com.co/developers/es/docs/your-integrations/test/accounts

# Colores para output
function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    Write-Host $Message -ForegroundColor $Color
}

Write-ColorOutput "====================================" -Color Cyan
Write-ColorOutput "Crear Cuentas de Prueba Mercado Pago" -Color Cyan
Write-ColorOutput "====================================`n" -Color Cyan

# Verificar que el Access Token esté configurado
if (-not $env:MP_TEST_ACCESS_TOKEN) {
    Write-ColorOutput "Error: MP_TEST_ACCESS_TOKEN no está configurado" -Color Red
    Write-ColorOutput "`nPor favor ejecuta:" -Color Yellow
    Write-ColorOutput "`$env:MP_TEST_ACCESS_TOKEN = 'tu_access_token_de_prueba'" -Color Yellow
    exit 1
}

$accessToken = $env:MP_TEST_ACCESS_TOKEN
Write-ColorOutput "Usando Access Token: $($accessToken.Substring(0, [Math]::Min(20, $accessToken.Length)))...`n" -Color Yellow

# Función para crear cuenta de prueba
function New-TestAccount {
    param(
        [string]$Type,
        [string]$AccessToken
    )
    
    $headers = @{
        "Authorization" = "Bearer $AccessToken"
        "Content-Type" = "application/json"
    }
    
    $body = @{
        site_id = "MCO"
    } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri "https://api.mercadopago.com/users/test_user" `
            -Method Post `
            -Headers $headers `
            -Body $body `
            -ContentType "application/json"
        
        return $response
    }
    catch {
        Write-ColorOutput "Error al crear cuenta $Type : $_" -Color Red
        return $null
    }
}

# Crear cuenta de prueba para vendedor
Write-ColorOutput "Creando cuenta de prueba VENDEDOR..." -Color Green
$sellerAccount = New-TestAccount -Type "VENDEDOR" -AccessToken $accessToken

if ($sellerAccount) {
    Write-ColorOutput "✓ Cuenta vendedor creada exitosamente" -Color Green
    Write-ColorOutput "Detalles:" -Color Cyan
    $sellerAccount | ConvertTo-Json -Depth 10 | Write-Host
    Write-Host ""
}
else {
    Write-ColorOutput "✗ Error creando cuenta vendedor" -Color Red
    exit 1
}

# Crear cuenta de prueba para comprador
Write-ColorOutput "Creando cuenta de prueba COMPRADOR..." -Color Green
$buyerAccount = New-TestAccount -Type "COMPRADOR" -AccessToken $accessToken

if ($buyerAccount) {
    Write-ColorOutput "✓ Cuenta comprador creada exitosamente" -Color Green
    Write-ColorOutput "Detalles:" -Color Cyan
    $buyerAccount | ConvertTo-Json -Depth 10 | Write-Host
    Write-Host ""
}
else {
    Write-ColorOutput "✗ Error creando cuenta comprador" -Color Red
    exit 1
}

# Guardar credenciales en archivo
Write-ColorOutput "Guardando credenciales en test-accounts.json..." -Color Yellow

$accounts = @{
    seller = $sellerAccount
    buyer = $buyerAccount
}

$accounts | ConvertTo-Json -Depth 10 | Out-File -FilePath "test-accounts.json" -Encoding utf8

Write-ColorOutput "✓ Credenciales guardadas en test-accounts.json`n" -Color Green

# Mostrar resumen
Write-ColorOutput "====================================" -Color Cyan
Write-ColorOutput "Resumen de Cuentas Creadas" -Color Cyan
Write-ColorOutput "====================================`n" -Color Cyan

Write-ColorOutput "Vendedor:" -Color Green
Write-Host "  Email: $($sellerAccount.email)"
Write-Host "  Password: $($sellerAccount.password)"

Write-Host ""

Write-ColorOutput "Comprador:" -Color Green
Write-Host "  Email: $($buyerAccount.email)"
Write-Host "  Password: $($buyerAccount.password)"

Write-Host ""
Write-ColorOutput "⚠️  Importante:" -Color Yellow
Write-Host "1. Guarda estas credenciales en un lugar seguro"
Write-Host "2. Estas cuentas son solo para testing"
Write-Host "3. No uses estas cuentas en producción"
Write-Host "4. Las credenciales también están en test-accounts.json`n"

Write-ColorOutput "¡Listo! Cuentas de prueba creadas exitosamente" -Color Green

