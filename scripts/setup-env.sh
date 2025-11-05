#!/bin/bash
# Script para configurar variables de entorno por ambiente

echo "🔧 AMAXOFT - Configuración de Variables de Entorno"
echo "=================================================="

# Función para mostrar ayuda
show_help() {
    echo "Uso: $0 [AMBIENTE]"
    echo ""
    echo "Ambientes disponibles:"
    echo "  development  - Configurar para desarrollo local"
    echo "  staging       - Configurar para ambiente de staging"
    echo "  production    - Configurar para producción"
    echo ""
    echo "Ejemplos:"
    echo "  $0 development"
    echo "  $0 staging"
    echo ""
    echo "Este script creará el archivo .env.local correspondiente"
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

# Archivo de destino
ENV_FILE=".env.local"

# Verificar si ya existe el archivo
if [ -f "$ENV_FILE" ]; then
    echo "⚠️  El archivo $ENV_FILE ya existe"
    echo "   ¿Quieres sobrescribirlo? (y/N)"
    read -r confirm
    if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
        echo "❌ Operación cancelada"
        exit 1
    fi
fi

# Copiar archivo de ejemplo
EXAMPLE_FILE="env.$AMBIENTE.example"
if [ ! -f "$EXAMPLE_FILE" ]; then
    echo "❌ Error: No se encontró el archivo de ejemplo $EXAMPLE_FILE"
    exit 1
fi

echo "📋 Copiando configuración de $EXAMPLE_FILE a $ENV_FILE..."
cp "$EXAMPLE_FILE" "$ENV_FILE"

echo "✅ Archivo $ENV_FILE creado exitosamente"
echo ""
echo "📝 Próximos pasos:"
echo "   1. Edita $ENV_FILE y reemplaza los valores marcados con 'CHANGE-THIS'"
echo "   2. Configura las URLs de base de datos según el branch de Neon correspondiente"
echo "   3. Configura las claves de API reales"
echo "   4. Nunca subas archivos .env a Git (están en .gitignore)"
echo ""
echo "🔗 URLs de base de datos por ambiente:"
echo "   - Development: Branch 'development' en Neon"
echo "   - Staging: Branch 'staging' en Neon"
echo "   - Production: Branch 'main' en Neon"
echo ""
echo "📚 Para más información, consulta ENVIRONMENT_CONFIG.md"
