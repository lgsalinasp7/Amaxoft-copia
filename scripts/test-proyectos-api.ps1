# Script de Prueba - API de Proyectos
# Ejecutar desde PowerShell: .\scripts\test-proyectos-api.ps1

$baseUrl = "http://localhost:3000"
$tenantSlug = "tu-tenant-slug"  # Cambiar por tu slug real

Write-Host "=== PRUEBAS API PROYECTOS ===" -ForegroundColor Cyan
Write-Host ""

# 1. Listar Proyectos
Write-Host "1. Listando proyectos..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/tenant/$tenantSlug/proyectos" -Method GET
    Write-Host "   Proyectos encontrados: $($response.data.Count)" -ForegroundColor Green
    $response.data | ForEach-Object {
        Write-Host "   - $($_.nombre) [$($_.metodoGestion)] - $($_.porcentajeAvance)%" -ForegroundColor White
    }
} catch {
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# 2. Crear Proyecto Sencillo
Write-Host "2. Creando proyecto modo SENCILLO..." -ForegroundColor Yellow
$bodySimple = @{
    nombre = "Proyecto Test Sencillo $(Get-Date -Format 'HHmmss')"
    metodoGestion = "SENCILLO"
    descripcion = "Proyecto de prueba automatizada"
    fechaInicio = (Get-Date).ToString("yyyy-MM-dd")
    fechaFinEstimada = (Get-Date).AddDays(30).ToString("yyyy-MM-dd")
    prioridad = "MEDIA"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/tenant/$tenantSlug/proyectos" -Method POST -Body $bodySimple -ContentType "application/json"
    $proyectoSencilloId = $response.data.id
    Write-Host "   Creado: $($response.data.nombre) (ID: $proyectoSencilloId)" -ForegroundColor Green
} catch {
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# 3. Crear Proyecto Scrum
Write-Host "3. Creando proyecto modo SCRUM..." -ForegroundColor Yellow
$bodyScrum = @{
    nombre = "Proyecto Test Scrum $(Get-Date -Format 'HHmmss')"
    metodoGestion = "SCRUM"
    descripcion = "Proyecto Scrum de prueba"
    fechaInicio = (Get-Date).ToString("yyyy-MM-dd")
    fechaFinEstimada = (Get-Date).AddDays(90).ToString("yyyy-MM-dd")
    prioridad = "ALTA"
    objetivoProyecto = "Desarrollar MVP del producto"
    visionProducto = "Una app que revolucione el mercado"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/tenant/$tenantSlug/proyectos" -Method POST -Body $bodyScrum -ContentType "application/json"
    $proyectoScrumId = $response.data.id
    Write-Host "   Creado: $($response.data.nombre) (ID: $proyectoScrumId)" -ForegroundColor Green
} catch {
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# 4. Obtener Dashboard de Proyecto
if ($proyectoScrumId) {
    Write-Host "4. Obteniendo dashboard del proyecto Scrum..." -ForegroundColor Yellow
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/api/tenant/$tenantSlug/proyectos/$proyectoScrumId/dashboard" -Method GET
        Write-Host "   Proyecto: $($response.data.proyecto.nombre)" -ForegroundColor Green
        Write-Host "   Progreso: $($response.data.proyecto.porcentajeAvance)%" -ForegroundColor White
        Write-Host "   Tareas: $($response.data.estadisticas.tareasCompletadas)/$($response.data.estadisticas.tareasTotal)" -ForegroundColor White
    } catch {
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}
Write-Host ""

# 5. Crear Tarea en Proyecto Sencillo
if ($proyectoSencilloId) {
    Write-Host "5. Creando tarea en proyecto sencillo..." -ForegroundColor Yellow
    $bodyTarea = @{
        titulo = "Tarea de prueba"
        descripcion = "Descripcion de la tarea"
        prioridad = "ALTA"
        fechaVencimiento = (Get-Date).AddDays(7).ToString("yyyy-MM-dd")
    } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/api/tenant/$tenantSlug/proyectos/$proyectoSencilloId/tareas" -Method POST -Body $bodyTarea -ContentType "application/json"
        Write-Host "   Tarea creada: $($response.data.titulo)" -ForegroundColor Green
    } catch {
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}
Write-Host ""

# 6. Crear Item en Backlog (Scrum)
if ($proyectoScrumId) {
    Write-Host "6. Creando item en Product Backlog..." -ForegroundColor Yellow
    $bodyBacklog = @{
        titulo = "Historia de Usuario de Prueba"
        descripcion = "Como usuario quiero X para Y"
        tipo = "USER_STORY"
        prioridad = "MUST_HAVE"
        storyPoints = 5
        criteriosAceptacion = "Dado X, Cuando Y, Entonces Z"
    } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/api/tenant/$tenantSlug/proyectos/$proyectoScrumId/backlog" -Method POST -Body $bodyBacklog -ContentType "application/json"
        Write-Host "   Item creado: $($response.data.titulo)" -ForegroundColor Green
    } catch {
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}
Write-Host ""

# 7. Crear Sprint (Scrum)
if ($proyectoScrumId) {
    Write-Host "7. Creando Sprint..." -ForegroundColor Yellow
    $bodySprint = @{
        nombre = "Sprint 1"
        objetivo = "Completar funcionalidades basicas"
        fechaInicio = (Get-Date).ToString("yyyy-MM-dd")
        fechaFin = (Get-Date).AddDays(14).ToString("yyyy-MM-dd")
    } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/api/tenant/$tenantSlug/proyectos/$proyectoScrumId/sprints" -Method POST -Body $bodySprint -ContentType "application/json"
        Write-Host "   Sprint creado: $($response.data.nombre)" -ForegroundColor Green
    } catch {
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}
Write-Host ""

# 8. Obtener EVM (Scrum)
if ($proyectoScrumId) {
    Write-Host "8. Obteniendo metricas EVM..." -ForegroundColor Yellow
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/api/tenant/$tenantSlug/proyectos/$proyectoScrumId/evm" -Method GET
        Write-Host "   EV (Valor Ganado): $($response.data.valorGanado)" -ForegroundColor Green
        Write-Host "   SPI: $($response.data.spi)" -ForegroundColor White
        Write-Host "   CPI: $($response.data.cpi)" -ForegroundColor White
    } catch {
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}
Write-Host ""

# 9. Crear Leccion Aprendida
if ($proyectoScrumId) {
    Write-Host "9. Creando leccion aprendida..." -ForegroundColor Yellow
    $bodyLeccion = @{
        titulo = "Mejorar proceso de estimacion"
        tipo = "MEJORA"
        area = "PLANIFICACION"
        descripcion = "Las estimaciones fueron muy optimistas"
        recomendacion = "Agregar buffer del 20%"
        impacto = "ALTO"
    } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/api/tenant/$tenantSlug/proyectos/$proyectoScrumId/lecciones" -Method POST -Body $bodyLeccion -ContentType "application/json"
        Write-Host "   Leccion creada: $($response.data.titulo)" -ForegroundColor Green
    } catch {
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}
Write-Host ""

Write-Host "=== PRUEBAS COMPLETADAS ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "URLs para probar en navegador:" -ForegroundColor Yellow
Write-Host "  Lista: $baseUrl/tenant/$tenantSlug/proyectos" -ForegroundColor White
Write-Host "  Nuevo: $baseUrl/tenant/$tenantSlug/proyectos/nuevo" -ForegroundColor White
if ($proyectoScrumId) {
    Write-Host "  Detalle: $baseUrl/tenant/$tenantSlug/proyectos/$proyectoScrumId" -ForegroundColor White
}
