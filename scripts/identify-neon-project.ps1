# ===========================================
# IDENTIFICAR PROYECTO NEON CORRECTO
# ===========================================

Write-Host "IDENTIFICANDO PROYECTO NEON CORRECTO" -ForegroundColor Green
Write-Host "===================================" -ForegroundColor Green
Write-Host ""

Write-Host "INFORMACION CONFIRMADA:" -ForegroundColor Blue
Write-Host "======================" -ForegroundColor Blue
Write-Host ""

Write-Host "Organizacion encontrada:" -ForegroundColor White
Write-Host "  ID: org-aged-sound-67724576" -ForegroundColor Gray
Write-Host "  Nombre: Vercel: Amaxoft's projects" -ForegroundColor Gray
Write-Host "  Plan: free_v2" -ForegroundColor Gray
Write-Host ""

Write-Host "Ramas confirmadas en Neon (según capturas):" -ForegroundColor White
Write-Host "  ✅ main (DEFAULT)" -ForegroundColor Green
Write-Host "  ✅ development" -ForegroundColor Green
Write-Host "  ✅ preview/develop" -ForegroundColor Green
Write-Host "  ✅ preview/staging" -ForegroundColor Green
Write-Host "  ✅ stating (staging)" -ForegroundColor Green
Write-Host ""

Write-Host "PROBLEMA IDENTIFICADO:" -ForegroundColor Red
Write-Host "=====================" -ForegroundColor Red
Write-Host "El MCP puede conectarse a la organizacion pero no encuentra el proyecto" -ForegroundColor Red
Write-Host ""

Write-Host "POSIBLES CAUSAS:" -ForegroundColor Yellow
Write-Host "================" -ForegroundColor Yellow
Write-Host "1. El nombre del proyecto en Neon es diferente al esperado" -ForegroundColor White
Write-Host "2. El proyecto esta en una organizacion diferente" -ForegroundColor White
Write-Host "3. Necesitamos usar el teamId en lugar de org_id" -ForegroundColor White
Write-Host ""

Write-Host "SOLUCIONES A PROBAR:" -ForegroundColor Blue
Write-Host "===================" -ForegroundColor Blue
Write-Host ""

Write-Host "1. USAR TEAM ID EN LUGAR DE ORG ID" -ForegroundColor Yellow
Write-Host "-----------------------------------" -ForegroundColor Yellow
Write-Host "Intentar con teamId: org-aged-sound-67724576" -ForegroundColor Gray
Write-Host ""

Write-Host "2. BUSCAR PROYECTO POR NOMBRE" -ForegroundColor Yellow
Write-Host "-----------------------------" -ForegroundColor Yellow
Write-Host "Nombres posibles a probar:" -ForegroundColor White
Write-Host "  - amaxoft-admin" -ForegroundColor Gray
Write-Host "  - amaxoft" -ForegroundColor Gray
Write-Host "  - admin" -ForegroundColor Gray
Write-Host "  - vercel-amaxoft-s-projects" -ForegroundColor Gray
Write-Host ""

Write-Host "3. VERIFICAR EN CONSOLA WEB" -ForegroundColor Yellow
Write-Host "---------------------------" -ForegroundColor Yellow
Write-Host "Ve a: https://console.neon.tech/" -ForegroundColor Cyan
Write-Host "Pasos:" -ForegroundColor White
Write-Host "  a. Inicia sesion" -ForegroundColor Gray
Write-Host "  b. Ve a tu proyecto" -ForegroundColor Gray
Write-Host "  c. Copia el Project ID exacto de la URL" -ForegroundColor Gray
Write-Host "  d. Copia el Team ID de Settings" -ForegroundColor Gray
Write-Host ""

Write-Host "4. USAR CLI DE NEON" -ForegroundColor Yellow
Write-Host "-------------------" -ForegroundColor Yellow
Write-Host "Si tienes el CLI instalado:" -ForegroundColor White
Write-Host "  npx neonctl projects list" -ForegroundColor Gray
Write-Host ""

Write-Host "INFORMACION PARA PROBAR:" -ForegroundColor Blue
Write-Host "========================" -ForegroundColor Blue
Write-Host ""

Write-Host "Team ID encontrado: org-aged-sound-67724576" -ForegroundColor White
Write-Host "Organizacion: Vercel: Amaxoft's projects" -ForegroundColor White
Write-Host ""

Write-Host "COMANDOS A PROBAR:" -ForegroundColor Blue
Write-Host "==================" -ForegroundColor Blue
Write-Host ""

Write-Host "1. Listar proyectos con teamId:" -ForegroundColor White
Write-Host "   mcp_Neon_list_projects con teamId: org-aged-sound-67724576" -ForegroundColor Gray
Write-Host ""

Write-Host "2. Probar diferentes nombres de proyecto:" -ForegroundColor White
Write-Host "   - amaxoft-admin" -ForegroundColor Gray
Write-Host "   - amaxoft" -ForegroundColor Gray
Write-Host "   - admin" -ForegroundColor Gray
Write-Host ""

Write-Host "3. Crear branch de prueba:" -ForegroundColor White
Write-Host "   mcp_Neon_create_branch con diferentes projectId" -ForegroundColor Gray
Write-Host ""

Write-Host "SCRIPT COMPLETADO" -ForegroundColor Green
Write-Host "Usa esta informacion para probar diferentes configuraciones" -ForegroundColor Yellow
