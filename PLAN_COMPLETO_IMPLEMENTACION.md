# Plan Completo de Implementación - Mejoras Incrementales al Sistema de Autenticación

## Contexto y Decisión

Después de analizar el sistema de autenticación actual (JWT con cookies HttpOnly), se decidió **NO usar Clerk** y en su lugar implementar **mejoras incrementales** al sistema existente. Esta decisión se basa en:

- ✅ Menor complejidad técnica
- ✅ Menor costo (sin dependencias externas costosas)
- ✅ Control total sobre el flujo
- ✅ Compatibilidad con usuarios existentes
- ✅ Implementación gradual y segura

## Problema a Resolver

**Problema actual:**

- Usuario debe completar formulario completo (12-14 campos) antes de generar cotización
- Esto causa fricción y puede hacer que usuarios abandonen el proceso
- Todos los datos se solicitan al inicio, aunque algunos solo son necesarios para facturación

**Solución propuesta:**

- Permitir cotizaciones sin registro completo
- Registro rápido inicial (email + teléfono o Google)
- Solicitar datos completos DIAN solo antes del pago (cuando son realmente necesarios)

## Flujo Propuesto Completo

```
┌─────────────────────────────────────────────────────────────┐
│ FASE 1: Generación de Cotización (Sin Registro)            │
└─────────────────────────────────────────────────────────────┘
1. Usuario entra a landing page (sin autenticación)
   ↓
2. Selecciona membresía/productos/servicios
   ↓
3. Hace clic en "Generar Cotización"
   ↓
4. Sistema genera cotización TEMPORAL (sin userId)
   - Vinculada a email/teléfono temporal
   - Estado: OPEN
   - Válida por 30 días (configurable)
   ↓
5. Sistema muestra cotización con mensaje:
   "Regístrate para ver el estado de tu cotización y recibir actualizaciones"
   ↓
┌─────────────────────────────────────────────────────────────┐
│ FASE 2: Registro Rápido (Dos Opciones)                      │
└─────────────────────────────────────────────────────────────┘
6. Usuario hace clic en "Registrarse"
   ↓
7. Modal de registro rápido aparece con DOS opciones:

   OPCIÓN A: Registro Manual
   - Email
   - Teléfono
   - Aceptar políticas (obligatorio)
   - Aceptar términos (obligatorio)

   OPCIÓN B: Continuar con Google
   - Botón "Continuar con Google"
   - Redirección a Google OAuth
   - Autorización
   - Obtener email y nombre de Google
   ↓
8. Se crea usuario mínimo en Prisma:
   - email (desde formulario o Google)
   - name (desde Google si aplica, o null)
   - phone (desde formulario, o vacío si Google)
   - role = USST
   - profileCompleted = false
   - googleId (si viene de Google)
   - password = null (si viene de Google)
   ↓
9. Cotización temporal se vincula al usuario:
   - Buscar cotizaciones temporales con mismo email/teléfono
   - Actualizar userId en cotizaciones encontradas
   - Limpiar temporaryEmail y temporaryPhone
   ↓
┌─────────────────────────────────────────────────────────────┐
│ FASE 3: Visualización y Negociación                         │
└─────────────────────────────────────────────────────────────┘
10. Usuario regresa a landing page autenticado
   ↓
11. Puede ver estado de su cotización
   - Ver detalles completos
   - Ver estado (OPEN, ASSIGNED, etc.)
   - Ver historial
   ↓
12. Asesor contacta al usuario
   - Negociación
   - Ajustes si es necesario
   ↓
┌─────────────────────────────────────────────────────────────┐
│ FASE 4: Pago y Completar Perfil (Datos DIAN)               │
└─────────────────────────────────────────────────────────────┘
13. Usuario hace clic en "Pagar" en la cotización
   ↓
14. Sistema valida perfil completo:
   - ¿Usuario tiene Profile? → Verificar
   - ¿Profile está completo según tipo? → Verificar
   - ¿profileCompleted = true? → Verificar
   ↓
15a. Si perfil NO está completo:
     - Bloquear acceso a opciones de pago
     - Mostrar modal: "Para procesar tu pago necesitamos datos fiscales completos"
     - Mostrar formulario completo según tipo de usuario
   ↓
15b. Si perfil está completo:
     - Permitir acceso a opciones de pago
     - Continuar con flujo normal de pago
   ↓
16. Usuario completa formulario completo:

   PERSONA NATURAL:
   - fullName (obligatorio)
   - documentType (obligatorio)
   - documentNumber (obligatorio)
   - taxRegime (obligatorio)
   - rutNumber (opcional)
   - address (obligatorio)
   - city (obligatorio)
   - department (obligatorio)

   PERSONA JURÍDICA:
   - companyName (obligatorio)
   - nit (obligatorio)
   - companyTaxRegime (obligatorio)
   - legalRepresentativeName (obligatorio)
   - legalRepresentativeDocument (obligatorio)
   - address (obligatorio)
   - city (obligatorio)
   - department (obligatorio)
   ↓
17. Se actualiza Profile con todos los datos DIAN
   ↓
18. Se marca profileCompleted = true
   ↓
19. Usuario puede proceder con pago
   ↓
20. Sistema genera factura electrónica válida con datos DIAN completos
```

## Requisitos de Facturación DIAN (Colombia)

### Persona Natural - Datos Mínimos Obligatorios:

- ✅ Nombre completo
- ✅ NIT o cédula de ciudadanía
- ✅ Dirección de residencia
- ✅ Correo electrónico
- ✅ Teléfono

### Persona Jurídica - Datos Mínimos Obligatorios:

- ✅ Razón social
- ✅ NIT de la empresa
- ✅ Dirección fiscal
- ✅ Nombre y NIT del representante legal
- ✅ Correo electrónico de contacto
- ✅ Teléfono

## Cambios en Base de Datos (Prisma Schema)

### Modelo User - Nuevos Campos:

```prisma
model User {
  // ... campos existentes

  // Autenticación Google OAuth
  googleId              String?             @unique

  // Perfil completo para facturación DIAN
  profileCompleted      Boolean             @default(false)

  // ... resto de campos
}
```

### Modelo Quotation - Nuevos Campos:

```prisma
model Quotation {
  // ... campos existentes

  // userId ahora es opcional (para cotizaciones temporales)
  userId             String?

  // Campos para cotizaciones temporales (sin usuario)
  temporaryEmail     String?
  temporaryPhone     String?

  // Relación user ahora es opcional
  user               User?                    @relation(...)

  // ... resto de campos
}
```

## Arquitectura Técnica

### 1. Cotizaciones Temporales

- **Concepto**: Cotizaciones creadas sin usuario autenticado
- **Identificación**: Vinculadas por email/teléfono temporal
- **Vida útil**: 30 días sin registro (configurable)
- **Conversión**: Automática al registrarse usuario con mismo email/teléfono
- **Limpieza**: Automática después de 30 días sin registro

### 2. Registro Simplificado (Dos Pasos)

- **Paso 1 (Rápido)**: Email + teléfono (o Google OAuth)
  - Crear usuario mínimo
  - Permitir ver cotizaciones
  - No requiere datos fiscales
- **Paso 2 (Antes de Pago)**: Formulario completo con datos DIAN
  - Solo cuando usuario intenta pagar
  - Validación según tipo de usuario
  - Bloqueo de pago hasta completar

### 3. Autenticación con Google OAuth

- **Integración**: Usando NextAuth.js (ya instalado)
- **Flujo**: OAuth 2.0 estándar
- **Sincronización**: Crear usuario en Prisma después de autenticar con Google
- **JWT**: Generar token JWT igual que login normal (compatibilidad total)
- **Ventaja**: Registro con un solo clic

### 4. Validación Antes de Pago

- **Verificación**: Profile completo según tipo de usuario
- **Bloqueo**: No permitir pago si faltan datos DIAN
- **UX**: Modal amigable explicando por qué se necesitan los datos
- **Validación**: Campos obligatorios según requisitos DIAN

## Archivos a Crear

### Nuevos Componentes:

1. **`src/components/auth/QuickRegistrationModal.tsx`**
   - Modal de registro rápido
   - Dos opciones: formulario manual o Google
   - Validación mínima
   - Integración con endpoints

2. **`src/components/auth/GoogleAuthButton.tsx`**
   - Botón "Continuar con Google"
   - Manejo de redirección OAuth
   - Estados de carga y error

3. **`src/components/auth/CompleteProfileModal.tsx`**
   - Modal con formulario completo
   - Campos según tipo (Natural/Jurídica)
   - Validación DIAN
   - Solo se muestra antes de pago

### Nuevos Endpoints API:

4. **`src/app/api/auth/google/callback/route.ts`**
   - Maneja callback de Google OAuth
   - Crea/actualiza usuario en Prisma
   - Genera JWT token
   - Vincula cotizaciones temporales

5. **`src/app/api/quotations/temporary/route.ts`**
   - Endpoint para crear cotizaciones temporales
   - No requiere autenticación
   - Valida email/teléfono

6. **`src/app/api/users/complete-profile/route.ts`**
   - Endpoint para completar perfil
   - Requiere autenticación
   - Valida datos DIAN
   - Actualiza Profile y marca profileCompleted

### Nuevas Utilidades:

7. **`src/lib/auth-google.ts`**
   - Utilidades para Google OAuth
   - Construcción de URLs
   - Validación de tokens
   - Transformación de datos

8. **`src/lib/quotation-temporary.ts`**
   - Utilidades para cotizaciones temporales
   - Conversión a cotizaciones reales
   - Limpieza automática (30 días por defecto, configurable)
   - Búsqueda por email/teléfono
   - Constante `TEMPORARY_QUOTATION_VALIDITY_DAYS = 30` (configurable)

## Archivos a Modificar

### Schema y Migraciones:

1. **`prisma/schema.prisma`**
   - Agregar `googleId` a User
   - Agregar `profileCompleted` a User
   - Hacer `userId` opcional en Quotation
   - Agregar `temporaryEmail` y `temporaryPhone` a Quotation
   - Hacer relación `user` opcional en Quotation

### Endpoints Existentes:

2. **`src/app/api/auth/register/route.ts`**
   - Modificar para aceptar registro simplificado
   - Solo email + teléfono como mínimo
   - Crear Profile básico
   - Vincular cotizaciones temporales después de crear usuario

3. **`src/app/api/quotations/route.ts`**
   - Modificar POST para aceptar cotizaciones sin userId
   - Validar temporaryEmail/temporaryPhone si no hay userId
   - Permitir crear cotizaciones temporales

4. **`src/app/api/payments/route.ts`**
   - Agregar validación de perfil completo antes de procesar pago
   - Retornar error si profileCompleted = false
   - Sugerir completar perfil primero

### Servicios:

5. **`src/services/userService.ts`**
   - Agregar método `completeProfile(userId, profileData)`
   - Validar datos según tipo de usuario
   - Actualizar Profile existente
   - Marcar profileCompleted = true

6. **`src/services/quotationService.ts`**
   - Agregar método `linkTemporaryQuotations(userId, email, phone)`
   - Buscar cotizaciones temporales
   - Vincular al usuario
   - Limpiar campos temporales

### Componentes:

7. **`src/components/marketing/tabs/QuotationTab.tsx`**
   - Modificar para permitir cotizaciones sin usuario
   - Mostrar botón "Registrarse" si no está autenticado
   - Integrar QuickRegistrationModal
   - Integrar GoogleAuthButton

### Configuración:

8. **`.env.local`**
   - Agregar variables Google OAuth
   - Agregar NEXTAUTH_SECRET

9. **`env.example`**
   - Documentar nuevas variables

## Configuración de Validez de Cotizaciones Temporales

### Constante de Validez

Las cotizaciones temporales tendrán una validez de **30 días** por defecto, pero será configurable mediante una constante:

```typescript
// En src/lib/quotation-temporary.ts
export const TEMPORARY_QUOTATION_VALIDITY_DAYS = 30; // Configurable

// Cálculo de fecha de expiración
export function getTemporaryQuotationExpiryDate(): Date {
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + TEMPORARY_QUOTATION_VALIDITY_DAYS);
  return expiryDate;
}
```

### Consideraciones

- **30 días** es un tiempo razonable para que el usuario se registre
- Puede ajustarse según necesidades del negocio
- La limpieza automática respetará este período
- Las cotizaciones expiradas se eliminarán automáticamente

## Configuración de Google OAuth

### Paso 1: Google Cloud Console

1. Crear proyecto en https://console.cloud.google.com
2. Habilitar Google+ API
3. Configurar pantalla de consentimiento OAuth (External)
4. Crear credenciales OAuth 2.0 (Web application)
5. Configurar redirect URIs:
   - Desarrollo: `http://localhost:3000/api/auth/google/callback`
   - Producción: `https://tu-dominio.vercel.app/api/auth/google/callback`

### Paso 2: Variables de Entorno

```env
# Google OAuth
GOOGLE_CLIENT_ID=tu-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=tu-client-secret
NEXT_PUBLIC_GOOGLE_CLIENT_ID=tu-client-id.apps.googleusercontent.com

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=tu-secret-generado-con-openssl
```

### Paso 3: Generar NEXTAUTH_SECRET

```bash
openssl rand -base64 32
```

## Validaciones Implementadas

### Registro Rápido (Paso 1):

- ✅ Email válido y único
- ✅ Teléfono válido (formato colombiano)
- ✅ Consentimientos legales obligatorios
- ✅ Crear usuario con datos mínimos
- ✅ Generar customId automáticamente

### Cotización Temporal:

- ✅ Permitir sin userId
- ✅ Requerir temporaryEmail o temporaryPhone
- ✅ Expirar después de 30 días sin registro (configurable)
- ✅ Convertir a cotización real al registrarse

### Antes de Pago:

- ✅ Verificar que Profile existe
- ✅ Verificar que Profile está completo según tipo
- ✅ Validar datos DIAN requeridos
- ✅ Bloquear pago si faltan datos
- ✅ Mostrar formulario completo si es necesario

## Consideraciones Importantes

### Usuarios Existentes:

- ✅ No se ven afectados
- ✅ Ya tienen Profile completo
- ✅ Continúan usando sistema actual
- ✅ No requieren migración

### Nuevos Usuarios:

- ✅ Registro rápido inicial (email/teléfono o Google)
- ✅ Pueden generar cotizaciones inmediatamente
- ✅ Deben completar perfil antes de pagar
- ✅ Una vez completado, funcionan igual que usuarios existentes

### Cotizaciones Temporales:

- ✅ Estrategia de limpieza: eliminar después de 30 días sin registro (configurable)
- ✅ Conversión automática al registrarse
- ✅ Mantener historial de cotizaciones
- ✅ Búsqueda por email o teléfono
- ✅ Validez extendida para dar más tiempo al usuario para registrarse

### Facturación:

- ✅ Factura solo se genera si perfil está completo
- ✅ Validar datos DIAN antes de generar factura electrónica
- ✅ Almacenar datos fiscales en Profile model
- ✅ Cumplir requisitos legales colombianos

## Orden de Implementación

### Fase 1: Base de Datos (Prioridad Alta)

1. Actualizar `prisma/schema.prisma`
2. Crear migración
3. Ejecutar migración
4. Generar Prisma Client

### Fase 2: Google OAuth (Prioridad Alta)

1. Configurar Google Cloud Console
2. Crear variables de entorno
3. Crear endpoint callback
4. Crear utilidades Google OAuth
5. Crear componente GoogleAuthButton

### Fase 3: Registro Rápido (Prioridad Alta)

1. Crear QuickRegistrationModal
2. Modificar endpoint de registro
3. Integrar en QuotationTab
4. Probar flujo completo

### Fase 4: Cotizaciones Temporales (Prioridad Alta)

1. Crear endpoint cotizaciones temporales
2. Modificar endpoint cotizaciones existente
3. Crear utilidades cotizaciones temporales
4. Implementar conversión automática

### Fase 5: Formulario Completo (Prioridad Media)

1. Crear CompleteProfileModal
2. Crear endpoint completar perfil
3. Agregar método en userService
4. Validar datos DIAN

### Fase 6: Validación Antes de Pago (Prioridad Media)

1. Modificar endpoint de pagos
2. Agregar validación de perfil completo
3. Implementar bloqueo de pago
4. Integrar CompleteProfileModal

### Fase 7: Limpieza Automática (Prioridad Baja)

1. Crear función de limpieza (30 días por defecto)
2. Implementar cron job o endpoint manual
3. Configurar constante de validez (TEMPORARY_QUOTATION_VALIDITY_DAYS)
4. Probar limpieza

### Fase 8: Testing y Documentación (Prioridad Media)

1. Probar todos los flujos
2. Validar casos especiales
3. Documentar cambios
4. Actualizar guías de usuario

## Ventajas del Enfoque

1. ✅ **Experiencia mejorada**: Registro rápido inicial (email/teléfono o Google)
2. ✅ **Cumplimiento legal**: Datos DIAN recopilados antes de facturar
3. ✅ **Compatibilidad**: Usuarios existentes no se ven afectados
4. ✅ **Flexibilidad**: Control total sobre el flujo
5. ✅ **Sin dependencias costosas**: Google OAuth es gratuito
6. ✅ **Implementación gradual**: Se puede hacer paso a paso
7. ✅ **Múltiples opciones**: Usuario puede elegir método de registro preferido
8. ✅ **Reducción de fricción**: Usuario ve cotización antes de registrarse completamente

## Próximos Pasos

1. ✅ Revisar y aprobar este plan
2. ⏳ Configurar Google Cloud Console
3. ⏳ Generar NEXTAUTH_SECRET
4. ⏳ Comenzar implementación fase por fase
5. ⏳ Testing continuo durante desarrollo
6. ⏳ Documentación de cambios
