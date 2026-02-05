# 🧪 Guía de Prueba - Payment Brick de Mercado Pago

## ✅ Cambios Realizados

### 1. **MercadoPagoBrick.tsx** - Corrección Principal

- ✅ **Eliminado** el uso de `preferenceId` en la inicialización
- ✅ **Configurado** para usar `amount` directamente (método correcto para Payment Brick)
- ✅ Simplificada la lógica de inicialización
- ✅ Removidas variables innecesarias (`preferenceId`, `hasCreatedPreferenceRef`)

**Antes:**

```typescript
const initialization = preferenceId ? { preferenceId: preferenceId } : { amount: amount };
```

**Ahora:**

```typescript
const initialization = {
  amount: amount, // Payment Brick usa amount directamente
};
```

### 2. **PaymentModal.tsx** - Simplificación

- ✅ Eliminado el estado `showBrick` (innecesario)
- ✅ Simplificada la lógica de renderización
- ✅ El Brick se muestra directamente cuando `useRealMercadoPago === true` y es pago con tarjeta
- ✅ Botones ocultos cuando el Brick está activo (el Brick tiene su propio botón de pago)

### 3. **Flujo Correcto del Payment Brick**

Según la documentación oficial de Mercado Pago:

#### Payment Brick (lo que usas ahora)

- ✅ Usa `amount` en la inicialización
- ✅ Renderiza formulario de pago inline
- ✅ Procesa el pago directamente
- ✅ NO necesita `preferenceId` upfront
- ✅ NO necesita `back_urls` (maneja todo internamente)

#### Checkout Pro (alternativa, NO aplicable aquí)

- ❌ Usa `preferenceId` creada previamente
- ❌ Redirige a página de Mercado Pago
- ❌ Requiere `back_urls` para retornar

---

## 🧪 Pasos para Probar

### 1. Verificar Variables de Entorno

Asegúrate de que tu `.env.local` tenga:

```env
# Mercado Pago - TEST MODE
NEXT_PUBLIC_MP_TEST_PUBLIC_KEY=TEST-xxxxxx-xxxxxx-xxxxxx-xxxxxx
MP_TEST_ACCESS_TOKEN=TEST-xxxxxx-xxxxxx-xxxxxx-xxxxxx

# Habilitar Mercado Pago Real
NEXT_PUBLIC_USE_REAL_MERCADOPAGO=true
```

### 2. Verificar Consola del Navegador

Al abrir el modal de pago, deberías ver:

```
🔍 PaymentModal Debug: {
  useRealMercadoPago: true,
  isCardPayment: true,
  paymentMethod: "credit",
  ...
}

[MercadoPago] Initializing SDK...
[MercadoPago] SDK initialized successfully
[MercadoPago] SDK initialized, ready to render Payment Brick
[MercadoPago] Ready to render Payment Brick with: { amount: 2012290, initialization: { amount: 2012290 } }
[MercadoPago] Rendering Payment Brick component
```

### 3. Comportamiento Esperado

#### ✅ CORRECTO

1. Abres el modal de pago
2. Seleccionas "Tarjeta de crédito" o "Tarjeta de débito"
3. **Inmediatamente** aparece el formulario de Mercado Pago con:
   - Campo de número de tarjeta
   - Campo de fecha de vencimiento
   - Campo de CVV
   - Campo de nombre del titular
   - Selector de cuotas
   - Botón "Pagar" del Brick

#### ❌ INCORRECTO (problema anterior)

1. Abres el modal de pago
2. Seleccionas tarjeta
3. Ves "Inicializando..." o "Esperando preferencia..."
4. Nunca aparece el formulario de pago

### 4. Tarjetas de Prueba de Mercado Pago

Usa estas tarjetas de prueba (válidas para Colombia):

#### Tarjeta Aprobada

```
Número: 4509 9535 6623 3704
CVV: 123
Fecha: 11/25
Nombre: APRO
```

#### Tarjeta Rechazada (Fondos Insuficientes)

```
Número: 5031 7557 3453 0604
CVV: 123
Fecha: 11/25
Nombre: FUND
```

#### Tarjeta Rechazada (Otros Motivos)

```
Número: 3711 803032 57522
CVV: 1234
Fecha: 11/25
Nombre: OTRA
```

### 5. Probar el Flujo Completo

1. **Abrir la aplicación**: http://localhost:3001
2. **Login** con tu usuario de prueba
3. **Ir a cotizaciones** y seleccionar una cotización pendiente
4. **Abrir modal de pago** (botón "Pagar")
5. **Seleccionar** "Tarjeta de crédito"
6. **Verificar** que el Payment Brick se renderiza inmediatamente
7. **Llenar** el formulario con tarjeta de prueba `4509 9535 6623 3704`
8. **Click** en el botón "Pagar" del Brick
9. **Verificar** que el pago se procesa exitosamente

---

## 🐛 Troubleshooting

### Problema: No aparece el formulario de pago

**Revisar en consola del navegador:**

```javascript
// 1. ¿SDK se inicializó?
[MercadoPago] SDK initialized successfully ✅

// 2. ¿Está listo para renderizar?
[MercadoPago] Ready to render Payment Brick with: { amount: ... } ✅

// 3. ¿Se está renderizando?
[MercadoPago] Rendering Payment Brick component ✅
```

**Si falta alguno:**

- ❌ No se inicializa SDK → Verificar `NEXT_PUBLIC_MP_TEST_PUBLIC_KEY`
- ❌ No está listo → Verificar `useRealMercadoPago` en logs
- ❌ No se renderiza → Abrir DevTools Elements y buscar `<div id="mercadopago-brick-container">`

### Problema: Error "Public Key no configurada"

```bash
# Verificar que existe la variable
echo $NEXT_PUBLIC_MP_TEST_PUBLIC_KEY

# Si no existe, agregarla a .env.local
echo "NEXT_PUBLIC_MP_TEST_PUBLIC_KEY=TEST-tu-public-key" >> .env.local

# Reiniciar el servidor
npm run dev
```

### Problema: El Brick se renderiza pero no procesa el pago

Verificar en logs del servidor (consola donde corre `npm run dev`):

```
{"level":"info","msg":"Payment Brick form submitted"}
{"level":"info","msg":"Creating payment preference for quotation"}
{"level":"info","msg":"Payment preference created successfully"}
```

---

## 📋 Checklist de Verificación

- [ ] Variables de entorno configuradas (`NEXT_PUBLIC_MP_TEST_PUBLIC_KEY`)
- [ ] `NEXT_PUBLIC_USE_REAL_MERCADOPAGO=true` en `.env.local`
- [ ] Servidor corriendo en http://localhost:3001
- [ ] Consola del navegador sin errores
- [ ] Payment Brick se renderiza al seleccionar tarjeta
- [ ] Tarjeta de prueba funciona (`4509 9535 6623 3704`)
- [ ] Pago se procesa exitosamente
- [ ] Webhook recibe notificación (opcional, revisar logs)

---

## 📚 Documentación Oficial

- [Payment Brick - Mercado Pago Docs](https://www.mercadopago.com.co/developers/es/docs/checkout-bricks/payment-brick/introduction)
- [Tarjetas de Prueba Colombia](https://www.mercadopago.com.co/developers/es/docs/checkout-bricks/payment-brick/test/test-cards)
- [SDK React de Mercado Pago](https://www.mercadopago.com.co/developers/es/docs/sdks-library/client-side/mp-library/installation)

---

## ✨ Próximos Pasos

Una vez que el Payment Brick funcione correctamente:

1. ✅ Implementar manejo de errores mejorado
2. ✅ Agregar tracking de conversiones
3. ✅ Configurar webhooks para confirmaciones
4. ✅ Testing con diferentes tarjetas
5. ✅ Configurar para producción

---

**Última actualización:** 2025-12-28
**Servidor activo en:** http://localhost:3001
