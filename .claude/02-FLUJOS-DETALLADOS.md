# Flujos Detallados del Sistema Amaxoft

> **Última Actualización:** 25 de Octubre de 2025 - Post-migración de seguridad
>
> **✅ Estado:** Base de datos migrada a `amaxoft-admin-secure`, credenciales rotadas

## 📋 ÍNDICE
1. [Flujo de Autenticación](#1-flujo-de-autenticación)
2. [Flujo de Registro](#2-flujo-de-registro)
3. [Flujo de Membresías y Cotizaciones](#3-flujo-de-membresías-y-cotizaciones)
4. [Flujo de Autorización con PIN](#4-flujo-de-autorización-con-pin)
5. [Flujo de Pagos](#5-flujo-de-pagos)
6. [Flujo de Acceso al Dashboard](#6-flujo-de-acceso-al-dashboard)
7. [Flujo de Asesores](#7-flujo-de-asesores)
8. [Flujos de Error y Manejo](#8-flujos-de-error-y-manejo)

---

## 1. FLUJO DE AUTENTICACIÓN

### 1.1 Login (Usuario Existente)

```mermaid
sequenceDiagram
    participant U as Usuario
    participant L as LoginPage
    participant AS as AuthStore
    participant API as /api/auth/login
    participant DB as Database
    participant MW as Middleware

    U->>L: Ingresa email + password
    L->>L: Validación local (Zod)
    L->>AS: auth.login(credentials)
    AS->>API: POST /api/auth/login

    API->>API: Rate limit check
    API->>DB: findUnique({ email })
    DB-->>API: Usuario encontrado

    API->>API: bcrypt.compare(password, hash)

    alt Password correcto
        API->>API: jwt.sign(payload)
        API->>DB: auditLog.create('LOGIN')
        API-->>AS: { user, accessToken }
        AS->>AS: localStorage.setItem('accessToken')
        AS->>AS: localStorage.setItem('user')
        AS->>AS: document.cookie = 'accessToken'
        AS-->>L: { success: true }
        L->>U: Redirigir según hasCompletedPurchase

        alt hasCompletedPurchase = true
            L->>U: Redirigir a /dashboard
        else hasCompletedPurchase = false
            L->>U: Redirigir a / (landing)
        end
    else Password incorrecto
        API-->>AS: { error: 'Credenciales inválidas' }
        AS-->>L: { success: false }
        L->>U: Mostrar error
    end
```

### 1.2 Verificación de Token en Cada Request

```mermaid
sequenceDiagram
    participant B as Browser
    participant MW as Middleware
    participant API as API Route

    B->>MW: GET /dashboard
    MW->>MW: pathname.startsWith('/dashboard')?

    alt Es ruta protegida
        MW->>MW: Obtener token (header o cookie)

        alt Token existe
            MW->>MW: Decodificar JWT (atob)
            MW->>MW: Verificar expiración
            MW->>MW: Verificar payload completo

            alt Token válido
                MW->>MW: Verificar hasCompletedPurchase

                alt hasCompletedPurchase = true
                    MW->>MW: Agregar headers (x-user-*)
                    MW->>API: NextResponse.next()
                    API-->>B: Respuesta exitosa
                else hasCompletedPurchase = false
                    MW-->>B: Redirect('/?message=complete-purchase')
                end
            else Token inválido/expirado
                MW-->>B: Redirect('/login')
            end
        else Token no existe
            MW-->>B: Redirect('/login')
        end
    else Ruta pública
        MW->>API: NextResponse.next()
        API-->>B: Respuesta exitosa
    end
```

---

## 2. FLUJO DE REGISTRO

### 2.1 Registro de Usuario Nuevo

```mermaid
sequenceDiagram
    participant U as Usuario
    participant L as Landing
    participant MM as MembershipModal
    participant RM as RegisterModal
    participant API as /api/auth/register
    participant US as UserService
    participant DB as Database
    participant ES as EmailService

    U->>L: Navega a landing page
    U->>L: Click en membresía
    L->>MM: Abrir modal de membresía
    U->>MM: Click "Generar Cotización"

    MM->>MM: Verificar autenticación

    alt No autenticado
        MM->>RM: Abrir modal de registro
        U->>RM: Completar formulario

        Note over U,RM: Campos requeridos:<br/>- Email<br/>- Password<br/>- Tipo de usuario<br/>- Datos de perfil<br/>- Consentimientos legales

        RM->>RM: Validación local (Zod)
        RM->>API: POST /api/auth/register

        API->>API: Rate limit check
        API->>API: Validar schema (Zod)

        alt Validación exitosa
            API->>US: emailExists(email)
            US->>DB: findUnique({ email })

            alt Email disponible
                API->>API: bcrypt.hash(password, 12)
                API->>US: createUser(data)

                US->>US: generateCustomId(USST)
                US->>DB: userIdSequence.update()
                US->>DB: user.create()
                US->>DB: profile.create()
                DB-->>US: Usuario creado

                US-->>API: user
                API->>API: jwt.sign(payload)
                API->>DB: auditLog.create('REGISTER')

                API->>ES: sendAccountConfirmation()
                ES->>ES: Resend API

                API-->>RM: { user, accessToken }
                RM->>RM: Guardar token
                RM-->>MM: Usuario autenticado
                MM->>MM: Continuar con cotización
            else Email ya existe
                API-->>RM: { error: 'Email ya registrado' }
                RM->>U: Mostrar error
            end
        else Validación fallida
            API-->>RM: { error, details }
            RM->>U: Mostrar errores
        end
    else Autenticado
        MM->>MM: Continuar con cotización
    end
```

### 2.2 Datos de Registro Según Tipo de Usuario

#### Persona Natural
```typescript
{
  // Datos básicos
  email: string
  password: string

  // Datos de perfil
  userType: 'NATURAL'
  fullName: string
  documentType: 'CEDULA_CIUDADANIA' | 'CEDULA_EXTRANJERIA' | 'PASAPORTE'
  documentNumber: string
  phone: string
  address: string
  city: string
  department: string

  // Opcional
  taxRegime?: 'SIMPLIFICADO' | 'COMUN'
  rutNumber?: string

  // Consentimientos legales (obligatorios)
  acceptDataPolicy: true
  acceptTerms: true
  acceptMarketing: boolean  // opcional
}
```

#### Persona Jurídica
```typescript
{
  // Datos básicos
  email: string
  password: string

  // Datos de empresa
  userType: 'JURIDICA'
  companyName: string
  nit: string
  companyTaxRegime: 'RESPONSABLE_IVA' | 'NO_RESPONSABLE_IVA' | 'GRAN_CONTRIBUYENTE'
  phone: string
  address: string
  city: string
  department: string

  // Representante legal
  legalRepresentativeName: string
  legalRepresentativeDocument: string

  // Consentimientos legales (obligatorios)
  acceptDataPolicy: true
  acceptTerms: true
  acceptMarketing: boolean  // opcional
}
```

---

## 3. FLUJO DE MEMBRESÍAS Y COTIZACIONES

### 3.1 Generación de Cotización

```mermaid
sequenceDiagram
    participant U as Usuario
    participant LP as Landing Page
    participant QS as QuotationStore
    participant API as /api/quotations
    participant QService as QuotationService
    participant DB as Database
    participant ES as EmailService
    participant AS as AdvisorService

    U->>LP: Autenticado, selecciona membresía
    LP->>LP: Mostrar modal de detalles
    U->>LP: Click "Generar Cotización"

    LP->>QS: createQuotation(data)
    QS->>API: POST /api/quotations

    API->>API: withAuth middleware
    API->>API: Validar datos (Zod)

    API->>DB: Obtener membership
    API->>DB: Obtener contractPlan

    API->>QService: calculateTotals()
    QService->>QService: Aplicar descuentos
    QService-->>API: { subtotal, discounts, finalTotal }

    API->>QService: generateConsecutive()
    QService->>DB: Obtener último consecutivo
    QService-->>API: 'COT-2025-00123'

    API->>DB: quotation.create()
    Note over API,DB: - userId<br/>- membershipId<br/>- contractPlanId<br/>- totales calculados<br/>- consecutiveNumber<br/>- validity: now() + 24h<br/>- status: OPEN

    DB-->>API: Cotización creada

    API->>DB: quotationItem.createMany()
    API->>DB: statusHistory.create('OPEN')

    par Asignación automática de asesor
        API->>AS: assignAdvisor(quotationId)
        AS->>DB: Buscar asesores disponibles
        AS->>AS: Calcular carga de trabajo
        AS->>DB: advisorQuotation.create()
        AS->>DB: quotation.update(status: 'ASSIGNED')
    and Envío de email
        API->>ES: sendQuotationCreated()
        ES->>ES: Resend.send()
    end

    API-->>QS: Cotización creada
    QS-->>LP: { success: true }
    LP->>U: Mostrar mensaje éxito
    LP->>U: Redirigir a /pago-en-linea
```

### 3.2 Cálculo de Totales

```typescript
function calculateTotals(
  membership: Membership,
  contractPlan: ContractPlan,
  discountCode?: DiscountCode
): QuotationTotals {
  // 1. Subtotal base
  const subtotal = membership.price;

  // 2. Descuento de membresía (porcentaje fijo)
  const membershipDiscount = subtotal * (membership.discount / 100);

  // 3. Descuento de plan de contrato
  const contractDiscount = subtotal * (contractPlan.discount / 100);

  // 4. Descuento por código (si aplica)
  let codeDiscount = 0;
  if (discountCode) {
    if (discountCode.discountType === 'PERCENTAGE') {
      codeDiscount = subtotal * (discountCode.discountValue / 100);
    } else {
      codeDiscount = discountCode.discountValue;
    }
  }

  // 5. Total de descuentos
  const totalDiscount =
    membershipDiscount +
    contractDiscount +
    codeDiscount;

  // 6. Total final
  const finalTotal = subtotal - totalDiscount;

  return {
    subtotal,
    membershipDiscount,
    contractDiscount,
    codeDiscount,
    totalDiscount,
    finalTotal
  };
}
```

### 3.3 Timer de 24 Horas

```typescript
// En creación de cotización
const validity = new Date(Date.now() + 24 * 60 * 60 * 1000); // +24 horas

// Job que corre cada hora
async function checkQuotationTimers() {
  const now = new Date();

  // Zonas de tiempo
  const yellowZone = new Date(now.getTime() - 18 * 60 * 60 * 1000);
  const redZone = new Date(now.getTime() - 20 * 60 * 60 * 1000);
  const expiredZone = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  // 1. Cotizaciones en zona amarilla (18-20h)
  const yellowQuotations = await prisma.quotation.findMany({
    where: {
      createdAt: { lt: yellowZone, gte: redZone },
      status: { in: ['OPEN', 'ASSIGNED'] }
    }
  });

  for (const quotation of yellowQuotations) {
    await emailService.sendEscalationAlert(quotation, 'YELLOW');
  }

  // 2. Cotizaciones en zona roja (20-24h)
  const redQuotations = await prisma.quotation.findMany({
    where: {
      createdAt: { lt: redZone, gte: expiredZone },
      status: { in: ['OPEN', 'ASSIGNED', 'PENDING_AUTHORIZATION'] }
    }
  });

  for (const quotation of redQuotations) {
    await emailService.sendEscalationAlert(quotation, 'RED');
  }

  // 3. Cotizaciones expiradas (>24h)
  const expiredQuotations = await prisma.quotation.findMany({
    where: {
      createdAt: { lt: expiredZone },
      status: { in: ['OPEN', 'ASSIGNED', 'PENDING_AUTHORIZATION'] }
    }
  });

  for (const quotation of expiredQuotations) {
    await emailService.sendEscalationAlert(quotation, 'CRITICAL');
    await quotationService.markAsExpired(quotation.id);
  }
}
```

---

## 4. FLUJO DE AUTORIZACIÓN CON PIN

### 4.1 Generación y Validación de PIN

```mermaid
sequenceDiagram
    participant U as Usuario
    participant D as Dashboard
    participant API_G as /api/quotations/[id]/pin/generate
    participant API_V as /api/quotations/[id]/pin/validate
    participant PS as PinService
    participant DB as Database
    participant ES as EmailService

    Note over U: Cotización en estado<br/>PENDING_AUTHORIZATION

    U->>D: Click "Autorizar Cotización"
    D->>API_G: POST /pin/generate

    API_G->>API_G: withAuth middleware
    API_G->>DB: Obtener cotización
    API_G->>DB: Verificar permisos

    API_G->>PS: generatePin()
    PS->>PS: Generar 6 dígitos aleatorios
    PS->>DB: quotationPin.create()
    Note over PS,DB: - pin: '123456'<br/>- expiresAt: now() + 15min<br/>- attempts: 0<br/>- maxAttempts: 3<br/>- isBlocked: false

    DB-->>PS: PIN creado

    API_G->>ES: sendAuthorizationPin()
    ES->>ES: Resend.send(email con PIN)

    API_G-->>D: { success: true }
    D->>U: Mostrar modal de ingreso de PIN

    U->>D: Ingresa PIN
    D->>API_V: POST /pin/validate { pin }

    API_V->>API_V: withAuth middleware
    API_V->>DB: Obtener quotationPin

    alt PIN no existe
        API_V-->>D: { error: 'PIN inválido' }
    else PIN bloqueado
        API_V-->>D: { error: 'PIN bloqueado. Solicita uno nuevo' }
    else PIN expirado
        API_V-->>D: { error: 'PIN expirado. Solicita uno nuevo' }
    else PIN incorrecto
        API_V->>DB: pin.update(attempts++)
        API_V->>API_V: attempts >= maxAttempts?

        alt Máximo de intentos
            API_V->>DB: pin.update(isBlocked: true)
            API_V-->>D: { error: 'PIN bloqueado' }
        else Aún hay intentos
            API_V-->>D: { error: 'PIN incorrecto', attemptsLeft }
        end
    else PIN correcto
        API_V->>DB: quotationPin.update(used: true)
        API_V->>DB: quotation.update(status: 'AUTHORIZED')
        API_V->>DB: statusHistory.create('AUTHORIZED')
        API_V-->>D: { success: true }
        D->>U: Mostrar mensaje éxito
        D->>U: Habilitar botón de pago
    end
```

### 4.2 Estructura del PIN

```typescript
interface QuotationPin {
  id: string
  quotationId: string
  pin: string              // '123456' (6 dígitos)
  expiresAt: Date          // now() + 15 minutos
  attempts: number         // Intentos actuales
  maxAttempts: number      // 3
  isBlocked: boolean       // true si attempts >= maxAttempts
  blockedUntil?: Date      // Opcional: desbloqueo automático
  createdBy: string        // userId del que generó
  createdAt: Date
}
```

---

## 5. FLUJO DE PAGOS

### 5.1 Pago por Transferencia Bancaria

```mermaid
sequenceDiagram
    participant U as Usuario
    participant PS as PaymentSection
    participant API_C as /api/payments/complete
    participant DB as Database
    participant ES as EmailService

    U->>PS: Va a sección "Pago en Línea"
    PS->>PS: Obtener cotizaciones autorizadas
    PS->>U: Mostrar cotizaciones pendientes

    U->>PS: Selecciona cotización
    PS->>U: Mostrar métodos de pago

    U->>PS: Selecciona "Transferencia Bancaria"
    PS->>U: Mostrar datos bancarios

    Note over U: Usuario realiza<br/>transferencia en su banco

    U->>PS: Sube comprobante de pago
    PS->>API: POST /api/payments/proof/upload
    API->>DB: paymentProof.create()
    API-->>PS: { success: true }

    Note over PS: Comprobante en revisión<br/>por asesor/admin

    Note over PS: Asesor verifica comprobante

    PS->>API_C: POST /api/payments/complete
    API_C->>API_C: withAuth middleware
    API_C->>DB: Obtener cotización
    API_C->>DB: Verificar permisos

    API_C->>DB: user.update()
    Note over API_C,DB: - hasCompletedPurchase: true<br/>- purchaseDate: now()<br/>- membershipId: X<br/>- currentMembershipId: X

    API_C->>DB: quotation.update()
    Note over API_C,DB: - status: 'PAID'<br/>- paidAt: now()

    API_C->>DB: membershipHistory.create()
    Note over API_C,DB: - startDate: now()<br/>- endDate: now() + 365 días<br/>- status: 'ACTIVE'

    API_C->>DB: accountReceivable.create()
    Note over API_C,DB: Genera CxC para contabilidad

    API_C->>ES: sendPaymentConfirmation()

    API_C-->>PS: { success: true }
    PS->>U: Mostrar mensaje éxito
    PS->>U: Redirigir a /dashboard
```

### 5.2 Actualización de Estado de Usuario

```typescript
async function completePurchase(
  userId: string,
  quotationId: string
): Promise<void> {
  const quotation = await prisma.quotation.findUnique({
    where: { id: quotationId },
    include: { membership: true }
  });

  if (!quotation) {
    throw new Error('Cotización no encontrada');
  }

  // 1. Actualizar usuario
  await prisma.user.update({
    where: { id: userId },
    data: {
      hasCompletedPurchase: true,
      purchaseDate: new Date(),
      membershipId: quotation.membershipId,
      currentMembershipId: quotation.membershipId
    }
  });

  // 2. Actualizar cotización
  await prisma.quotation.update({
    where: { id: quotationId },
    data: {
      status: 'PAID',
      paidAt: new Date()
    }
  });

  // 3. Crear historial de membresía
  await prisma.membershipHistory.create({
    data: {
      userId,
      membershipId: quotation.membershipId,
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // +1 año
      price: quotation.finalTotal,
      status: 'ACTIVE',
      authorizedBy: userId,
      authorizedAt: new Date()
    }
  });

  // 4. Generar CxC (Cuenta por Cobrar)
  await accountReceivableService.generate(quotationId);

  // 5. Enviar email de confirmación
  await emailService.sendPaymentConfirmation(userId, quotation);

  // 6. Audit log
  await prisma.auditLog.create({
    data: {
      userId,
      action: 'PURCHASE_COMPLETED',
      entityType: 'Quotation',
      entityId: quotationId,
      newValue: { status: 'PAID', membershipId: quotation.membershipId }
    }
  });
}
```

---

## 6. FLUJO DE ACCESO AL DASHBOARD

### 6.1 Verificación de Acceso

```mermaid
sequenceDiagram
    participant U as Usuario
    participant B as Browser
    participant MW as Middleware
    participant D as Dashboard

    U->>B: Click "Ir al Dashboard"
    B->>B: router.push('/dashboard')
    B->>MW: GET /dashboard

    MW->>MW: Verificar token

    alt Token válido
        MW->>MW: Decodificar payload
        MW->>MW: Verificar hasCompletedPurchase

        alt hasCompletedPurchase = true
            MW->>D: NextResponse.next()
            D-->>B: Render dashboard
            B->>U: Mostrar dashboard
        else hasCompletedPurchase = false
            MW->>MW: Crear URL de redirect
            MW-->>B: Redirect('/?message=complete-purchase')
            B->>U: Landing con mensaje

            Note over B,U: "Para acceder al dashboard,<br/>completa tu proceso de compra"
        end
    else Token inválido/inexistente
        MW-->>B: Redirect('/login?redirect=/dashboard')
        B->>U: Página de login
    end
```

### 6.2 Estados del Usuario y Accesos

```typescript
interface UserAccessMatrix {
  // Usuario no autenticado
  NOT_AUTHENTICATED: {
    canAccess: [
      'Landing page',
      'Login',
      'Register'
    ],
    cannotAccess: [
      'Dashboard',
      'Pago en Línea',
      'Mis Cotizaciones'
    ]
  },

  // Usuario autenticado sin compra
  AUTHENTICATED_NO_PURCHASE: {
    canAccess: [
      'Landing page',
      'Pago en Línea',
      'Generar Cotizaciones',
      'Ver Mis Cotizaciones',
      'Perfil'
    ],
    cannotAccess: [
      'Dashboard',
      'Funciones Premium',
      'Gestión de Proyectos'
    ]
  },

  // Usuario con compra completada
  AUTHENTICATED_WITH_PURCHASE: {
    canAccess: [
      'Landing page',
      'Dashboard completo',
      'Pago en Línea',
      'Gestión de Proyectos',
      'Facturación',
      'Reportes',
      'Todas las funciones'
    ]
  }
}
```

---

## 7. FLUJO DE ASESORES

### 7.1 Asignación Automática

```mermaid
sequenceDiagram
    participant Q as Quotation Created
    participant AS as AdvisorService
    participant DB as Database
    participant ES as EmailService
    participant A as Asesor

    Q->>AS: assignAdvisor(quotationId)

    AS->>DB: Buscar asesores activos
    DB-->>AS: Lista de asesores

    AS->>AS: Filtrar por región/especialización

    loop Para cada asesor
        AS->>DB: Contar cotizaciones activas
        AS->>AS: Calcular carga de trabajo
    end

    AS->>AS: Seleccionar asesor con menor carga

    AS->>DB: advisorQuotation.create()
    Note over AS,DB: - advisorId<br/>- quotationId<br/>- assignedAt: now()<br/>- timerExpiresAt: now() + 24h<br/>- status: 'ASSIGNED'

    AS->>DB: quotation.update(status: 'ASSIGNED')

    AS->>ES: sendAdvisorAssignment()
    ES->>A: Email de notificación

    AS-->>Q: Asignación completada
```

### 7.2 Dashboard del Asesor

```typescript
interface AdvisorDashboard {
  // Cotizaciones asignadas
  assignedQuotations: Quotation[]

  // Estadísticas
  stats: {
    total: number
    pending: number          // OPEN, ASSIGNED
    inProgress: number       // PENDING_AUTHORIZATION
    completed: number        // AUTHORIZED, PAID
    expired: number          // EXPIRED
    conversionRate: number   // % de PAID sobre total
  }

  // Alertas
  alerts: {
    yellowZone: Quotation[]  // 18-20 horas
    redZone: Quotation[]     // 20-24 horas
    expired: Quotation[]     // >24 horas
  }

  // Comisiones
  commissions: {
    thisMonth: Decimal
    lastMonth: Decimal
    pending: Decimal
    paid: Decimal
  }
}
```

---

## 8. FLUJOS DE ERROR Y MANEJO

### 8.1 Manejo de Errores en APIs

```typescript
// Estructura estándar de error
try {
  // Lógica de negocio
} catch (error) {
  console.error('[API] Error:', error);

  // Errores de validación (Zod)
  if (error instanceof z.ZodError) {
    return NextResponse.json({
      success: false,
      error: 'Datos de entrada inválidos',
      details: error.issues
    }, { status: 400 });
  }

  // Errores de Prisma
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return NextResponse.json({
        success: false,
        error: 'Este registro ya existe'
      }, { status: 409 });
    }
  }

  // Error genérico
  return NextResponse.json({
    success: false,
    error: 'Error interno del servidor'
  }, { status: 500 });
}
```

### 8.2 Flujo de Recuperación de Errores

```mermaid
graph TD
    A[Error Ocurre] --> B{Tipo de Error}

    B -->|Validación| C[400 Bad Request]
    B -->|Autenticación| D[401 Unauthorized]
    B -->|Autorización| E[403 Forbidden]
    B -->|No Encontrado| F[404 Not Found]
    B -->|Conflicto| G[409 Conflict]
    B -->|Rate Limit| H[429 Too Many Requests]
    B -->|Servidor| I[500 Server Error]

    C --> J[Mostrar errores de campo]
    D --> K[Redirigir a login]
    E --> L[Mostrar mensaje de permisos]
    F --> M[Mostrar 404 page]
    G --> N[Mostrar error de duplicado]
    H --> O[Esperar y reintentar]
    I --> P[Mostrar error genérico + Log]

    P --> Q[Enviar a Sentry/logging]
    Q --> R[Alerta a equipo técnico]
```

### 8.3 Reintentos Automáticos

```typescript
async function retryWithExponentialBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) {
        throw error;
      }

      // Exponential backoff: 1s, 2s, 4s, ...
      const delay = baseDelay * Math.pow(2, i);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw new Error('Max retries exceeded');
}

// Uso
const data = await retryWithExponentialBackoff(
  () => fetchDataFromAPI(),
  3,
  1000
);
```

---

## APÉNDICE: Diagramas de Estado

### Estado de Cotización

```
       OPEN
         │
         ↓
      ASSIGNED ←───────┐
         │             │
         ↓             │
  PENDING_AUTHORIZATION│
         │             │
         ↓             │
    AUTHORIZED         │
         │             │
         ↓             │
        PAID           │
         │             │
         ↓             │
       CLOSED          │
                       │
                   EXPIRED
                   (>24h)
```

### Estado de Usuario

```
        REGISTRO
           │
           ↓
    USST (Sin Compra)
    hasCompletedPurchase: false
           │
           │ Completa Pago
           ↓
    USPR/USPL (Con Compra)
    hasCompletedPurchase: true
           │
           ↓
    Acceso al Dashboard
```

---

**Documento creado por:** Claude Code
**Última actualización:** 25 de Octubre de 2025
**Versión:** 1.0
