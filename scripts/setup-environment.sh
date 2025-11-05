#!/bin/bash

# ===========================================
# Script de Configuración de Variables de Entorno
# ===========================================

set -e

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para mostrar mensajes
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Función para mostrar ayuda
show_help() {
    echo "Uso: $0 [ambiente]"
    echo ""
    echo "Ambientes disponibles:"
    echo "  development  - Configurar para desarrollo local"
    echo "  staging      - Configurar para ambiente de staging"
    echo "  production   - Configurar para ambiente de producción"
    echo ""
    echo "Ejemplos:"
    echo "  $0 development"
    echo "  $0 staging"
    echo "  $0 production"
}

# Verificar que se proporcione un ambiente
if [ $# -eq 0 ]; then
    log_error "Debe especificar un ambiente"
    show_help
    exit 1
fi

ENVIRONMENT=$1

# Validar ambiente
case $ENVIRONMENT in
    development|staging|production)
        ;;
    *)
        log_error "Ambiente inválido: $ENVIRONMENT"
        show_help
        exit 1
        ;;
esac

log_info "Configurando ambiente: $ENVIRONMENT"

# Verificar que existe el template
TEMPLATE_FILE="env.${ENVIRONMENT}.template"
if [ ! -f "$TEMPLATE_FILE" ]; then
    log_error "No se encontró el archivo template: $TEMPLATE_FILE"
    exit 1
fi

# Crear archivo .env.local
ENV_FILE=".env.local"
log_info "Creando archivo: $ENV_FILE"

# Copiar template a .env.local
cp "$TEMPLATE_FILE" "$ENV_FILE"

# Reemplazar placeholders específicos del ambiente
case $ENVIRONMENT in
    development)
        # Para desarrollo, usar localhost
        sed -i 's|postgresql://username:password@localhost:5432/amaxoft_dev|postgresql://postgres:password@localhost:5432/amaxoft_dev|g' "$ENV_FILE"
        sed -i 's|http://localhost:3000|http://localhost:3000|g' "$ENV_FILE"
        ;;
    staging)
        # Para staging, usar URLs de Vercel
        sed -i 's|https://amaxoft-admin-staging.vercel.app|https://amaxoft-admin-luixpt3ke-amaxofts-projects.vercel.app|g' "$ENV_FILE"
        ;;
    production)
        # Para producción, usar URLs de producción
        sed -i 's|https://amaxoft-admin.vercel.app|https://amaxoft-admin-kd3e4eygu-amaxofts-projects.vercel.app|g' "$ENV_FILE"
        ;;
esac

log_success "Archivo $ENV_FILE creado exitosamente"
log_info "Variables de entorno configuradas para: $ENVIRONMENT"

# Mostrar resumen
echo ""
log_info "Resumen de configuración:"
echo "  Ambiente: $ENVIRONMENT"
echo "  Archivo: $ENV_FILE"
echo "  Template: $TEMPLATE_FILE"

# Mostrar variables importantes
echo ""
log_info "Variables importantes configuradas:"
grep -E "^(NODE_ENV|NEXT_PUBLIC_APP_ENV|NEXTAUTH_URL|DATABASE_URL)" "$ENV_FILE" | head -5

echo ""
log_warning "IMPORTANTE: Revisa y actualiza las variables sensibles en $ENV_FILE"
log_warning "Especialmente: DATABASE_URL, NEXTAUTH_SECRET, JWT_SECRET"

log_success "Configuración completada para ambiente: $ENVIRONMENT"
