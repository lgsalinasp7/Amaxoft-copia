# ===========================================
# DIAGNOSTICO DE PROBLEMAS 401
# ===========================================

Write-Host "DIAGNOSTICO DE PROBLEMAS 401" -ForegroundColor Red
Write-Host "============================" -ForegroundColor Red
Write-Host ""

Write-Host "PROBLEMA IDENTIFICADO:" -ForegroundColor Yellow
Write-Host "Todos los endpoints devuelven 401 No autorizado" -ForegroundColor Yellow
Write-Host "Esto indica un problema con el middleware" -ForegroundColor Yellow
Write-Host ""

Write-Host "POSIBLES CAUSAS:" -ForegroundColor Blue
Write-Host "================" -ForegroundColor Blue
Write-Host ""

Write-Host "1. RATE LIMITING:" -ForegroundColor White
Write-Host "   El middleware puede estar bloqueando por rate limiting" -ForegroundColor Gray
Write-Host "   Solucion: Verificar configuracion de rate limiting" -ForegroundColor Gray
Write-Host ""

Write-Host "2. MIDDLEWARE CONFIGURATION:" -ForegroundColor White
Write-Host "   Las rutas publicas pueden no estar configuradas correctamente" -ForegroundColor Gray
Write-Host "   Solucion: Revisar PUBLIC_ROUTES en middleware.ts" -ForegroundColor Gray
Write-Host ""

Write-Host "3. VERCEL DEPLOYMENT:" -ForegroundColor White
Write-Host "   El deployment puede no haber actualizado el middleware" -ForegroundColor Gray
Write-Host "   Solucion: Verificar que el nuevo codigo se haya desplegado" -ForegroundColor Gray
Write-Host ""

Write-Host "4. EDGE RUNTIME:" -ForegroundColor White
Write-Host "   El middleware puede tener problemas con Edge Runtime" -ForegroundColor Gray
Write-Host "   Solucion: Simplificar el middleware o cambiar runtime" -ForegroundColor Gray
Write-Host ""

Write-Host "SOLUCIONES A PROBAR:" -ForegroundColor Blue
Write-Host "===================" -ForegroundColor Blue
Write-Host ""

Write-Host "1. VERIFICAR DEPLOYMENT:" -ForegroundColor Yellow
Write-Host "   Ve a Vercel Dashboard y verifica que el ultimo commit se haya desplegado" -ForegroundColor Gray
Write-Host "   URL: https://vercel.com/amaxofts-projects/amaxoft-admin" -ForegroundColor Cyan
Write-Host ""

Write-Host "2. PROBAR EN NAVEGADOR:" -ForegroundColor Yellow
Write-Host "   Abre estas URLs en tu navegador:" -ForegroundColor Gray
Write-Host "   - https://amaxoft-admin-luixpt3ke-amaxofts-projects.vercel.app/api/health" -ForegroundColor Cyan
Write-Host "   - https://amaxoft-admin-luixpt3ke-amaxofts-projects.vercel.app/api/test-simple" -ForegroundColor Cyan
Write-Host ""

Write-Host "3. SIMPLIFICAR MIDDLEWARE:" -ForegroundColor Yellow
Write-Host "   Crear una version simplificada del middleware para testing" -ForegroundColor Gray
Write-Host ""

Write-Host "4. VERIFICAR LOGS:" -ForegroundColor Yellow
Write-Host "   Revisar los logs de Vercel para ver errores especificos" -ForegroundColor Gray
Write-Host ""

Write-Host "COMANDOS PARA VERIFICAR:" -ForegroundColor Blue
Write-Host "========================" -ForegroundColor Blue
Write-Host ""

Write-Host "Verificar el ultimo commit desplegado:" -ForegroundColor White
Write-Host "git log --oneline -1" -ForegroundColor Gray
Write-Host ""

Write-Host "Verificar el estado de las ramas:" -ForegroundColor White
Write-Host "git status" -ForegroundColor Gray
Write-Host ""

Write-Host "Verificar deployments en Vercel:" -ForegroundColor White
Write-Host "Usar MCP de Vercel para listar deployments" -ForegroundColor Gray
Write-Host ""

Write-Host "ACCIONES INMEDIATAS:" -ForegroundColor Blue
Write-Host "===================" -ForegroundColor Blue
Write-Host ""

Write-Host "1. Abrir navegador y probar manualmente:" -ForegroundColor White
Write-Host "   https://amaxoft-admin-luixpt3ke-amaxofts-projects.vercel.app/api/health" -ForegroundColor Cyan
Write-Host ""

Write-Host "2. Si funciona en navegador pero no en PowerShell:" -ForegroundColor White
Write-Host "   El problema es con User-Agent o headers" -ForegroundColor Gray
Write-Host ""

Write-Host "3. Si no funciona en navegador:" -ForegroundColor White
Write-Host "   El problema es con el middleware o deployment" -ForegroundColor Gray
Write-Host ""

Write-Host "4. Revisar logs de Vercel:" -ForegroundColor White
Write-Host "   Ve a Vercel Dashboard -> Functions -> Logs" -ForegroundColor Gray
Write-Host ""

Write-Host "SCRIPT COMPLETADO" -ForegroundColor Green
Write-Host "Prueba manualmente en el navegador y reporta resultados" -ForegroundColor Yellow
