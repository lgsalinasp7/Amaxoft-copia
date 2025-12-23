# Guía de Testing - Mercado Pago Integration

## Cuentas de Prueba

### Crear Cuentas de Prueba

#### Opción 1: Usando el Script (Linux/Mac)

```bash
# Configurar el Access Token de prueba
export MP_TEST_ACCESS_TOKEN="tu_access_token_de_prueba"

# Ejecutar el script
chmod +x scripts/create-test-accounts.sh
./scripts/create-test-accounts.sh
```

#### Opción 2: Manualmente con cURL

```bash
# Crear cuenta vendedor
curl -X POST \
  'https://api.mercadopago.com/users/test_user' \
  -H 'Authorization: Bearer YOUR_TEST_ACCESS_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"site_id": "MCO"}'

# Crear cuenta comprador
curl -X POST \
  'https://api.mercadopago.com/users/test_user' \
  -H 'Authorization: Bearer YOUR_TEST_ACCESS_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"site_id": "MCO"}'
```

Las cuentas creadas tendrán:

- Email: `test_user_XXXXXXXX@testuser.com`
- Password: Generado automáticamente

## Tarjetas de Prueba

### Tarjetas para Aprobar Pagos

#### Mastercard - Pago Aprobado

```
Número: 5031 7557 3453 0604
CVV: Cualquier número de 3 dígitos
Vencimiento: Cualquier fecha futura (ej: 12/25)
Titular: APRO (o cualquier nombre)
```

#### Visa - Pago Aprobado

```
Número: 4509 9535 6623 3704
CVV: 123
Vencimiento: 11/25
Titular: APRO
```

### Tarjetas para Rechazar Pagos

#### Fondos Insuficientes

```
Número: 4000 0000 0000 0002
CVV: 123
Vencimiento: 11/25
Titular: FUND
```

#### Tarjeta Rechazada por Forma de Pago

```
Número: 4000 0000 0000 0010
CVV: 123
Vencimiento: 11/25
Titular: FORM
```

### Tarjetas para Pagos Pendientes

#### Tarjeta Pendiente de Autorizaci\u00f3n

```
Número: 4000 0000 0000 0069
CVV: 123
Vencimiento: 11/25
Titular: PEND
```

## Testing PSE

Para probar pagos con PSE (débito bancario):

1. Selecciona "PSE" como método de pago
2. Elige cualquier banco de prueba
3. El pago quedará en estado "pending"
4. Mercado Pago enviará un webhook cuando el pago se apruebe (simulación)

## Flujo de Testing Completo

### 1. Configurar Ambiente de Testing

```bash
# En .env.local
USE_REAL_MERCADOPAGO=true
NODE_ENV=development
NEXT_PUBLIC_MP_TEST_PUBLIC_KEY=TEST-xxx
MP_TEST_ACCESS_TOKEN=TEST-xxx
```

### 2. Iniciar el Servidor

```bash
npm run dev
```

### 3. Probar Flujo de Pago

#### Paso 1: Crear Cotización

1. Ir a la landing page
2. Seleccionar una membresía
3. Completar el proceso de cotización
4. El usuario debe estar autenticado

#### Paso 2: Autorizar Cotización

1. El asesor debe asignar la cotización
2. Generar PIN de autorización
3. El usuario ingresa el PIN
4. La cotización pasa a estado "AUTHORIZED"

#### Paso 3: Procesar Pago

1. Abrir el modal de pago desde la cotización autorizada
2. Seleccionar método de pago
3. Para tarjetas: Se mostrará el Payment Brick de Mercado Pago
4. Ingresar datos de tarjeta de prueba
5. Confirmar el pago

#### Paso 4: Verificar Resultado

1. El pago debe procesarse exitosamente
2. El estado de la cotización debe cambiar a "PAID"
3. El usuario debe obtener acceso al dashboard
4. Se debe enviar email de confirmación

### 4. Probar Webhooks

#### Webhooks en Desarrollo Local

⚠️ **IMPORTANTE**: Los webhooks NO funcionarán en localhost porque Mercado Pago no puede acceder a `http://localhost:3000`.

**Opciones para testing:**

1. **Usar mock** (`USE_REAL_MERCADOPAGO=false`) - Recomendado para desarrollo
2. **Usar ngrok** (opcional) - Para debugging específico de webhooks
3. **Deploy a staging en Vercel** - Recomendado para testing completo

#### Simular Webhook Manualmente (Solo para Testing Local)

```bash
curl -X POST http://localhost:3000/api/webhooks/mercado-pago \
  -H "Content-Type: application/json" \
  -H "x-signature: ts=1234567890,v1=abc123def456" \
  -H "x-request-id: test-request-id-123" \
  -H "user-agent: MercadoPago API Client" \
  -d '{
    "type": "payment",
    "action": "payment.updated",
    "data": {
      "id": "123456789"
    }
  }'
```

**Nota**: Si `VALIDATE_WEBHOOK_SIGNATURE=true`, este request fallará porque la firma no es válida. Usa `VALIDATE_WEBHOOK_SIGNATURE=false` para testing local.

#### Testing de Webhooks en Staging (Recomendado)

1. Deploy a Vercel staging
2. Configurar webhook URL en Mercado Pago:
   ```
   https://your-app-staging.vercel.app/api/webhooks/mercado-pago
   ```
3. Activar `VALIDATE_WEBHOOK_SIGNATURE=true`
4. Hacer un pago de prueba
5. Verificar en logs que el webhook llegó y se procesó

#### Verificar Logs

```bash
# Los logs deben mostrar:
# - Webhook received from Mercado Pago
# - Webhook signature validated successfully (si está activado)
# - Payment webhook processed successfully
# - Payment status updated from webhook
```

## Testing de Suscripciones

### 1. Crear Suscripción

```bash
curl -X POST http://localhost:3000/api/subscriptions/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "membershipId": "membership_id_here"
  }'
```

### 2. Verificar Suscripción

1. La respuesta debe incluir `subscriptionId`
2. El usuario debe tener `membershipId` actualizado
3. Mercado Pago cobrará automáticamente cada mes

## Checklist de Testing

### Funcionalidad Básica

- [ ] SDK de Mercado Pago se inicializa correctamente
- [ ] Public Key está configurada
- [ ] Payment Brick se renderiza en el modal
- [ ] Formulario de pago es responsive

### Pagos Únicos

- [ ] Pago con tarjeta aprobada funciona
- [ ] Pago con tarjeta rechazada muestra error
- [ ] Pago pendiente muestra estado correcto
- [ ] Webhooks actualizan el estado del pago
- [ ] Usuario obtiene acceso al dashboard tras pago exitoso

### PSE

- [ ] Selección de banco funciona
- [ ] Redirección a banco de prueba funciona
- [ ] Webhook de confirmación actualiza estado

### Suscripciones

- [ ] Creación de suscripción funciona
- [ ] Usuario queda asociado a la membresía
- [ ] Mercado Pago procesa cobros recurrentes

### Estados y Errores

- [ ] Loading states se muestran correctamente
- [ ] Errores de red se manejan gracefully
- [ ] Errores de validación se muestran claramente
- [ ] Success messages son claros

### Logs y Monitoreo

- [ ] Logs estructurados se registran
- [ ] Errores se logean con contexto
- [ ] Webhooks se logean correctamente

## Escenarios de Error

### 1. Credenciales Inválidas

```
Error esperado: "Mercado Pago test access token no configurado"
Verificar: .env.local tiene las credenciales correctas
Solución: Verificar ENV_VARIABLES.md para configuración completa
```

### 2. Preferencia de Pago Falla

```
Error esperado: "Error creating payment preference"
Verificar: Logs del servidor para detalles
Solución: Verificar que las credenciales sean válidas y el monto sea mayor a 0
```

### 3. Webhook con Firma Inválida

```
Error esperado: "Webhook signature validation FAILED"
Verificar: VALIDATE_WEBHOOK_SIGNATURE en config
Solución:
- En desarrollo: Usar VALIDATE_WEBHOOK_SIGNATURE=false
- En staging/prod: Verificar que MP_WEBHOOK_SECRET esté configurado correctamente
```

### 4. Webhook con Timestamp Antiguo

```
Error esperado: "Webhook timestamp too old (replay attack?)"
Causa: El webhook tiene más de 5 minutos de antigüedad
Solución: Verificar que el reloj del servidor esté sincronizado
```

### 5. Pago Rechazado

```
Error esperado: "Error procesando el pago"
Verificar: Usar tarjeta de prueba correcta
Solución: Consultar tarjetas de prueba en la guía
```

### 6. APP_URL Incorrecto

```
Error esperado: Webhooks no llegan al servidor
Causa: APP_URL apunta a localhost o URL incorrecta
Solución: En staging/prod, usar URL pública accesible (HTTPS)
```

## Monitoreo en Producción

Cuando pases a producción:

1. **Activar validación de firma:**

   ```
   VALIDATE_WEBHOOK_SIGNATURE=true
   ```

2. **Usar credenciales de producción:**

   ```
   NODE_ENV=production
   NEXT_PUBLIC_MP_PROD_PUBLIC_KEY=APP_USR-xxx
   MP_PROD_ACCESS_TOKEN=APP_USR-xxx
   ```

3. **Configurar webhook en Mercado Pago:**
   - URL: `https://tudominio.com/api/webhooks/mercado-pago`
   - Eventos: `payment.updated`, `payment.created`

4. **Monitorear logs:**
   - Pagos exitosos
   - Pagos fallidos
   - Webhooks recibidos
   - Errores de API

## Referencias

- [Tarjetas de Prueba](https://www.mercadopago.com.co/developers/es/docs/your-integrations/test/cards)
- [Cuentas de Prueba](https://www.mercadopago.com.co/developers/es/docs/your-integrations/test/accounts)
- [Webhooks](https://www.mercadopago.com.co/developers/es/docs/your-integrations/notifications/webhooks)
- [Checkout Bricks](https://www.mercadopago.com.co/developers/es/docs/checkout-bricks/landing)
