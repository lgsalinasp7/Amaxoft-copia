# ===========================================
# CONFIGURACION MCP NEON - GUIA DE SETUP
# ===========================================

Write-Host "CONFIGURACION MCP NEON - GUIA DE SETUP" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""

Write-Host "PROBLEMA IDENTIFICADO:" -ForegroundColor Red
Write-Host "El MCP de Neon no puede conectarse correctamente" -ForegroundColor Red
Write-Host ""

Write-Host "PASOS PARA SOLUCIONAR:" -ForegroundColor Blue
Write-Host "======================" -ForegroundColor Blue
Write-Host ""

Write-Host "1. OBTENER API KEY DE NEON" -ForegroundColor Yellow
Write-Host "---------------------------" -ForegroundColor Yellow
Write-Host "Ve a: https://console.neon.tech/" -ForegroundColor Cyan
Write-Host "Pasos:" -ForegroundColor White
Write-Host "  a. Inicia sesion en tu cuenta" -ForegroundColor Gray
Write-Host "  b. Ve a Settings -> API Keys" -ForegroundColor Gray
Write-Host "  c. Haz clic en 'Create API Key'" -ForegroundColor Gray
Write-Host "  d. Dale un nombre (ej: 'Cursor MCP')" -ForegroundColor Gray
Write-Host "  e. Copia el API Key generado" -ForegroundColor Gray
Write-Host ""

Write-Host "2. CONFIGURAR VARIABLE DE ENTORNO" -ForegroundColor Yellow
Write-Host "----------------------------------" -ForegroundColor Yellow
Write-Host "En PowerShell (como administrador):" -ForegroundColor White
Write-Host ""
Write-Host "  # Configurar variable de entorno del sistema" -ForegroundColor Gray
Write-Host "  [Environment]::SetEnvironmentVariable('NEON_API_KEY', 'tu_api_key_aqui', 'Machine')" -ForegroundColor Gray
Write-Host ""
Write-Host "  # O configurar para la sesion actual" -ForegroundColor Gray
Write-Host "  `$env:NEON_API_KEY = 'tu_api_key_aqui'" -ForegroundColor Gray
Write-Host ""

Write-Host "3. OBTENER PROJECT ID DE NEON" -ForegroundColor Yellow
Write-Host "-----------------------------" -ForegroundColor Yellow
Write-Host "En la consola de Neon:" -ForegroundColor White
Write-Host "  a. Ve a tu proyecto AMAXOFT" -ForegroundColor Gray
Write-Host "  b. En la URL veras algo como:" -ForegroundColor Gray
Write-Host "     https://console.neon.tech/app/projects/[PROJECT_ID]" -ForegroundColor Gray
Write-Host "  c. Copia el PROJECT_ID de la URL" -ForegroundColor Gray
Write-Host ""

Write-Host "4. OBTENER TEAM ID DE NEON" -ForegroundColor Yellow
Write-Host "---------------------------" -ForegroundColor Yellow
Write-Host "En la consola de Neon:" -ForegroundColor White
Write-Host "  a. Ve a Settings -> General" -ForegroundColor Gray
Write-Host "  b. Busca 'Team ID' o 'Organization ID'" -ForegroundColor Gray
Write-Host "  c. Copia el Team ID" -ForegroundColor Gray
Write-Host ""

Write-Host "5. ACTUALIZAR CONFIGURACION MCP" -ForegroundColor Yellow
Write-Host "--------------------------------" -ForegroundColor Yellow
Write-Host "Archivo: C:\Users\lgsal\.cursor\mcp.json" -ForegroundColor White
Write-Host ""
Write-Host "Actualizar la seccion Neon con:" -ForegroundColor Gray
Write-Host ""
Write-Host '  "Neon": {' -ForegroundColor Gray
Write-Host '    "url": "https://mcp.neon.tech/mcp",' -ForegroundColor Gray
Write-Host '    "headers": {' -ForegroundColor Gray
Write-Host '      "Authorization": "Bearer ${NEON_API_KEY}"' -ForegroundColor Gray
Write-Host '    }' -ForegroundColor Gray
Write-Host '  }' -ForegroundColor Gray
Write-Host ""

Write-Host "6. REINICIAR CURSOR" -ForegroundColor Yellow
Write-Host "-------------------" -ForegroundColor Yellow
Write-Host "Despues de configurar todo:" -ForegroundColor White
Write-Host "  a. Cierra Cursor completamente" -ForegroundColor Gray
Write-Host "  b. Vuelve a abrir Cursor" -ForegroundColor Gray
Write-Host "  c. Verifica que no haya errores de MCP en la consola" -ForegroundColor Gray
Write-Host ""

Write-Host "7. PROBAR CONEXION" -ForegroundColor Yellow
Write-Host "------------------" -ForegroundColor Yellow
Write-Host "Una vez configurado, podras usar comandos como:" -ForegroundColor White
Write-Host "  - Listar proyectos" -ForegroundColor Gray
Write-Host "  - Crear branches" -ForegroundColor Gray
Write-Host "  - Ejecutar SQL" -ForegroundColor Gray
Write-Host "  - Gestionar datos" -ForegroundColor Gray
Write-Host ""

Write-Host "INFORMACION ACTUAL CONFIRMADA:" -ForegroundColor Blue
Write-Host "=============================" -ForegroundColor Blue
Write-Host "Segun las capturas de pantalla que enviaste:" -ForegroundColor White
Write-Host "  ✅ Ramas creadas en Neon:" -ForegroundColor Green
Write-Host "     - main (DEFAULT)" -ForegroundColor Gray
Write-Host "     - development" -ForegroundColor Gray
Write-Host "     - preview/develop" -ForegroundColor Gray
Write-Host "     - preview/staging" -ForegroundColor Gray
Write-Host "     - stating (staging)" -ForegroundColor Gray
Write-Host ""
Write-Host "  ✅ Deployments activos en Vercel:" -ForegroundColor Green
Write-Host "     - Production: amaxoft-admin-kd3e4eygu-amaxofts-projects.vercel.app" -ForegroundColor Gray
Write-Host "     - Development: amaxoft-admin-fg0xqqdg1-amaxofts-projects.vercel.app" -ForegroundColor Gray
Write-Host "     - Staging: amaxoft-admin-luixpt3ke-amaxofts-projects.vercel.app" -ForegroundColor Gray
Write-Host ""

Write-Host "ALTERNATIVA TEMPORAL:" -ForegroundColor Blue
Write-Host "====================" -ForegroundColor Blue
Write-Host "Mientras configuras el MCP de Neon, puedes:" -ForegroundColor White
Write-Host "  1. Usar la consola web de Neon para gestionar branches" -ForegroundColor Gray
Write-Host "  2. Usar el CLI de Neon si lo tienes instalado" -ForegroundColor Gray
Write-Host "  3. Continuar con la configuracion manual" -ForegroundColor Gray
Write-Host ""

Write-Host "SCRIPT COMPLETADO" -ForegroundColor Green
Write-Host "Sigue los pasos para configurar el MCP de Neon correctamente" -ForegroundColor Yellow

