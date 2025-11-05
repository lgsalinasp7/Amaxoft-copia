# Helper script para limpiar credenciales del historial
# Este script será usado por git filter-branch

$files = @(
    "env.example",
    "env.production.example", 
    "env.development.example",
    "CONFIGURACION_RESEND_VERCEL.md",
    "CONFIGURACION_VARIABLES_VERCEL.md",
    "scripts/setup-neon-database.js",
    "scripts/setup-env.js",
    "scripts/seed-mock-data.sh"
)

foreach ($file in $files) {
    if (Test-Path $file) {
        $content = Get-Content $file -Raw
        $content = $content -replace "npg_5Duv4nORzILK", "[REDACTED-PASSWORD]"
        $content = $content -replace "re_7ja6J9XK_JpUkevarVqPCADnADtvfZx6e", "[REDACTED-API-KEY]"
        $content = $content -replace "amaxoft-prod-secret-key-2024-CHANGE-THIS", "[REDACTED-SECRET]"
        Set-Content $file -Value $content -NoNewline
    }
}

