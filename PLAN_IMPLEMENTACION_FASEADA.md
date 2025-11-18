# Plan de Implementación Faseada - Sin Google OAuth Inicialmente

## Estrategia de Implementación

**Decisión:** Implementar todo el plan EXCEPTO Google OAuth, que se dejará preparado pero inactivo. Esto permite:

- ✅ Implementar registro rápido con email + teléfono inmediatamente
- ✅ Continuar con todos los demás procesos sin bloqueos
- ✅ Agregar Google OAuth después sin afectar lo ya implementado
- ✅ Probar y validar el flujo principal primero

## Fase de Implementación Inmediata (Sin Google OAuth)

### ✅ FASE 1: Base de Datos

- [x] Actualizar `prisma/schema.prisma`
- [ ] Crear migración
- [ ] Ejecutar migración
- [ ] Generar Prisma Client

### ✅ FASE 2: Registro Rápido con Email/Teléfono (Sin Google)

- [ ] Crear `QuickRegistrationModal.tsx` (solo formulario manual)
- [ ] Modificar endpoint de registro para aceptar registro simplificado
- [ ] Validación mínima (email + teléfono)
- [ ] Crear usuario con datos mínimos
- [ ] Integrar en QuotationTab

### ✅ FASE 3: Cotizaciones Temporales

- [ ] Crear endpoint `POST /api/quotations/temporary`
- [ ] Modificar endpoint `POST /api/quotations` para aceptar sin userId
- [ ] Crear utilidades `quotation-temporary.ts`
- [ ] Implementar conversión automática al registrarse
- [ ] Configurar validez de 30 días

### ✅ FASE 4: Formulario Completo Antes de Pago

- [ ] Crear `CompleteProfileModal.tsx`
- [ ] Crear endpoint `POST /api/users/complete-profile`
- [ ] Agregar método `completeProfile` en userService
- [ ] Validar datos DIAN según tipo de usuario

### ✅ FASE 5: Validación Antes de Pago

- [ ] Modificar endpoint de pagos para validar perfil completo
- [ ] Implementar bloqueo de pago si profileCompleted = false
- [ ] Integrar CompleteProfileModal en flujo de pago

### ✅ FASE 6: Limpieza Automática

- [ ] Crear función de limpieza de cotizaciones temporales (30 días)
- [ ] Implementar cron job o endpoint manual
- [ ] Probar limpieza

## Fase Futura: Google OAuth (Preparado pero Inactivo)

### 🔄 PREPARACIÓN (Sin Activar)

- [ ] Crear estructura de archivos para Google OAuth:
  - `src/app/api/auth/google/callback/route.ts` (comentado/preparado)
  - `src/lib/auth-google.ts` (comentado/preparado)
  - `src/components/auth/GoogleAuthButton.tsx` (oculto/inactivo)
- [ ] Agregar campos en schema (googleId ya está)
- [ ] Documentar configuración necesaria

### ⏸️ ACTIVACIÓN FUTURA (Cuando se Configure Google Cloud)

- [ ] Configurar Google Cloud Console
- [ ] Agregar variables de entorno
- [ ] Activar componentes de Google OAuth
- [ ] Probar flujo completo

## Flujo Implementado (Sin Google OAuth)

```
1. Usuario entra a landing page (sin autenticación)
   ↓
2. Selecciona membresía/productos/servicios
   ↓
3. Hace clic en "Generar Cotización"
   ↓
4. Sistema genera cotización TEMPORAL (sin userId)
   - Vinculada a email/teléfono temporal
   - Estado: OPEN
   - Válida por 30 días
   ↓
5. Sistema muestra cotización con mensaje:
   "Regístrate para ver el estado de tu cotización y recibir actualizaciones"
   ↓
6. Usuario hace clic en "Registrarse"
   ↓
7. Modal de registro rápido aparece:
   - Email
   - Teléfono
   - Aceptar políticas (obligatorio)
   - Aceptar términos (obligatorio)
   ↓
8. Se crea usuario mínimo en Prisma:
   - email
   - phone
   - role = USST
   - profileCompleted = false
   ↓
9. Cotización temporal se vincula al usuario
   ↓
10. Usuario puede ver estado de su cotización
   ↓
11. Asesor contacta → Negociación
   ↓
12. Usuario hace clic en "Pagar"
   ↓
13. Sistema valida perfil completo → NO
   ↓
14. Modal: "Completar perfil para procesar pago"
   ↓
15. Usuario completa formulario completo (datos DIAN)
   ↓
16. Se actualiza Profile y profileCompleted = true
   ↓
17. Usuario puede proceder con pago
```

## Archivos a Crear (Sin Google OAuth)

### Componentes:

1. ✅ `src/components/auth/QuickRegistrationModal.tsx`
   - Solo formulario manual (email + teléfono)
   - Sin botón Google (se agregará después)
   - Validación mínima
   - Integración con endpoint de registro

2. ✅ `src/components/auth/CompleteProfileModal.tsx`
   - Formulario completo según tipo (Natural/Jurídica)
   - Validación DIAN
   - Solo se muestra antes de pago

### Endpoints API:

3. ✅ `src/app/api/quotations/temporary/route.ts`
   - Crear cotizaciones temporales
   - No requiere autenticación
   - Valida email/teléfono

4. ✅ `src/app/api/users/complete-profile/route.ts`
   - Completar perfil con datos DIAN
   - Requiere autenticación
   - Valida datos según tipo

### Utilidades:

5. ✅ `src/lib/quotation-temporary.ts`
   - Utilidades para cotizaciones temporales
   - Conversión a cotizaciones reales
   - Limpieza automática (30 días)
   - Constante de validez configurable

### Archivos Preparados (Inactivos) para Google OAuth:

6. 🔄 `src/app/api/auth/google/callback/route.ts`
   - Estructura creada pero comentada
   - Se activará cuando se configure Google Cloud

7. 🔄 `src/lib/auth-google.ts`
   - Utilidades preparadas pero comentadas
   - Se activará cuando se configure Google Cloud

8. 🔄 `src/components/auth/GoogleAuthButton.tsx`
   - Componente creado pero oculto/inactivo
   - Se mostrará cuando se configure Google Cloud

## Archivos a Modificar

1. ✅ `prisma/schema.prisma`
   - Agregar `googleId` (ya preparado para futuro)
   - Agregar `profileCompleted`
   - Hacer `userId` opcional en Quotation
   - Agregar `temporaryEmail` y `temporaryPhone`

2. ✅ `src/app/api/auth/register/route.ts`
   - Modificar para registro simplificado
   - Solo email + teléfono como mínimo
   - Crear Profile básico
   - Vincular cotizaciones temporales

3. ✅ `src/app/api/quotations/route.ts`
   - Modificar POST para aceptar sin userId
   - Validar temporaryEmail/temporaryPhone si no hay userId

4. ✅ `src/app/api/payments/route.ts`
   - Validar perfil completo antes de pago
   - Bloquear si profileCompleted = false

5. ✅ `src/services/userService.ts`
   - Agregar método `completeProfile`
   - Validar datos según tipo

6. ✅ `src/services/quotationService.ts`
   - Agregar método `linkTemporaryQuotations`
   - Buscar y vincular cotizaciones temporales

7. ✅ `src/components/marketing/tabs/QuotationTab.tsx`
   - Permitir cotizaciones sin usuario
   - Integrar QuickRegistrationModal
   - Mostrar botón "Registrarse" si no autenticado

## Orden de Implementación

### Prioridad 1: Base de Datos

1. Actualizar schema.prisma
2. Crear migración
3. Ejecutar migración
4. Generar Prisma Client

### Prioridad 2: Registro Rápido

1. Crear QuickRegistrationModal (solo email/teléfono)
2. Modificar endpoint de registro
3. Integrar en QuotationTab
4. Probar flujo de registro rápido

### Prioridad 3: Cotizaciones Temporales

1. Crear utilidades quotation-temporary.ts
2. Crear endpoint cotizaciones temporales
3. Modificar endpoint cotizaciones existente
4. Implementar conversión automática
5. Probar flujo completo

### Prioridad 4: Completar Perfil

1. Crear CompleteProfileModal
2. Crear endpoint completar perfil
3. Agregar método en userService
4. Validar datos DIAN

### Prioridad 5: Validación Antes de Pago

1. Modificar endpoint de pagos
2. Implementar bloqueo de pago
3. Integrar CompleteProfileModal
4. Probar flujo de pago

### Prioridad 6: Limpieza Automática

1. Crear función de limpieza
2. Implementar cron job o endpoint manual
3. Probar limpieza

## Ventajas de Esta Estrategia

1. ✅ **Implementación inmediata**: No esperar configuración de Google Cloud
2. ✅ **Flujo funcional completo**: Todo funciona sin Google OAuth
3. ✅ **Fácil activación futura**: Google OAuth se puede agregar sin romper nada
4. ✅ **Testing más simple**: Probar flujo principal primero
5. ✅ **Menos dependencias**: No requiere configuración externa inicialmente

## Cuando Activar Google OAuth

Una vez que:

- ✅ El flujo principal esté funcionando
- ✅ Se haya configurado Google Cloud Console
- ✅ Se tengan las credenciales OAuth
- ✅ Se hayan agregado las variables de entorno

Entonces:

1. Descomentar código de Google OAuth
2. Agregar botón Google en QuickRegistrationModal
3. Activar endpoints de Google
4. Probar flujo completo con Google

## Resumen

**Implementar ahora:**

- ✅ Registro rápido con email + teléfono
- ✅ Cotizaciones temporales
- ✅ Completar perfil antes de pago
- ✅ Validación antes de pago
- ✅ Limpieza automática

**Dejar preparado pero inactivo:**

- 🔄 Google OAuth (estructura lista, se activa después)

¿Procedemos con esta implementación?
