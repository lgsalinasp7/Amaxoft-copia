# Plan de Implementación - Mejoras Incrementales al Sistema de Autenticación

## Objetivo General

Mejorar el sistema de autenticación JWT existente para:

- Reducir fricción en el registro inicial
- Permitir cotizaciones sin registro completo
- Recopilar datos DIAN solo cuando son necesarios (antes del pago)
- Agregar autenticación con Google OAuth como opción rápida
- Mantener compatibilidad con usuarios existentes

## Flujo Propuesto

```
1. Usuario entra a landing page (sin autenticación)
   ↓
2. Selecciona membresía/productos/servicios
   ↓
3. Genera cotización SIN crear usuario (cotización "temporal" vinculada a email/teléfono)
   ↓
4. Sistema muestra cotización con botón "Registrarse para continuar"
   ↓
5. Usuario hace clic en "Registrarse" → Opciones:
   - Registro rápido (email + teléfono)
   - Continuar con Google
   ↓
6. Se crea usuario mínimo en Prisma (email, teléfono, role=USST)
   ↓
7. Cotización temporal se vincula al usuario creado
   ↓
8. Usuario regresa a landing y puede ver estado de su cotización
   ↓
9. Asesor contacta al usuario → Negociación
   ↓
10. Usuario hace clic en "Pagar" en la cotización
   ↓
11. Sistema valida: ¿Perfil completo? → NO
   ↓
12. Modal: "Para procesar tu pago necesitamos datos fiscales completos"
   ↓
13. Formulario completo (datos DIAN según tipo: Natural/Jurídica)
   ↓
14. Se actualiza Profile con todos los datos DIAN
   ↓
15. Procesa pago → Genera factura electrónica válida
```

## Fase 1: Actualización del Schema de Prisma

### 1.1 Cambios en Modelo User

- Agregar campo `googleId` (String?, unique) - Para autenticación Google OAuth
- Agregar campo `profileCompleted` (Boolean, default: false) - Indica si perfil está completo para facturación

### 1.2 Cambios en Modelo Quotation

- Cambiar `userId` de requerido a opcional (String?)
- Agregar campo `temporaryEmail` (String?) - Para cotizaciones temporales
- Agregar campo `temporaryPhone` (String?) - Para cotizaciones temporales
- Cambiar relación `user` de requerida a opcional (User?)

### 1.3 Migración

```bash
npx prisma migrate dev --name add_google_auth_and_temporary_quotations
npx prisma generate
```

## Fase 2: Autenticación con Google OAuth

### 2.1 Configuración en Google Cloud Console

1. Crear proyecto en Google Cloud Console
2. Habilitar Google+ API
3. Configurar pantalla de consentimiento OAuth (External)
4. Crear credenciales OAuth 2.0 (Web application)
5. Configurar redirect URIs:
   - Desarrollo: `http://localhost:3000/api/auth/google/callback`
   - Producción: `https://tu-dominio.vercel.app/api/auth/google/callback`

### 2.2 Variables de Entorno

Agregar a `.env.local`:

```env
GOOGLE_CLIENT_ID=tu-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=tu-client-secret
NEXT_PUBLIC_GOOGLE_CLIENT_ID=tu-client-id.apps.googleusercontent.com
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=tu-secret-generado-con-openssl
```

### 2.3 Archivos a Crear

#### `src/app/api/auth/google/callback/route.ts`

- Maneja callback de Google OAuth
- Intercambia código por access_token
- Obtiene datos del usuario desde Google API
- Crea o actualiza usuario en Prisma
- Genera JWT token usando sistema actual
- Establece cookie HttpOnly
- Redirige a landing page

#### `src/lib/auth-google.ts`

- Utilidades para construcción de URL de autorización Google
- Validación de tokens de Google
- Transformación de datos de Google a formato Prisma

#### `src/components/auth/GoogleAuthButton.tsx`

- Componente de botón "Continuar con Google"
- Maneja redirección a Google OAuth
- Estados de carga y error

## Fase 3: Registro Rápido Simplificado

### 3.1 Archivos a Crear

#### `src/components/auth/QuickRegistrationModal.tsx`

- Modal de registro rápido con dos opciones:
  - Formulario simplificado (email + teléfono)
  - Botón "Continuar con Google"
- Validación mínima (email válido, teléfono válido)
- Crear usuario con datos mínimos
- Generar customId automáticamente

### 3.2 Modificar Endpoint de Registro

#### `src/app/api/auth/register/route.ts`

- Modificar para aceptar registro simplificado
- Campos mínimos requeridos:
  - email
  - teléfono
  - acceptDataPolicy (obligatorio)
  - acceptTerms (obligatorio)
- Crear usuario con:
  - role = USST
  - profileCompleted = false
  - password = null (si viene de Google)
- Crear Profile básico con datos mínimos

## Fase 4: Cotizaciones Temporales

### 4.1 Archivos a Crear

#### `src/app/api/quotations/temporary/route.ts`

- Endpoint POST para crear cotizaciones temporales
- No requiere userId
- Requiere temporaryEmail y temporaryPhone
- Validar que email/teléfono no estén vacíos
- Crear cotización con estado OPEN

#### `src/lib/quotation-temporary.ts`

- Utilidades para manejo de cotizaciones temporales
- Función para convertir cotización temporal a real
- Función para limpiar cotizaciones temporales antiguas (7 días)

### 4.2 Modificar Endpoint Existente

#### `src/app/api/quotations/route.ts`

- Modificar POST para aceptar cotizaciones sin userId
- Si no hay userId, validar temporaryEmail y temporaryPhone
- Permitir crear cotización temporal

### 4.3 Modificar Componente de Cotización

#### `src/components/marketing/tabs/QuotationTab.tsx`

- Modificar para permitir generar cotización sin usuario
- Si usuario no autenticado:
  - Generar cotización temporal
  - Mostrar botón "Registrarse para continuar"
- Si usuario autenticado:
  - Generar cotización normal vinculada al usuario

## Fase 5: Conversión de Cotizaciones Temporales

### 5.1 Lógica de Conversión

- Al registrarse usuario nuevo:
  - Buscar cotizaciones temporales con mismo email o teléfono
  - Vincular cotizaciones al nuevo usuario
  - Actualizar userId en cotizaciones encontradas
  - Limpiar temporaryEmail y temporaryPhone

### 5.2 Implementación

- En `src/app/api/auth/register/route.ts`:
  - Después de crear usuario, buscar cotizaciones temporales
  - Vincular cotizaciones al usuario
- En `src/app/api/auth/google/callback/route.ts`:
  - Misma lógica después de crear usuario con Google

## Fase 6: Formulario Completo Antes de Pago

### 6.1 Archivos a Crear

#### `src/components/auth/CompleteProfileModal.tsx`

- Modal con formulario completo según tipo de usuario
- Campos para Persona Natural:
  - fullName
  - documentType
  - documentNumber
  - taxRegime
  - rutNumber
  - address
  - city
  - department
- Campos para Persona Jurídica:
  - companyName
  - nit
  - companyTaxRegime
  - legalRepresentativeName
  - legalRepresentativeDocument
  - address
  - city
  - department
- Validación según requisitos DIAN

#### `src/app/api/users/complete-profile/route.ts`

- Endpoint POST para completar perfil
- Validar que usuario existe y está autenticado
- Validar datos según tipo de usuario (Natural/Jurídica)
- Actualizar Profile con todos los datos DIAN
- Actualizar User.profileCompleted = true
- Retornar usuario actualizado

### 6.2 Modificar Servicio de Usuario

#### `src/services/userService.ts`

- Agregar método `completeProfile(userId, profileData)`
- Validar datos según tipo de usuario
- Actualizar Profile existente o crear nuevo
- Marcar profileCompleted = true

## Fase 7: Validación Antes de Pago

### 7.1 Modificar Endpoint de Pagos

#### `src/app/api/payments/route.ts`

- Antes de procesar pago, validar:
  - Usuario existe y está autenticado
  - Usuario tiene Profile
  - Profile está completo según tipo de usuario
  - profileCompleted = true
- Si no cumple, retornar error con mensaje
- Sugerir completar perfil primero

### 7.2 Componente de Bloqueo de Pago

#### Modificar componente de pago

- Antes de mostrar opciones de pago, verificar profileCompleted
- Si false, mostrar modal "Completar perfil"
- Bloquear acceso a opciones de pago hasta completar perfil

## Fase 8: Limpieza de Cotizaciones Temporales

### 8.1 Implementar Limpieza Automática

- Crear función para limpiar cotizaciones temporales antiguas
- Ejecutar diariamente o semanalmente
- Eliminar cotizaciones temporales con más de 7 días sin registro
- Mantener registro en logs

### 8.2 Opciones de Implementación

- Cron job en Vercel (usando Vercel Cron)
- Endpoint manual para ejecutar limpieza
- Script de mantenimiento

## Fase 9: Actualización de Variables de Entorno

### 9.1 Archivo `.env.local`

```env
# Google OAuth
GOOGLE_CLIENT_ID=tu-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=tu-client-secret
NEXT_PUBLIC_GOOGLE_CLIENT_ID=tu-client-id.apps.googleusercontent.com

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=tu-secret-generado-con-openssl
```

### 9.2 Archivo `env.example`

- Documentar nuevas variables de entorno
- Agregar comentarios explicativos

## Fase 10: Testing y Validación

### 10.1 Casos de Prueba

#### Registro Rápido con Email/Teléfono

1. Usuario genera cotización sin estar autenticado
2. Hace clic en "Registrarse"
3. Completa formulario rápido (email + teléfono)
4. Verificar que usuario se crea correctamente
5. Verificar que cotización se vincula al usuario

#### Registro con Google

1. Usuario genera cotización sin estar autenticado
2. Hace clic en "Continuar con Google"
3. Autoriza aplicación en Google
4. Verificar que usuario se crea con datos de Google
5. Verificar que cotización se vincula al usuario

#### Completar Perfil Antes de Pago

1. Usuario autenticado con perfil incompleto
2. Intenta hacer pago
3. Verificar que se muestra modal de completar perfil
4. Completa formulario completo
5. Verificar que puede proceder con pago

#### Validación de Datos DIAN

1. Persona Natural: Verificar campos requeridos
2. Persona Jurídica: Verificar campos requeridos
3. Validar que factura se genera correctamente con datos completos

### 10.2 Verificación en Base de Datos

```sql
-- Verificar usuarios con Google
SELECT id, email, name, googleId, profileCompleted
FROM users
WHERE googleId IS NOT NULL;

-- Verificar cotizaciones temporales
SELECT id, temporaryEmail, temporaryPhone, userId
FROM quotations
WHERE temporaryEmail IS NOT NULL;

-- Verificar perfiles completos
SELECT u.id, u.email, u.profileCompleted, p.fullName, p.companyName
FROM users u
LEFT JOIN profiles p ON p.userId = u.id
WHERE u.profileCompleted = true;
```

## Resumen de Archivos

### Nuevos Archivos

1. `src/app/api/auth/google/callback/route.ts` - Callback Google OAuth
2. `src/lib/auth-google.ts` - Utilidades Google OAuth
3. `src/components/auth/GoogleAuthButton.tsx` - Botón Google
4. `src/components/auth/QuickRegistrationModal.tsx` - Modal registro rápido
5. `src/components/auth/CompleteProfileModal.tsx` - Modal completar perfil
6. `src/app/api/quotations/temporary/route.ts` - Endpoint cotizaciones temporales
7. `src/app/api/users/complete-profile/route.ts` - Endpoint completar perfil
8. `src/lib/quotation-temporary.ts` - Utilidades cotizaciones temporales

### Archivos a Modificar

1. `prisma/schema.prisma` - Agregar campos nuevos
2. `src/app/api/auth/register/route.ts` - Registro simplificado
3. `src/app/api/quotations/route.ts` - Aceptar cotizaciones sin userId
4. `src/components/marketing/tabs/QuotationTab.tsx` - Integrar registro rápido
5. `src/app/api/payments/route.ts` - Validar perfil completo
6. `src/services/userService.ts` - Método completar perfil
7. `src/services/quotationService.ts` - Métodos cotizaciones temporales
8. `.env.local` - Variables Google OAuth
9. `env.example` - Documentar variables nuevas

## Orden de Implementación Recomendado

1. **Fase 1**: Actualizar schema de Prisma y migración
2. **Fase 2**: Configurar Google OAuth y crear endpoints
3. **Fase 3**: Crear componentes de registro rápido
4. **Fase 4**: Implementar cotizaciones temporales
5. **Fase 5**: Implementar conversión de cotizaciones
6. **Fase 6**: Crear formulario completo antes de pago
7. **Fase 7**: Validar perfil antes de pago
8. **Fase 8**: Implementar limpieza de cotizaciones temporales
9. **Fase 9**: Actualizar variables de entorno
10. **Fase 10**: Testing y validación

## Consideraciones Importantes

### Compatibilidad con Usuarios Existentes

- Usuarios existentes no se ven afectados
- Ya tienen Profile completo
- Continúan usando sistema actual
- No requieren migración

### Seguridad

- Validar todos los inputs con Zod
- Verificar autenticación en todos los endpoints
- Validar datos DIAN antes de generar factura
- Proteger endpoints de Google OAuth

### Performance

- Indexar campos nuevos en Prisma
- Optimizar búsqueda de cotizaciones temporales
- Limitar frecuencia de limpieza automática

### UX

- Mensajes claros y amigables
- Progreso visual durante registro
- Manejo de errores robusto
- Feedback inmediato al usuario

## Próximos Pasos

1. Revisar y aprobar este plan
2. Configurar Google Cloud Console
3. Generar NEXTAUTH_SECRET
4. Comenzar implementación fase por fase
5. Testing continuo durante desarrollo
6. Documentación de cambios
