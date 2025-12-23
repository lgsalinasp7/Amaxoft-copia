#!/bin/bash

# Script para crear cuentas de prueba en Mercado Pago
# Documentación: https://www.mercadopago.com.co/developers/es/docs/your-integrations/test/accounts

# Colores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}====================================${NC}"
echo -e "${BLUE}Crear Cuentas de Prueba Mercado Pago${NC}"
echo -e "${BLUE}====================================${NC}\n"

# Verificar que el Access Token esté configurado
if [ -z "$MP_TEST_ACCESS_TOKEN" ]; then
    echo -e "${RED}Error: MP_TEST_ACCESS_TOKEN no está configurado${NC}"
    echo -e "${YELLOW}Por favor ejecuta:${NC}"
    echo -e "export MP_TEST_ACCESS_TOKEN=tu_access_token_de_prueba"
    exit 1
fi

echo -e "${YELLOW}Usando Access Token: ${MP_TEST_ACCESS_TOKEN:0:20}...${NC}\n"

# Crear cuenta de prueba para vendedor
echo -e "${GREEN}Creando cuenta de prueba VENDEDOR...${NC}"
SELLER_RESPONSE=$(curl -s -X POST \
  'https://api.mercadopago.com/users/test_user' \
  -H "Authorization: Bearer $MP_TEST_ACCESS_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "site_id": "MCO"
  }')

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Cuenta vendedor creada exitosamente${NC}"
    echo -e "${BLUE}Detalles:${NC}"
    echo "$SELLER_RESPONSE" | jq '.'
    echo ""
else
    echo -e "${RED}✗ Error creando cuenta vendedor${NC}"
    echo "$SELLER_RESPONSE"
    exit 1
fi

# Crear cuenta de prueba para comprador
echo -e "${GREEN}Creando cuenta de prueba COMPRADOR...${NC}"
BUYER_RESPONSE=$(curl -s -X POST \
  'https://api.mercadopago.com/users/test_user' \
  -H "Authorization: Bearer $MP_TEST_ACCESS_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "site_id": "MCO"
  }')

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Cuenta comprador creada exitosamente${NC}"
    echo -e "${BLUE}Detalles:${NC}"
    echo "$BUYER_RESPONSE" | jq '.'
    echo ""
else
    echo -e "${RED}✗ Error creando cuenta comprador${NC}"
    echo "$BUYER_RESPONSE"
    exit 1
fi

# Guardar credenciales en archivo
echo -e "${YELLOW}Guardando credenciales en test-accounts.json...${NC}"
echo "{
  \"seller\": $SELLER_RESPONSE,
  \"buyer\": $BUYER_RESPONSE
}" > test-accounts.json

echo -e "${GREEN}✓ Credenciales guardadas en test-accounts.json${NC}\n"

# Mostrar resumen
echo -e "${BLUE}====================================${NC}"
echo -e "${BLUE}Resumen de Cuentas Creadas${NC}"
echo -e "${BLUE}====================================${NC}\n"

echo -e "${GREEN}Vendedor:${NC}"
echo "$SELLER_RESPONSE" | jq -r '"  Email: \(.email)\n  Password: \(.password)"'

echo -e "\n${GREEN}Comprador:${NC}"
echo "$BUYER_RESPONSE" | jq -r '"  Email: \(.email)\n  Password: \(.password)"'

echo -e "\n${YELLOW}⚠️  Importante:${NC}"
echo -e "1. Guarda estas credenciales en un lugar seguro"
echo -e "2. Estas cuentas son solo para testing"
echo -e "3. No uses estas cuentas en producción"
echo -e "4. Las credenciales también están en test-accounts.json\n"

echo -e "${GREEN}¡Listo! Cuentas de prueba creadas exitosamente${NC}"

