# Requires: Git, Node.js, npm, (opcional) Vercel CLI autenticado
param(
  [string]$TargetBranch = "main",
  [switch]$SkipVercel
)

function Exec($cmd) {
  Write-Host "→ $cmd" -ForegroundColor Cyan
  $LASTEXITCODE = 0
  & cmd /c $cmd
  if ($LASTEXITCODE -ne 0) {
    throw "Error ejecutando: $cmd"
  }
}

Write-Host "Validando que el arbol de trabajo este limpio..." -ForegroundColor Yellow
Exec "git diff --quiet || (echo 'Hay cambios sin commitear. Haz commit o stash antes.' && exit 1)"

Write-Host "Actualizando referencias remotas..." -ForegroundColor Yellow
Exec "git fetch --all --prune"

# Detectar branch objetivo (main/master)
$hasMain = (& git show-ref --verify --quiet refs/heads/main); $hasMaster = (& git show-ref --verify --quiet refs/heads/master)
if ($LASTEXITCODE -eq 0 -and $hasMain -ne $null) { $TargetBranch = "main" }
elseif ($hasMaster -ne $null) { $TargetBranch = "master" }

Write-Host "Ejecutando validaciones pre-push (lint, types, build)..." -ForegroundColor Yellow
Exec "npm run validate:prepush"

Write-Host "Asegurando 'develop' actualizado" -ForegroundColor Yellow
Exec "git checkout develop"
Exec "git pull --rebase --autostash"

Write-Host "Cambiando a rama objetivo '$TargetBranch'" -ForegroundColor Yellow
Exec "git checkout $TargetBranch"
Exec "git pull --rebase --autostash"

Write-Host "Merge 'develop' → '$TargetBranch' (no-ff)" -ForegroundColor Yellow
$msg = "chore(release): merge develop into $TargetBranch (automatico)"
Exec "git merge --no-ff develop -m `"$msg`""

Write-Host "Creando tag de release..." -ForegroundColor Yellow
$tag = (Get-Date -Format "yyyyMMdd-HHmmss")
$tagName = "release-$tag"
Exec "git tag -a $tagName -m `"Release $tagName`""

Write-Host "Pushing rama y tags..." -ForegroundColor Yellow
Exec "git push origin $TargetBranch"
Exec "git push origin $tagName"

if (-not $SkipVercel) {
  Write-Host "Desplegando a Vercel (produccion)..." -ForegroundColor Yellow
  Write-Host "(Si no estas autenticado en Vercel, ejecuta: vercel login)" -ForegroundColor DarkYellow
  try {
    Exec "vercel --prod --confirm"
  } catch {
    Write-Host "Fallo el despliegue automatico en Vercel. Revisa autenticacion o despliega manualmente desde el dashboard." -ForegroundColor DarkYellow
  }
}

Write-Host "Release completado: $TargetBranch actualizado y tag $tagName creado." -ForegroundColor Green