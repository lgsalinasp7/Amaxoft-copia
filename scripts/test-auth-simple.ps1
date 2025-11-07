# Script de Pruebas Simple - Autenticación
# Sistema Amaxoft

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PRUEBAS DE AUTENTICACION - AMAXOFT" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:3000"

# PRUEBA 1: Health Check
Write-Host "1. Health Check..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$baseUrl/api/health" -Method GET
    Write-Host "   EXITOSO - Servidor respondiendo" -ForegroundColor Green
} catch {
    Write-Host "   FALLIDO - Servidor no responde" -ForegroundColor Red
}

# PRUEBA 2: Login Exitoso
Write-Host ""
Write-Host "2. Login con usuario de prueba..." -ForegroundColor Yellow
$loginData = @{
    email = "juan.perez@email.com"
    password = "password123"
}
$loginJson = $loginData | ConvertTo-Json

try {
    $login = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method POST -Body $loginJson -ContentType "application/json"
    
    if ($login.success) {
        Write-Host "   EXITOSO - Login completado" -ForegroundColor Green
        Write-Host "   Usuario: $($login.data.user.email)" -ForegroundColor Gray
        Write-Host "   Rol: $($login.data.user.role)" -ForegroundColor Gray
        Write-Host "   Has Purchase: $($login.data.user.hasCompletedPurchase)" -ForegroundColor Gray
        
        $global:token = $login.data.accessToken
        $global:userId = $login.data.user.id
        $global:userEmail = $login.data.user.email
    } else {
        Write-Host "   FALLIDO - Login sin exito" -ForegroundColor Red
    }
} catch {
    Write-Host "   FALLIDO - Error: $($_.Exception.Message)" -ForegroundColor Red
}

# PRUEBA 3: Login con Credenciales Incorrectas
Write-Host ""
Write-Host "3. Login con password incorrecta..." -ForegroundColor Yellow
$wrongData = @{
    email = "juan.perez@email.com"
    password = "incorrecta123"
}
$wrongJson = $wrongData | ConvertTo-Json

try {
    $wrong = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method POST -Body $wrongJson -ContentType "application/json"
    Write-Host "   FALLIDO - Deberia haber rechazado" -ForegroundColor Red
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    if ($statusCode -eq 401) {
        Write-Host "   EXITOSO - Rechazo credenciales incorrectas (401)" -ForegroundColor Green
    } else {
        Write-Host "   FALLIDO - Codigo inesperado: $statusCode" -ForegroundColor Red
    }
}

# PRUEBA 4: Verificar Usuario Actual
Write-Host ""
Write-Host "4. Verificar usuario autenticado..." -ForegroundColor Yellow
if ($global:token) {
    try {
        $headers = @{
            Authorization = "Bearer $global:token"
        }
        $me = Invoke-RestMethod -Uri "$baseUrl/api/auth/me" -Method GET -Headers $headers
        
        if ($me.success) {
            Write-Host "   EXITOSO - Usuario verificado" -ForegroundColor Green
            Write-Host "   Email: $($me.data.user.email)" -ForegroundColor Gray
            Write-Host "   CustomId: $($me.data.user.customId)" -ForegroundColor Gray
        }
    } catch {
        Write-Host "   FALLIDO - Error al verificar: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    Write-Host "   OMITIDO - No hay token de login" -ForegroundColor Yellow
}

# PRUEBA 5: Activar Dashboard
Write-Host ""
Write-Host "5. Activar acceso al dashboard..." -ForegroundColor Yellow
$activateData = @{
    email = $global:userEmail
}
$activateJson = $activateData | ConvertTo-Json

try {
    $activate = Invoke-RestMethod -Uri "$baseUrl/api/test/complete-purchase" -Method POST -Body $activateJson -ContentType "application/json"
    
    if ($activate.success) {
        Write-Host "   EXITOSO - Dashboard activado" -ForegroundColor Green
        Write-Host "   Usuario puede acceder al dashboard" -ForegroundColor Gray
    }
} catch {
    Write-Host "   FALLIDO - Error: $($_.Exception.Message)" -ForegroundColor Red
}

# PRUEBA 6: Login con Otros Roles
Write-Host ""
Write-Host "6. Validar login de otros roles..." -ForegroundColor Yellow

$roles = @(
    @{Email="ana.martinez@laterraza.com"; Role="USPR"},
    @{Email="sofia.ramirez@amaxoft.com"; Role="ASIN"},
    @{Email="admin.general@amaxoft.com"; Role="ADM1"}
)

foreach ($user in $roles) {
    $roleData = @{
        email = $user.Email
        password = "password123"
    }
    $roleJson = $roleData | ConvertTo-Json
    
    try {
        $roleLogin = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method POST -Body $roleJson -ContentType "application/json"
        
        if ($roleLogin.success -and $roleLogin.data.user.role -eq $user.Role) {
            Write-Host "   EXITOSO - $($user.Role): $($user.Email)" -ForegroundColor Green
        } else {
            Write-Host "   FALLIDO - $($user.Role): Login o rol incorrecto" -ForegroundColor Red
        }
    } catch {
        Write-Host "   FALLIDO - $($user.Role): $($_.Exception.Message)" -ForegroundColor Red
    }
    
    Start-Sleep -Milliseconds 300
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PRUEBAS COMPLETADAS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Proximos pasos manuales:" -ForegroundColor Yellow
Write-Host "  1. Ir a http://localhost:3000/login" -ForegroundColor Gray
Write-Host "  2. Login con: juan.perez@email.com / password123" -ForegroundColor Gray
Write-Host "  3. Verificar acceso al dashboard" -ForegroundColor Gray
Write-Host "  4. Probar flujo de cotizacion completo" -ForegroundColor Gray
Write-Host ""

