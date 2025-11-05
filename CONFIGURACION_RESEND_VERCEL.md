# 📧 CONFIGURACIÓN RESEND EN VERCEL - AMAXOFT

## 🎯 PROBLEMA IDENTIFICADO

El log de Vercel muestra que `RESEND_API_KEY` no se encuentra durante el build:

```
⚠️ [EMAIL] RESEND_API_KEY no encontrada en variables de entorno
⚠️ [EMAIL] Asegúrate de configurar RESEND_API_KEY en .env.local
```

## ✅ SOLUCIÓN COMPLETA

### **PASO 1: Configurar Variables de Entorno en Vercel**

1. **Accede al Dashboard de Vercel:**
   - Ve a: https://vercel.com/dashboard
   - Selecciona el proyecto: **amaxoft-admin**

2. **Navega a Variables de Entorno:**
   - Settings → Environment Variables

3. **Agrega/Verifica estas variables:**

   | Variable            | Valor                                          | Entornos                             |
   | ------------------- | ---------------------------------------------- | ------------------------------------ |
   | `RESEND_API_KEY`    | `[OBTENER DESDE: https://resend.com/api-keys]` | **Production, Preview, Development** |
   | `RESEND_FROM_EMAIL` | `noreply@updates.amaxoft.com`                  | **Production, Preview, Development** |
   | `RESEND_FROM_NAME`  | `Amaxoft`                                      | **Production, Preview, Development** |
   | `NEXTAUTH_URL`      | `https://tu-dominio.vercel.app`                | **Production**                       |

   **✅ NOTA:** Usamos `noreply@updates.amaxoft.com` porque ese dominio ya está verificado en Resend.

   **⚠️ IMPORTANTE:**
   - Marca **TODOS** los entornos (Production, Preview, Development)
   - Asegúrate de que `RESEND_API_KEY` esté correctamente configurada
   - Actualiza `NEXTAUTH_URL` con tu dominio real de Vercel

4. **Guarda los cambios**

5. **Redeploy el proyecto:**
   - Los cambios en variables de entorno requieren un nuevo deploy
   - Ve a Deployments → Redeploy el último deployment

---

### **PASO 2: Configurar Dominio en Resend**

#### **Opción A: Usar noreply@amaxoft.com (Recomendado)**

Para usar `noreply@amaxoft.com`, necesitas verificar el dominio raíz `amaxoft.com` en Resend:

1. **Accede a Resend Dashboard:**
   - Ve a: https://resend.com/domains
   - Haz clic en "Add Domain"
   - Ingresa: `amaxoft.com`

2. **Configuración DNS en GoDaddy:**

   Resend te dará los siguientes registros DNS que debes agregar en GoDaddy:

   **Para verificación de dominio (DKIM):**
   - **Tipo:** TXT
   - **Nombre:** `resend._domainkey`
   - **Valor:** (el valor que Resend te proporcione)
   - **TTL:** Auto

   **Para envío de emails (SPF):**
   - **Tipo:** TXT
   - **Nombre:** `@` (o dominio raíz)
   - **Valor:** `v=spf1 include:amazonses.com ~all`
   - **TTL:** Auto

   **Para DMARC (Opcional pero recomendado):**
   - **Tipo:** TXT
   - **Nombre:** `_dmarc`
   - **Valor:** `v=DMARC1; p=none; rua=mailto:dmarc@amaxoft.com`
   - **TTL:** Auto

3. **Verificar dominio:**
   - Espera a que los DNS se propaguen (puede tardar 24-48 horas)
   - Resend verificará automáticamente cuando los registros estén correctos
   - El estado cambiará a "Verified" (verde)

#### **Opción B: Usar noreply@updates.amaxoft.com (Alternativa Rápida)**

Si ya tienes `updates.amaxoft.com` verificado (como se muestra en la imagen), puedes usar:

1. **Actualizar variable en Vercel:**
   - Cambia `RESEND_FROM_EMAIL` a: `noreply@updates.amaxoft.com`
   - No necesitas configurar DNS adicionales

2. **Actualizar código:**
   - El código ya está configurado para leer `RESEND_FROM_EMAIL` de variables de entorno
   - Solo necesitas cambiar la variable en Vercel

---

### **PASO 3: Validar Configuración**

#### **1. Verificar Variables en Vercel:**

```bash
# Después del redeploy, verifica los logs
# Deberías ver:
✅ [EMAIL] Confirmación enviada a ...
✅ [EMAIL] Notificación de cotización enviada a ...
```

#### **2. Probar Email en Producción:**

**Opción A: Página Web (Recomendado)**

1. Ve a: `https://tu-dominio.vercel.app/api-docs/email-test`
2. Ingresa tu email
3. Selecciona tipo de prueba:
   - **Email Simple** → Solo email de prueba
   - **Todos los Emails** → Confirmación, cotización, PIN, escalamiento
4. Haz clic en **"Enviar Email de Prueba"**
5. Espera el resultado

**Opción B: Swagger UI**

1. Ve a: `https://tu-dominio.vercel.app/api-docs`
2. Busca: **"Testing"** → **"Probar sistema de emails"**
3. Haz clic en **"Try it out"**
4. Ingresa tu email en el body:
   ```json
   {
     "email": "tu-email@ejemplo.com"
   }
   ```
5. Haz clic en **"Execute"**

**Opción C: cURL**

```bash
curl -X POST https://tu-dominio.vercel.app/api/test-email \
  -H "Content-Type: application/json" \
  -d '{"email": "tu-email@ejemplo.com"}'
```

#### **3. Verificar en Resend Dashboard:**

- Ve a: https://resend.com/emails
- Deberías ver los emails enviados en el log
- Verifica que el remitente sea `noreply@updates.amaxoft.com`
- Revisa el estado de entrega

#### **4. Tipos de Emails Disponibles:**

- ✅ **Email de prueba simple** → `POST /api/test-email`
- ✅ **Todos los emails** → `POST /api/test-all-emails` (confirmation, quotation, pin, escalation)

---

## 🔄 FLUJOS DE EMAIL AUTOMÁTICOS

### **1. Registro de Usuario → Activación de Cuenta**

```
Usuario se registra → Email desde noreply@amaxoft.com →
Confirmación con token (24h) → Cuenta activa
```

**Ubicación en código:** `src/app/api/auth/register/route.ts` (línea 306)

### **2. Solicitud de Cotización → Notificación**

```
Usuario solicita cotización → Email desde noreply@amaxoft.com →
Cliente recibe confirmación con detalles
```

**Ubicación en código:** `src/services/quotationService.ts` (línea 236)

### **3. Autorización con PIN → Email con PIN**

```
Asesor genera PIN → Email desde noreply@amaxoft.com →
Cliente recibe PIN de 6 dígitos (expira en 15 min)
```

**Ubicación en código:** `src/services/pinService.ts`

---

## 📋 CHECKLIST DE CONFIGURACIÓN

### **Variables de Entorno en Vercel:**

- [ ] `RESEND_API_KEY` configurada en Production, Preview, Development
- [ ] `RESEND_FROM_EMAIL` configurada como `noreply@amaxoft.com` (o `noreply@updates.amaxoft.com`)
- [ ] `RESEND_FROM_NAME` configurada como `Amaxoft`
- [ ] `NEXTAUTH_URL` configurada con el dominio correcto de Vercel

### **Dominio en Resend:**

- [ ] Dominio `amaxoft.com` agregado en Resend (si usas Opción A)
- [ ] Registros DNS configurados en GoDaddy
- [ ] Dominio verificado (estado "Verified" en verde)
- [ ] O usar `updates.amaxoft.com` (si usas Opción B)

### **Validación:**

- [ ] Nuevo deploy realizado después de cambiar variables
- [ ] Email de prueba enviado exitosamente
- [ ] Logs de Vercel muestran `✅ [EMAIL]` en lugar de `⚠️ [EMAIL]`
- [ ] Emails aparecen en Resend Dashboard

---

## 🚨 PROBLEMAS COMUNES Y SOLUCIONES

### **1. "RESEND_API_KEY no encontrada"**

**Causa:** Variable no configurada en Vercel o no disponible en build time
**Solución:**

- Verifica que la variable esté en **todos los entornos** (Production, Preview, Development)
- Realiza un **nuevo deploy** después de agregar la variable
- Verifica que el nombre de la variable sea exactamente `RESEND_API_KEY`

### **2. "Email rejected: Domain not verified"**

**Causa:** Dominio no verificado en Resend
**Solución:**

- Verifica que el dominio esté en estado "Verified" en Resend Dashboard
- Si usas `noreply@amaxoft.com`, verifica que `amaxoft.com` esté verificado
- Si usas `noreply@updates.amaxoft.com`, verifica que `updates.amaxoft.com` esté verificado

### **3. "Emails no llegan a la bandeja de entrada"**

**Causa:** Puede ser spam, configuración DNS incorrecta, o dominio no verificado
**Solución:**

- Revisa la carpeta de spam
- Verifica los registros DNS en GoDaddy
- Revisa el estado del dominio en Resend
- Verifica los logs en Resend Dashboard para ver si hay bounces

---

## 📞 PRÓXIMOS PASOS

1. **Configurar variables en Vercel** (Paso 1)
2. **Decidir dominio:** ¿`noreply@amaxoft.com` o `noreply@updates.amaxoft.com`?
3. **Configurar dominio en Resend** (Paso 2)
4. **Realizar nuevo deploy**
5. **Validar con email de prueba**

---

## ✅ ESTADO ACTUAL DEL CÓDIGO

- ✅ `emailService.ts` actualizado para usar `noreply@updates.amaxoft.com` (dominio verificado)
- ✅ `env.example` actualizado con nueva configuración
- ✅ Código listo para usar variables de entorno
- ✅ Flujos automáticos de email implementados
- ✅ Endpoints de prueba disponibles (`/api/test-email`, `/api/test-all-emails`)
- ✅ Página de prueba disponible (`/api-docs/email-test`)

**🚀 Solo falta configurar las variables en Vercel y probar el envío.**
