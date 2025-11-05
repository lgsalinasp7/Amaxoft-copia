# ===========================================
# CONFIGURACIÓN DE BRANCH STAGING EN NEON
# ===========================================

# Este script te guía paso a paso para crear un branch de staging en Neon

echo "🌱 CONFIGURACIÓN DE BRANCH STAGING EN NEON"
echo "=========================================="
echo ""

# ===========================================
# PASO 1: VERIFICAR CONEXIÓN ACTUAL
# ===========================================
echo "📋 PASO 1: Verificar conexión actual a Neon"
echo "-------------------------------------------"

# Verificar si existe DATABASE_URL en .env.local
if [ -f ".env.local" ]; then
    echo "✅ Archivo .env.local encontrado"
    CURRENT_DB_URL=$(grep "DATABASE_URL" .env.local | head -1 | cut -d'=' -f2 | tr -d '"')
    echo "🔗 Database URL actual: $CURRENT_DB_URL"
else
    echo "❌ Archivo .env.local no encontrado"
    echo "💡 Ejecuta primero: powershell -ExecutionPolicy Bypass -File scripts/setup-environment.ps1 -Environment development"
    exit 1
fi

echo ""
echo "📋 PASO 2: Crear branch staging en Neon"
echo "---------------------------------------"
echo ""
echo "🌐 Ve a: https://console.neon.tech/"
echo ""
echo "📝 Pasos a seguir:"
echo "1. Inicia sesión en tu cuenta de Neon"
echo "2. Selecciona tu proyecto AMAXOFT"
echo "3. Ve a la sección 'Branches'"
echo "4. Haz clic en 'Create Branch'"
echo "5. Configuración del branch:"
echo "   - Name: staging"
echo "   - Parent: main (o la rama principal)"
echo "   - Description: Branch para ambiente de staging"
echo "6. Haz clic en 'Create Branch'"
echo ""

# ===========================================
# PASO 3: CONFIGURAR VARIABLES DE ENTORNO
# ===========================================
echo "📋 PASO 3: Configurar variables de entorno"
echo "-------------------------------------------"
echo ""
echo "🔧 Después de crear el branch, necesitarás:"
echo ""
echo "1. Copiar la nueva DATABASE_URL del branch staging"
echo "2. Actualizar el archivo env.staging.template con la nueva URL"
echo "3. Configurar las variables en Vercel para el ambiente staging"
echo ""

# ===========================================
# PASO 4: CONFIGURAR EN VERCEL
# ===========================================
echo "📋 PASO 4: Configurar en Vercel"
echo "--------------------------------"
echo ""
echo "🌐 Ve a: https://vercel.com/dashboard"
echo ""
echo "📝 Pasos a seguir:"
echo "1. Selecciona tu proyecto 'amaxoft-admin'"
echo "2. Ve a 'Settings' → 'Environment Variables'"
echo "3. Agrega las siguientes variables para 'Preview' (staging):"
echo ""
echo "   DATABASE_URL = [URL del branch staging de Neon]"
echo "   NEXTAUTH_SECRET = [tu secret de NextAuth]"
echo "   JWT_SECRET = [tu secret de JWT]"
echo "   NODE_ENV = staging"
echo ""

# ===========================================
# PASO 5: PROBAR CONFIGURACIÓN
# ===========================================
echo "📋 PASO 5: Probar configuración"
echo "-------------------------------"
echo ""
echo "🧪 Para probar que todo funciona:"
echo ""
echo "1. Haz un push a la rama staging:"
echo "   git checkout staging"
echo "   git push origin staging"
echo ""
echo "2. Verifica el deployment en Vercel"
echo "3. Prueba la conexión a la base de datos"
echo "4. Ejecuta el seeding de datos mock:"
echo "   npm run db:seed-mock:staging"
echo ""

# ===========================================
# INFORMACIÓN ADICIONAL
# ===========================================
echo "📋 INFORMACIÓN ADICIONAL"
echo "------------------------"
echo ""
echo "🔗 URLs importantes:"
echo "   - Neon Console: https://console.neon.tech/"
echo "   - Vercel Dashboard: https://vercel.com/dashboard"
echo "   - GitHub Actions: https://github.com/amaxoftcolombia-stack/amaxoft-admin/actions"
echo ""
echo "📊 Ambientes configurados:"
echo "   - Development: develop branch → Preview deployment"
echo "   - Staging: staging branch → Preview deployment"
echo "   - Production: main branch → Production deployment"
echo ""

echo "✅ Script completado"
echo "💡 Sigue los pasos manuales para completar la configuración"