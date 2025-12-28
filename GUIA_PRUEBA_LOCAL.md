# 🧪 Guía de Prueba Local - Mercado Pago TEST

## ✅ Configuración Verificada

Tu configuración local está lista para probar con credenciales de TEST:

```env
USE_REAL_MERCADOPAGO=true
NODE_ENV=development
NEXT_PUBLIC_MP_TEST_PUBLIC_KEY=TEST-31f799bd-893c-4229-ba93-afe018e6c55c
MP_TEST_ACCESS_TOKEN=TEST-5766254406546662-122211-24ed19c851e0d4c800c919fb2193038e-3068718221
NEXT_PUBLIC_APP_URL=http://localhost:3000
APP_URL=http://localhost:3000
```

---

## 🚀 Pasos para Probar

### 1. Iniciar el Servidor

```bash
npm run dev
```

El servidor debería iniciar en `http://localhost:3000`

### 2. Flujo de Prueba Completo

#### Paso 1: Autenticarse

- Ve a `http://localhost:3000`
- Inicia sesión con tu usuario de prueba

#### Paso 2: Generar/Ver Cotización

- Ve a la sección de cotizaciones
- Selecciona una cotización existente o genera una nueva
- Asegúrate de que la cotización tenga un total (ej: $2.012.290)

#### Paso 3: Autorizar con PIN (si aplica)

- Si la cotización requiere PIN, ingresa el PIN recibido por email
- O genera un PIN desde la vista del asesor

#### Paso 4: Ir al Pago

- Haz clic en "Pagar Ahora" o "Pagar con Mercado Pago"
- Se abrirá el modal de pago

#### Paso 5: Seleccionar Método de Pago

- Selecciona "Tarjeta de crédito" o "Tarjeta de débito"
- Haz clic en "Continuar al Pago"

#### Paso 6: Usar Tarjeta de Prueba

- El Payment Brick de Mercado Pago debería aparecer
- Ingresa los datos de una tarjeta de prueba (ver abajo)

---

## 💳 Tarjetas de Prueba de Mercado Pago

### ✅ Tarjeta que APRUEBA el Pago

```
Número: 4509 9535 6623 3704
CVV: 123
Vencimiento: 11/25 (cualquier fecha futura)
Nombre del Titular: APRO
```

**Resultado esperado**: El pago se procesará exitosamente y verás la pantalla de éxito.

---

### ❌ Tarjeta que RECHAZA el Pago

```
Número: 4013 5406 8274 6260
CVV: 123
Vencimiento: 11/25
Nombre del Titular: OTHE
```

**Resultado esperado**: El pago será rechazado y verás un mensaje de error.

---

### ⏳ Tarjeta que queda PENDIENTE

```
Número: 4013 5406 8274 6260
CVV: 123
Vencimiento: 11/25
Nombre del Titular: CONT
```

**Resultado esperado**: El pago quedará pendiente y se procesará después.

---

## 🔍 Qué Verificar

### ✅ En el Modal de Pago

1. **Resumen del Pago**:
   - Debe mostrar el cliente correcto
   - Debe mostrar la membresía y plan
   - Debe mostrar el total correcto (ej: $2.012.290)

2. **Métodos de Pago**:
   - Deben aparecer todas las opciones (crédito, débito, PSE, efectivo, Mercado Crédito)

3. **Payment Brick**:
   - Debe aparecer cuando seleccionas "Tarjeta de crédito" o "débito"
   - Debe tener el formulario de Mercado Pago
   - No debe mostrar errores en la consola

### ✅ En la Consola del Navegador

Abre DevTools (F12) y verifica:

- **Sin errores** relacionados con Mercado Pago
- **Sin errores** de `NEXT_PUBLIC_MP_TEST_PUBLIC_KEY`
- **Logs informativos** sobre la inicialización del SDK

### ✅ En la Consola del Servidor

Verifica en la terminal donde corre `npm run dev`:

- **Sin errores** de `MP_TEST_ACCESS_TOKEN`
- **Logs** sobre la creación de preferencias de pago
- **Logs** sobre el procesamiento del pago

---

## 🐛 Troubleshooting

### Error: "Mercado Pago Public Key no configurada"

**Solución**:

1. Verifica que `.env.local` tenga `NEXT_PUBLIC_MP_TEST_PUBLIC_KEY`
2. Reinicia el servidor: `npm run dev`
3. Limpia la caché del navegador (Ctrl+Shift+R)

### Error: "Access Token no configurado"

**Solución**:

1. Verifica que `.env.local` tenga `MP_TEST_ACCESS_TOKEN`
2. Verifica que NO tenga `NEXT_PUBLIC_` al inicio
3. Reinicia el servidor

### El Payment Brick no aparece

**Solución**:

1. Verifica la consola del navegador para errores
2. Asegúrate de que `USE_REAL_MERCADOPAGO=true`
3. Verifica que la Public Key empiece con `TEST-`
4. Intenta en modo incógnito para evitar problemas de caché

### El pago se procesa pero no se actualiza en la BD

**Solución**:

1. Verifica que el endpoint `/api/payments/process-brick` exista
2. Revisa los logs del servidor para errores
3. Verifica que la base de datos esté conectada

---

## 📊 Flujo Esperado Completo

```
1. Usuario autenticado
   ↓
2. Ve cotización autorizada
   ↓
3. Hace clic en "Pagar Ahora"
   ↓
4. Se abre modal de pago
   ↓
5. Selecciona "Tarjeta de crédito"
   ↓
6. Hace clic en "Continuar al Pago"
   ↓
7. Aparece Payment Brick de Mercado Pago
   ↓
8. Ingresa datos de tarjeta de prueba
   ↓
9. Mercado Pago procesa el pago (modo TEST)
   ↓
10. Se muestra pantalla de éxito
   ↓
11. Usuario recibe acceso al dashboard
```

---

## ✅ Checklist de Prueba

- [ ] Servidor iniciado sin errores
- [ ] Modal de pago se abre correctamente
- [ ] Resumen del pago muestra información correcta
- [ ] Payment Brick aparece al seleccionar tarjeta
- [ ] Puedo ingresar datos de tarjeta de prueba
- [ ] Pago con tarjeta "APRO" se aprueba exitosamente
- [ ] Pago con tarjeta "OTHE" se rechaza correctamente
- [ ] Después del pago exitoso, veo pantalla de éxito
- [ ] Usuario recibe acceso al dashboard
- [ ] No hay errores en consola del navegador
- [ ] No hay errores en consola del servidor

---

## 🎯 Objetivo de la Prueba

Verificar que:

1. ✅ El flujo de pago funciona end-to-end
2. ✅ Mercado Pago se integra correctamente
3. ✅ Los pagos se procesan en modo TEST (sin cobrar dinero real)
4. ✅ El usuario recibe acceso al dashboard después del pago
5. ✅ No hay errores en el proceso

---

## 📝 Notas Importantes

- **Modo TEST**: Los pagos NO cobran dinero real
- **Tarjetas de Prueba**: Solo funcionan con credenciales de TEST
- **Webhook**: No es necesario para pruebas locales básicas
- **Caché**: Si algo no funciona, limpia la caché del navegador

---

¡Listo para probar! 🚀
