#!/bin/bash
# Script para ejecutar seed de datos mock según el ambiente

echo "🌱 AMAXOFT - Seed de Datos Mock"
echo "================================"

# Función para mostrar ayuda
show_help() {
    echo "Uso: $0 [AMBIENTE]"
    echo ""
    echo "Ambientes disponibles:"
    echo "  development  - Datos para desarrollo local"
    echo "  staging      - Datos para ambiente de staging"
    echo "  production   - Datos para producción (solo si es necesario)"
    echo ""
    echo "Ejemplos:"
    echo "  $0 development"
    echo "  $0 staging"
    echo ""
    echo "Variables de entorno requeridas:"
    echo "  DATABASE_URL - URL de conexión a la base de datos"
}

# Verificar argumentos
if [ $# -eq 0 ]; then
    echo "❌ Error: Debes especificar un ambiente"
    echo ""
    show_help
    exit 1
fi

AMBIENTE=$1

# Validar ambiente
case $AMBIENTE in
    "development"|"staging"|"production")
        echo "✅ Ambiente válido: $AMBIENTE"
        ;;
    *)
        echo "❌ Error: Ambiente '$AMBIENTE' no válido"
        echo ""
        show_help
        exit 1
        ;;
esac

# Configurar variables de entorno según el ambiente
case $AMBIENTE in
    "development")
        echo "🔧 Configurando para desarrollo..."
        export NODE_ENV=development
        export APP_ENV=development
        # Obtén DATABASE_URL desde .env.local o variables de entorno
        if [ -z "$DATABASE_URL_DEV" ] && [ -z "$DATABASE_URL" ]; then
            echo "❌ Error: DATABASE_URL_DEV o DATABASE_URL debe estar configurada"
            echo "   Configura DATABASE_URL en tu archivo .env.local"
            exit 1
        fi
        export DATABASE_URL=${DATABASE_URL_DEV:-$DATABASE_URL}
        ;;
    "staging")
        echo "🔧 Configurando para staging..."
        export NODE_ENV=staging
        export APP_ENV=staging
        # Obtén DATABASE_URL desde .env.local o variables de entorno
        if [ -z "$DATABASE_URL_STAGING" ] && [ -z "$DATABASE_URL" ]; then
            echo "❌ Error: DATABASE_URL_STAGING o DATABASE_URL debe estar configurada"
            echo "   Configura DATABASE_URL en tu archivo .env.local"
            exit 1
        fi
        export DATABASE_URL=${DATABASE_URL_STAGING:-$DATABASE_URL}
        ;;
    "production")
        echo "⚠️  ADVERTENCIA: Estás a punto de ejecutar seed en PRODUCCIÓN"
        echo "   Esto puede afectar datos reales. ¿Estás seguro? (y/N)"
        read -r confirm
        if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
            echo "❌ Operación cancelada"
            exit 1
        fi
        echo "🔧 Configurando para producción..."
        export NODE_ENV=production
        export APP_ENV=production
        # Obtén DATABASE_URL desde .env.local o variables de entorno
        if [ -z "$DATABASE_URL_PROD" ] && [ -z "$DATABASE_URL" ]; then
            echo "❌ Error: DATABASE_URL_PROD o DATABASE_URL debe estar configurada"
            echo "   ⚠️  ADVERTENCIA: No uses valores por defecto en producción"
            exit 1
        fi
        export DATABASE_URL=${DATABASE_URL_PROD:-$DATABASE_URL}
        ;;
esac

# Verificar que DATABASE_URL esté configurada
if [ -z "$DATABASE_URL" ]; then
    echo "❌ Error: DATABASE_URL no está configurada"
    echo "   Configura la variable de entorno DATABASE_URL_$AMBIENTE"
    exit 1
fi

echo "📊 Configuración:"
echo "   Ambiente: $AMBIENTE"
echo "   NODE_ENV: $NODE_ENV"
echo "   APP_ENV: $APP_ENV"
echo "   DATABASE_URL: ${DATABASE_URL:0:50}..."
echo ""

# Generar Prisma Client
echo "🔨 Generando Prisma Client..."
npx prisma generate

# Ejecutar migraciones si es necesario
echo "🔄 Verificando migraciones..."
npx prisma db push

# Ejecutar seed de datos mock
echo "🌱 Ejecutando seed de datos mock..."
npx tsx prisma/seed-mock-data.ts

echo ""
echo "✅ Seed completado exitosamente para ambiente: $AMBIENTE"
echo ""
echo "📋 Próximos pasos:"
echo "   1. Verificar datos en la base de datos"
echo "   2. Probar la aplicación"
echo "   3. Configurar variables de entorno adicionales si es necesario"
