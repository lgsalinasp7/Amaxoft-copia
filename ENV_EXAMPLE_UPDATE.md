# Actualización Requerida para .env.example

## ⚠️ ACCIÓN REQUERIDA

El archivo `.env.example` necesita ser actualizado manualmente porque está protegido por globalignore.

## 📝 Instrucciones

1. Abre el archivo `.env.example` en tu editor
2. Busca las líneas 43-46 (sección de Mercado Pago)
3. Reemplaza el contenido antiguo con el nuevo contenido de abajo

## ❌ Contenido Antiguo (Eliminar)

```env
# --------------------------------------------
# PAGOS (Futuro - Mercado Pago)
# --------------------------------------------
# MERCADOPAGO_ACCESS_TOKEN=""
# MERCADOPAGO_PUBLIC_KEY=""
```

## ✅ Contenido Nuevo (Copiar)

```env
# --------------------------------------------
# MERCADO PAGO - Pagos y Suscripciones
# --------------------------------------------
# Obtén tus credenciales en: https://www.mercadopago.com.co/developers/panel
# Ver CREDENTIALS_GUIDE.md para instrucciones detalladas paso a paso

# Credenciales de Test (para desarrollo)
NEXT_PUBLIC_MP_TEST_PUBLIC_KEY="TEST-tu-public-key-aqui"
MP_TEST_ACCESS_TOKEN="TEST-tu-access-token-aqui"
MP_WEBHOOK_SECRET_TEST="tu-webhook-secret-test-aqui"

# Credenciales de Producción (para production)
NEXT_PUBLIC_MP_PROD_PUBLIC_KEY="APP_USR-tu-public-key-aqui"
MP_PROD_ACCESS_TOKEN="APP_USR-tu-access-token-aqui"
MP_WEBHOOK_SECRET_PROD="tu-webhook-secret-prod-aqui"

# Feature Flags
USE_REAL_MERCADOPAGO="false"  # true para usar SDK real, false para mock
VALIDATE_WEBHOOK_SIGNATURE="false"  # true en producción, false en desarrollo

# URLs del servidor
APP_URL="http://localhost:3000"  # URL del servidor para webhooks (backend)
# En producción: APP_URL="https://tudominio.com"
```

## 📋 Variables Agregadas

- ✅ `NEXT_PUBLIC_MP_TEST_PUBLIC_KEY` - Public Key de test (frontend)
- ✅ `MP_TEST_ACCESS_TOKEN` - Access Token de test (backend)
- ✅ `MP_WEBHOOK_SECRET_TEST` - Secret para validar webhooks en test
- ✅ `NEXT_PUBLIC_MP_PROD_PUBLIC_KEY` - Public Key de producción (frontend)
- ✅ `MP_PROD_ACCESS_TOKEN` - Access Token de producción (backend)
- ✅ `MP_WEBHOOK_SECRET_PROD` - Secret para validar webhooks en producción
- ✅ `USE_REAL_MERCADOPAGO` - Feature flag para SDK real o mock
- ✅ `VALIDATE_WEBHOOK_SIGNATURE` - Feature flag para validación de firma
- ✅ `APP_URL` - URL del servidor para webhooks (backend)

## ✅ Después de Actualizar

1. Guarda el archivo `.env.example`
2. Verifica que todas las variables estén presentes
3. Elimina este archivo (`ENV_EXAMPLE_UPDATE.md`)
4. Commit los cambios

## 🎯 Impacto

Con esta actualización:

- ✅ Nuevos desarrolladores tendrán el template correcto
- ✅ Todas las variables necesarias estarán documentadas
- ✅ Referencias a `CREDENTIALS_GUIDE.md` incluidas
- ✅ Comentarios explicativos agregados
