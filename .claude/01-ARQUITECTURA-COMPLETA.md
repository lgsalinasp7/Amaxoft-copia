# Arquitectura Completa del Proyecto Amaxoft Admin

> **Última Actualización:** 25 de Octubre de 2025 - Post-migración de seguridad
>
> **✅ Estado de Seguridad:** Credenciales rotadas, base de datos migrada a `amaxoft-admin-secure`

## 📋 ÍNDICE

1. [Visión General](#1-visión-general)
2. [Stack Tecnológico](#2-stack-tecnológico)
3. [Estructura de Directorios](#3-estructura-de-directorios)
4. [Capas de la Aplicación](#4-capas-de-la-aplicación)
5. [Base de Datos](#5-base-de-datos)
6. [Autenticación y Autorización](#6-autenticación-y-autorización)
7. [Flujos de Negocio](#7-flujos-de-negocio)
8. [APIs y Endpoints](#8-apis-y-endpoints)
9. [Servicios](#9-servicios)
10. [Estado Global](#10-estado-global)
11. [Seguridad](#11-seguridad)
12. [Deployment](#12-deployment)

---

## 1. VISIÓN GENERAL

### 1.1 Descripción del Proyecto

**Amaxoft Admin** es una plataforma SaaS B2B para gestión empresarial que ofrece:

- **Sistema de Membresías** con múltiples niveles
- **Gestión de Cotizaciones** con workflow completo
- **Control de Acceso Basado en Roles** (RBAC)
- **Sistema de Pagos Online** integrado
- **Dashboard Administrativo** para gestión completa
- **Facturación Electrónica** integrada con DIAN (Colombia)

### 1.2 Modelo de Negocio

```
Landing Page (Marketing) → Registro de Usuario → Selección de Membresía →
Generación de Cotización → Asignación de Asesor → Autorización con PIN →
Pago → Activación de Dashboard → Acceso Completo a Funcionalidades
```

### 1.3 Roles de Usuario

```typescript
enum UserRole {
  // Usuarios
  USST = 'Usuario Estándar'      // Sin compra aún
  USPR = 'Usuario Pro'            // Con membresía Pro
  USPL = 'Usuario Plus'           // Con membresía Plus

  // Asesores
  ASIN = 'Asesor Interno'
  ASEX = 'Asesor Externo'

  // Administración
  ADM1 = 'Administrador Nivel 1'
  ADM2 = 'Administrador Nivel 2'

  // Dirección
  CEO1 = 'CEO Nivel 1'
  CEO2 = 'CEO Nivel 2'
  CEO3 = 'CEO Nivel 3'
  CEOM = 'CEO Master'
}
```

---

## 2. STACK TECNOLÓGICO

### 2.1 Frontend

| Tecnología          | Versión  | Propósito                   |
| ------------------- | -------- | --------------------------- |
| **Next.js**         | 15.5     | Framework React con SSR/SSG |
| **React**           | 19.1.0   | Biblioteca UI               |
| **TypeScript**      | 5.x      | Tipado estático             |
| **TailwindCSS**     | 4.x      | Estilos utility-first       |
| **Framer Motion**   | 12.23.12 | Animaciones                 |
| **ShadCN UI**       | Latest   | Componentes accesibles      |
| **Zustand**         | 5.0.8    | State management            |
| **React Hook Form** | 7.62.0   | Manejo de formularios       |
| **Zod**             | 4.1.12   | Validación de esquemas      |

### 2.2 Backend

| Tecnología             | Versión | Propósito            |
| ---------------------- | ------- | -------------------- |
| **Next.js API Routes** | 15.5    | Endpoints API        |
| **Prisma ORM**         | 6.14.0  | ORM para PostgreSQL  |
| **PostgreSQL**         | Latest  | Base de datos (Neon) |
| **JWT**                | 9.0.2   | Autenticación        |
| **bcryptjs**           | 3.0.2   | Hash de contraseñas  |

### 2.3 Servicios Externos

| Servicio          | Propósito                       |
| ----------------- | ------------------------------- |
| **Neon Database** | PostgreSQL Serverless           |
| **Vercel**        | Hosting y deployment            |
| **Resend**        | Envío de emails transaccionales |
| **Twilio**        | SMS (preparado, no activo)      |
| **Mercado Pago**  | Pagos online (preparado)        |

### 2.4 Herramientas de Desarrollo

| Herramienta         | Propósito               |
| ------------------- | ----------------------- |
| **ESLint**          | Linting de código       |
| **Prettier**        | Formateo de código      |
| **Jest**            | Testing unitario        |
| **Testing Library** | Testing de React        |
| **tsx**             | Ejecución de TypeScript |
| **Prisma Studio**   | GUI para base de datos  |

---

## 3. ESTRUCTURA DE DIRECTORIOS

```
amaxoft-admin/
├── .claude/                      # Documentación del proyecto (ESTE ARCHIVO)
├── .cursor/rules/                # Reglas y guías de desarrollo
├── prisma/
│   ├── schema.prisma            # Schema de base de datos
│   ├── seed.ts                  # Datos de prueba
│   └── migrations/              # Migraciones de BD
├── public/
│   ├── images/                  # Imágenes estáticas
│   ├── amasoftLogoRec.svg      # Logo principal
│   └── ...
├── scripts/
│   ├── test-database.js        # Test de conexión BD
│   ├── test-endpoints.js       # Test de APIs
│   └── release-prod.ps1        # Script de deployment
├── src/
│   ├── app/
│   │   ├── api/                # API Routes de Next.js
│   │   │   ├── auth/          # Autenticación
│   │   │   │   ├── login/route.ts
│   │   │   │   ├── register/route.ts
│   │   │   │   └── me/route.ts
│   │   │   ├── quotations/    # Cotizaciones
│   │   │   │   ├── route.ts
│   │   │   │   ├── [id]/route.ts
│   │   │   │   ├── [id]/authorize/route.ts
│   │   │   │   ├── [id]/pin/generate/route.ts
│   │   │   │   └── ...
│   │   │   ├── payments/      # Pagos
│   │   │   │   ├── route.ts
│   │   │   │   ├── complete/route.ts
│   │   │   │   └── methods/route.ts
│   │   │   ├── users/         # Usuarios
│   │   │   ├── memberships/   # Membresías
│   │   │   ├── products/      # Productos
│   │   │   ├── advisors/      # Asesores
│   │   │   ├── invoices/      # Facturación
│   │   │   └── ...
│   │   ├── dashboard/         # Dashboard protegido
│   │   │   └── [páginas del dashboard]
│   │   ├── auth/              # Páginas de autenticación
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── layout.tsx         # Layout raíz
│   │   └── page.tsx           # Landing page
│   ├── components/
│   │   ├── auth/              # Componentes de auth
│   │   ├── dashboard/         # Componentes de dashboard
│   │   ├── marketing/         # Componentes de landing
│   │   │   ├── AmaxoftLandingPage.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── UserAvatar.tsx
│   │   │   ├── MembershipModal.tsx
│   │   │   ├── PaymentSection.tsx
│   │   │   └── ...
│   │   └── ui/                # Componentes UI (ShadCN)
│   ├── hooks/                 # Custom hooks
│   ├── lib/
│   │   ├── auth.ts           # Lógica de autenticación
│   │   ├── prisma.ts         # Cliente de Prisma
│   │   └── utils.ts          # Utilidades
│   ├── middleware/
│   │   ├── auth.ts           # Middleware de auth para APIs
│   │   └── rate-limit.ts     # Rate limiting
│   ├── services/              # Servicios de negocio
│   │   ├── userService.ts
│   │   ├── quotationService.ts
│   │   ├── paymentService.ts
│   │   ├── emailService.ts
│   │   ├── advisorService.ts
│   │   ├── membershipService.ts
│   │   └── ...
│   ├── stores/                # Zustand stores
│   │   ├── auth-store.ts
│   │   ├── cart-store.ts
│   │   └── quotation-store.ts
│   ├── types/                 # Definiciones TypeScript
│   │   ├── auth.ts
│   │   └── ...
│   └── validations/           # Schemas de Zod
├── middleware.ts              # Middleware global de Next.js
├── tailwind.config.js
├── tsconfig.json
├── package.json
├── .env.local                 # Variables de entorno (NO en repo)
└── README.md
```

---

## 4. CAPAS DE LA APLICACIÓN

### 4.1 Arquitectura de 5 Capas

```
┌─────────────────────────────────────────────────┐
│         PRESENTATION LAYER (React/Next.js)      │
│  - Componentes React                            │
│  - Pages de Next.js                             │
│  - UI Components (ShadCN)                       │
└─────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────┐
│         STATE MANAGEMENT LAYER (Zustand)        │
│  - auth-store: Estado de autenticación          │
│  - cart-store: Estado del carrito               │
│  - quotation-store: Estado de cotizaciones      │
└─────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────┐
│         API LAYER (Next.js API Routes)          │
│  - /api/auth/*    - Autenticación               │
│  - /api/quotations/*  - Cotizaciones            │
│  - /api/payments/*    - Pagos                   │
│  - /api/users/*       - Usuarios                │
└─────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────┐
│         BUSINESS LOGIC LAYER (Services)         │
│  - userService: Lógica de usuarios              │
│  - quotationService: Lógica de cotizaciones     │
│  - emailService: Envío de emails                │
│  - paymentService: Procesamiento de pagos       │
└─────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────┐
│         DATA ACCESS LAYER (Prisma ORM)          │
│  - Modelos de datos                             │
│  - Query builder                                │
│  - Migraciones                                  │
└─────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────┐
│         DATABASE LAYER (PostgreSQL/Neon)        │
│  - Almacenamiento persistente                   │
│  - Relaciones entre entidades                   │
└─────────────────────────────────────────────────┘
```

### 4.2 Flujo de Datos

#### Request Flow (Cliente → Servidor)

```
Cliente (Browser)
  ↓
Next.js Page/Component
  ↓
Zustand Store (opcional)
  ↓
API Route (fetch/axios)
  ↓
Middleware (auth, rate-limit)
  ↓
API Handler
  ↓
Service Layer
  ↓
Prisma ORM
  ↓
PostgreSQL Database
```

#### Response Flow (Servidor → Cliente)

```
PostgreSQL Database
  ↓
Prisma ORM (mapeo a objetos)
  ↓
Service Layer (lógica de negocio)
  ↓
API Handler (serialización JSON)
  ↓
Next.js Response
  ↓
Zustand Store (actualización)
  ↓
React Component (re-render)
  ↓
Cliente (Browser)
```

---

## 5. BASE DE DATOS

### 5.1 Modelos Principales

#### User (Usuario)

```prisma
model User {
  id                    String    @id @default(cuid())
  email                 String    @unique
  name                  String?
  password              String?
  role                  UserRole  @default(USST)
  customId              String    @unique         // Ej: USST-000001

  // Control de acceso
  hasCompletedPurchase  Boolean   @default(false)
  purchaseDate          DateTime?
  membershipId          String?
  currentMembershipId   String?

  // Consentimientos legales (Ley 1581/2012)
  acceptedDataPolicy    Boolean   @default(false)
  acceptedTerms         Boolean   @default(false)
  acceptedMarketing     Boolean   @default(false)
  dataConsentDate       DateTime?
  termsConsentDate      DateTime?

  // Relaciones
  profile               Profile?
  quotations            Quotation[]
  orders                Order[]
  accountsReceivable    AccountReceivable[]
  membershipHistories   MembershipHistory[]
  auditLogs             AuditLog[]
}
```

#### Profile (Perfil de Usuario)

```prisma
model Profile {
  id                     String      @id @default(cuid())
  userId                 String      @unique
  userType               UserType    @default(NATURAL)

  // Datos comunes
  email                  String
  phone                  String
  address                String
  city                   String
  department             String

  // Persona Natural
  fullName               String?
  documentType           DocumentType?
  documentNumber         String?
  taxRegime              TaxRegime?
  rutNumber              String?

  // Persona Jurídica
  companyName            String?
  nit                    String?
  companyTaxRegime       CompanyTaxRegime?
  legalRepresentativeName    String?
  legalRepresentativeDocument String?

  user                   User @relation(fields: [userId], references: [id])
}
```

#### Membership (Membresía)

```prisma
model Membership {
  id                      String    @id @default(cuid())
  name                    String    @unique
  price                   Decimal   @db.Decimal(10, 2)
  period                  String
  discount                Int       @default(0)

  // Tarjeta de Landing Page
  features                String[]
  color                   String
  bgGradient              String
  popular                 Boolean   @default(false)
  imageThumbnail          String?

  // Modal de Detalles
  modalTitle              String?
  modalDescription        String?   @db.Text
  modalDetailedFeatures   String?   @db.Text
  modalBenefits           String?   @db.Text
  modalImage              String?

  // Relaciones
  quotations              Quotation[]
  accountsReceivable      AccountReceivable[]
  histories               MembershipHistory[]
}
```

#### Quotation (Cotización)

```prisma
model Quotation {
  id                  String          @id @default(cuid())
  userId              String
  membershipId        String
  contractPlanId      String

  // Montos
  subtotal            Decimal         @db.Decimal(10, 2)
  membershipDiscount  Decimal         @db.Decimal(10, 2)
  contractDiscount    Decimal         @db.Decimal(10, 2)
  totalDiscount       Decimal         @db.Decimal(10, 2)
  finalTotal          Decimal         @db.Decimal(10, 2)

  // Estado y seguimiento
  status              QuotationStatus @default(OPEN)
  consecutiveNumber   String          @unique
  validity            DateTime

  // Datos del cliente
  clientName          String
  clientEmail         String
  clientPhone         String
  clientCompany       String

  // Workflow
  authorizedBy        String?
  authorizedAt        DateTime?
  paidAt              DateTime?

  // Relaciones
  user                User            @relation(fields: [userId], references: [id])
  membership          Membership      @relation(fields: [membershipId], references: [id])
  contractPlan        ContractPlan    @relation(fields: [contractPlanId], references: [id])
  advisorQuotations   AdvisorQuotation[]
  pins                QuotationPin[]
  statusHistory       QuotationStatusHistory[]
}
```

### 5.2 Diagrama de Relaciones Principales

```
User ←───────┐
  │          │
  │ 1:1      │ 1:N
  ↓          │
Profile    Quotation ───→ Membership
              │               │
              │ 1:N           │
              ↓               │
          QuotationPin        │
              │               │
              │               │ 1:N
              │               ↓
              └──────→ MembershipHistory
```

### 5.3 Enumeraciones Importantes

```typescript
enum QuotationStatus {
  OPEN                  // Recién creada
  ASSIGNED              // Asignada a asesor
  PENDING_AUTHORIZATION // Esperando PIN
  AUTHORIZED            // Autorizada con PIN
  PAID                  // Pagada
  CLOSED                // Cerrada exitosamente
  DISMISSED             // Descartada
  EXPIRED               // Expirada (>24h)
}

enum UserRole {
  USST, USPR, USPL,     // Usuarios
  ASIN, ASEX,           // Asesores
  ADM1, ADM2,           // Administradores
  CEO1, CEO2, CEO3, CEOM // Dirección
}

enum UserType {
  NATURAL               // Persona natural
  JURIDICA              // Persona jurídica
}
```

---

## 6. AUTENTICACIÓN Y AUTORIZACIÓN

### 6.1 Flujo de Autenticación JWT

```
┌──────────────┐
│   Cliente    │
└──────┬───────┘
       │ 1. POST /api/auth/login
       │    { email, password }
       ↓
┌──────────────────────────────────────┐
│   API Route: /api/auth/login         │
│                                      │
│  1. Validar schema (Zod)             │
│  2. Buscar usuario en BD              │
│  3. Verificar password (bcrypt)       │
│  4. Generar JWT (jsonwebtoken)        │
│  5. Retornar { user, accessToken }    │
└──────┬───────────────────────────────┘
       │ 2. Respuesta
       │    { success: true, data: { user, accessToken } }
       ↓
┌──────────────────────────────┐
│   Cliente                    │
│                              │
│  1. Guardar en localStorage  │
│     - accessToken            │
│     - user                   │
│  2. Guardar en cookies       │
│     - accessToken (httpOnly) │
│  3. Actualizar Zustand store │
└──────────────────────────────┘
```

### 6.2 Estructura del JWT

```typescript
{
  // Header
  alg: "HS256",
  typ: "JWT"

  // Payload
  userId: "clx123...",
  email: "usuario@empresa.com",
  role: "USST",
  customId: "USST-000001",
  hasCompletedPurchase: false,
  purchaseDate: null,
  membershipId: null,
  iat: 1698765432,  // Issued at
  exp: 1701357432   // Expires in 30 days
}
```

### 6.3 Middleware de Autenticación

**Ubicación:** [src/middleware.ts](../src/middleware.ts)

```typescript
// Flujo del Middleware Global
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Verificar si es ruta pública
  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  // 2. Obtener token (header o cookie)
  const token = getToken(request);

  // 3. Si no hay token → 401 o redirect
  if (!token) {
    return redirectToLogin(pathname);
  }

  // 4. Decodificar JWT (sin verificar firma en Edge)
  const payload = decodeJWT(token);

  // 5. Verificaciones de seguridad
  if (!isValidPayload(payload)) {
    return unauthorized();
  }

  // 6. CONTROL DE ACCESO AL DASHBOARD
  if (pathname.startsWith("/dashboard")) {
    if (!payload.hasCompletedPurchase) {
      // Redirigir a landing con mensaje
      return redirectToLanding("complete-purchase");
    }
  }

  // 7. Agregar headers para APIs
  const headers = new Headers(request.headers);
  headers.set("x-user-id", payload.userId);
  headers.set("x-user-email", payload.email);
  headers.set("x-user-role", payload.role);
  headers.set("x-user-has-purchase", payload.hasCompletedPurchase);

  return NextResponse.next({ request: { headers } });
}
```

### 6.4 Protección de Rutas del Dashboard

**Actual:** Solo middleware global
**Recomendado:** Agregar verificación en layout

```typescript
// src/app/dashboard/layout.tsx (PROPUESTO)
'use client';

export default function DashboardLayout({ children }) {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    // Verificación doble: cliente + servidor
    if (!isAuthenticated || !user) {
      router.push('/login');
      return;
    }

    if (!user.hasCompletedPurchase) {
      router.push('/?message=complete-purchase');
      return;
    }
  }, [user, isAuthenticated]);

  if (!user?.hasCompletedPurchase) {
    return <LoadingSpinner />;
  }

  return <>{children}</>;
}
```

---

## 7. FLUJOS DE NEGOCIO

### 7.1 Flujo Completo de Usuario

```
┌─────────────────────────────────────────────────────────────┐
│ FASE 1: DESCUBRIMIENTO Y REGISTRO                           │
└─────────────────────────────────────────────────────────────┘

Usuario visita Landing Page
  ↓
Explora secciones (Nosotros, Productos, Membresías)
  ↓
Decide registrarse
  ↓
Selecciona membresía deseada
  ↓
Click en "Generar Cotización"
  ↓
Sistema verifica: ¿Usuario autenticado?
  ├─ NO → Mostrar modal de registro
  │         ↓
  │      Completa formulario registro
  │         ↓
  │      POST /api/auth/register
  │         ↓
  │      - Crea usuario (rol USST)
  │         - hasCompletedPurchase = false
  │         - Genera customId (USST-000001)
  │         - Hash de password
  │         - Guarda consentimientos legales
  │         ↓
  │      Envía email de confirmación
  │         ↓
  │      Retorna JWT token
  │         ↓
  └───→ Usuario autenticado en landing page

┌─────────────────────────────────────────────────────────────┐
│ FASE 2: COTIZACIÓN                                          │
└─────────────────────────────────────────────────────────────┘

Usuario autenticado selecciona membresía
  ↓
Click en "Generar Cotización"
  ↓
POST /api/quotations
  - userId
  - membershipId
  - datos del cliente
  ↓
Sistema crea cotización:
  - Calcula descuentos
  - Genera consecutivo (COT-2025-00123)
  - Estado: OPEN
  - Validity: now() + 24 horas
  - Envía email de confirmación
  ↓
Cotización aparece en "Mis Cotizaciones"

┌─────────────────────────────────────────────────────────────┐
│ FASE 3: ASIGNACIÓN DE ASESOR                                │
└─────────────────────────────────────────────────────────────┘

Sistema asigna asesor automáticamente:
  1. Buscar asesores disponibles
  2. Seleccionar por carga de trabajo
  3. Crear AdvisorQuotation
  4. Timer: 24 horas
  ↓
Asesor recibe notificación
  ↓
Asesor revisa cotización en su dashboard
  ↓
Asesor contacta cliente (email/teléfono)
  ↓
Asesor ajusta cotización si es necesario
  ↓
Asesor marca como "Lista para autorización"
  - Status: PENDING_AUTHORIZATION

┌─────────────────────────────────────────────────────────────┐
│ FASE 4: AUTORIZACIÓN CON PIN                                │
└─────────────────────────────────────────────────────────────┘

Sistema genera PIN de 6 dígitos
  ↓
POST /api/quotations/[id]/pin/generate
  - Pin aleatorio
  - Expira en 15 minutos
  - Máximo 3 intentos
  ↓
Envía PIN por email al usuario
  ↓
Usuario ingresa PIN en modal
  ↓
POST /api/quotations/[id]/pin/validate
  - Verifica PIN
  - Verifica expiración
  - Verifica intentos
  ↓
Si correcto:
  - Status: AUTHORIZED
  - authorizedAt: now()
  - authorizedBy: userId

┌─────────────────────────────────────────────────────────────┐
│ FASE 5: PAGO                                                │
└─────────────────────────────────────────────────────────────┘

Usuario va a "Pago en Línea"
  ↓
Selecciona método de pago:
  - Transferencia bancaria
  - Mercado Pago (futuro)
  - OXXO (futuro)
  ↓
Si es transferencia:
  1. Muestra datos bancarios
  2. Usuario realiza transferencia
  3. Usuario sube comprobante
     POST /api/payments/proof/upload
  4. Asesor verifica comprobante
  5. Asesor aprueba pago
     POST /api/payments/complete
  ↓
Sistema actualiza:
  - quotation.status = PAID
  - quotation.paidAt = now()
  - user.hasCompletedPurchase = true
  - user.purchaseDate = now()
  - user.membershipId = membershipId
  ↓
Crea MembershipHistory:
  - startDate: now()
  - endDate: now() + 365 días
  - status: ACTIVE

┌─────────────────────────────────────────────────────────────┐
│ FASE 6: ACCESO AL DASHBOARD                                 │
└─────────────────────────────────────────────────────────────┘

Usuario intenta acceder a /dashboard
  ↓
Middleware verifica:
  1. ¿Tiene token válido? ✅
  2. ¿hasCompletedPurchase = true? ✅
  ↓
Permite acceso al dashboard
  ↓
Usuario ve:
  - Panel de control
  - Gestión de proyectos
  - Facturación
  - Reportes
  - Configuración
```

### 7.2 Sistema de Timer de 24 Horas

```typescript
// Cuando se crea una cotización
quotation.validity = new Date(Date.now() + 24 * 60 * 60 * 1000);

// Cron job (cada hora)
async function checkExpiredQuotations() {
  const now = new Date();

  // Amarillo: 18-20 horas (75-85% del tiempo)
  const yellowThreshold = new Date(now.getTime() - 4 * 60 * 60 * 1000);

  // Rojo: 20-24 horas (85-100% del tiempo)
  const redThreshold = new Date(now.getTime() - 2 * 60 * 60 * 1000);

  // Expiradas: >24 horas
  const expired = await prisma.quotation.findMany({
    where: {
      validity: { lt: now },
      status: { in: ["OPEN", "ASSIGNED", "PENDING_AUTHORIZATION"] },
    },
  });

  // Enviar alertas y actualizar estados
  for (const quotation of expired) {
    await emailService.sendEscalationAlert(quotation, "CRITICAL");
    await quotationService.markAsExpired(quotation.id);
  }
}
```

### 7.3 Sistema de Escalamiento

```
Timer de Cotización
  │
  ├─ 0-18h:  🟢 NORMAL
  │          - Sin alertas
  │          - Asesor trabaja normalmente
  │
  ├─ 18-20h: 🟡 AMARILLO
  │          - Alerta a asesor
  │          - Email: "Cotización próxima a expirar"
  │          - Dashboard muestra badge amarillo
  │
  ├─ 20-24h: 🔴 ROJO
  │          - Alerta a asesor + supervisor
  │          - Email: "URGENTE: Cotización expirando"
  │          - Dashboard muestra badge rojo parpadeante
  │
  └─ >24h:   ⚫ CRÍTICO
             - Alerta a toda la cadena
             - Email: "CRÍTICO: Cotización expirada"
             - Status cambia a EXPIRED
             - Requiere intervención manual
             - Se genera reporte de pérdida
```

---

## 8. APIS Y ENDPOINTS

### 8.1 Autenticación

| Endpoint             | Método | Auth | Descripción            |
| -------------------- | ------ | ---- | ---------------------- |
| `/api/auth/login`    | POST   | ❌   | Iniciar sesión         |
| `/api/auth/register` | POST   | ❌   | Registrar usuario      |
| `/api/auth/logout`   | POST   | ✅   | Cerrar sesión          |
| `/api/auth/me`       | GET    | ✅   | Obtener usuario actual |
| `/api/auth/confirm`  | POST   | ❌   | Confirmar email        |

### 8.2 Usuarios

| Endpoint                             | Método | Auth | Descripción             |
| ------------------------------------ | ------ | ---- | ----------------------- |
| `/api/users`                         | GET    | ✅   | Listar usuarios         |
| `/api/users`                         | POST   | ✅   | Crear usuario           |
| `/api/users/[id]`                    | GET    | ✅   | Obtener usuario         |
| `/api/users/[id]`                    | PUT    | ✅   | Actualizar usuario      |
| `/api/users/[id]`                    | DELETE | ✅   | Eliminar usuario        |
| `/api/users/generate-id`             | POST   | ✅   | Generar customId        |
| `/api/users/[id]/change-membership`  | POST   | ✅   | Cambiar membresía       |
| `/api/users/[id]/membership-history` | GET    | ✅   | Historial de membresías |

### 8.3 Cotizaciones

| Endpoint                            | Método | Auth | Descripción              |
| ----------------------------------- | ------ | ---- | ------------------------ |
| `/api/quotations`                   | GET    | ✅   | Listar cotizaciones      |
| `/api/quotations`                   | POST   | ✅   | Crear cotización         |
| `/api/quotations/[id]`              | GET    | ✅   | Obtener cotización       |
| `/api/quotations/[id]`              | PUT    | ✅   | Actualizar cotización    |
| `/api/quotations/[id]`              | DELETE | ✅   | Eliminar cotización      |
| `/api/quotations/[id]/authorize`    | POST   | ✅   | Autorizar cotización     |
| `/api/quotations/[id]/pdf`          | GET    | ✅   | Generar PDF              |
| `/api/quotations/[id]/pin/generate` | POST   | ✅   | Generar PIN              |
| `/api/quotations/[id]/pin/validate` | POST   | ✅   | Validar PIN              |
| `/api/quotations/[id]/pin/status`   | GET    | ✅   | Estado del PIN           |
| `/api/quotations/[id]/timer`        | GET    | ✅   | Estado del timer         |
| `/api/quotations/[id]/extend-timer` | POST   | ✅   | Extender timer           |
| `/api/quotations/assign`            | POST   | ✅   | Asignar asesor           |
| `/api/quotations/take`              | POST   | ✅   | Tomar cotización         |
| `/api/quotations/available`         | GET    | ✅   | Cotizaciones disponibles |

### 8.4 Pagos

| Endpoint                      | Método | Auth | Descripción       |
| ----------------------------- | ------ | ---- | ----------------- |
| `/api/payments`               | GET    | ✅   | Listar pagos      |
| `/api/payments`               | POST   | ✅   | Crear pago        |
| `/api/payments/[id]`          | GET    | ✅   | Obtener pago      |
| `/api/payments/[id]/process`  | POST   | ✅   | Procesar pago     |
| `/api/payments/complete`      | POST   | ✅   | Completar pago    |
| `/api/payments/methods`       | GET    | ❌   | Métodos de pago   |
| `/api/payments/bank-accounts` | GET    | ❌   | Cuentas bancarias |

### 8.5 Membresías

| Endpoint                   | Método | Auth | Descripción          |
| -------------------------- | ------ | ---- | -------------------- |
| `/api/memberships`         | GET    | ❌   | Listar membresías    |
| `/api/memberships`         | POST   | ✅   | Crear membresía      |
| `/api/memberships/[id]`    | GET    | ❌   | Obtener membresía    |
| `/api/memberships/[id]`    | PUT    | ✅   | Actualizar membresía |
| `/api/memberships/[id]`    | DELETE | ✅   | Eliminar membresía   |
| `/api/memberships/acquire` | POST   | ✅   | Adquirir membresía   |

### 8.6 Productos

| Endpoint             | Método | Auth | Descripción         |
| -------------------- | ------ | ---- | ------------------- |
| `/api/products`      | GET    | ❌   | Listar productos    |
| `/api/products`      | POST   | ✅   | Crear producto      |
| `/api/products/[id]` | GET    | ❌   | Obtener producto    |
| `/api/products/[id]` | PUT    | ✅   | Actualizar producto |
| `/api/products/[id]` | DELETE | ✅   | Eliminar producto   |

### 8.7 Facturación

| Endpoint                         | Método | Auth | Descripción           |
| -------------------------------- | ------ | ---- | --------------------- |
| `/api/invoices`                  | GET    | ✅   | Listar facturas       |
| `/api/invoices`                  | POST   | ✅   | Crear factura         |
| `/api/invoices/[id]`             | GET    | ✅   | Obtener factura       |
| `/api/invoices/[id]/xml`         | GET    | ✅   | Descargar XML DIAN    |
| `/api/invoices/consecutive/next` | GET    | ✅   | Siguiente consecutivo |

### 8.8 Estructura de Respuesta API

Todas las APIs siguen este formato estándar:

```typescript
// Respuesta exitosa
{
  success: true,
  data: {
    // Datos solicitados
  },
  message?: string  // Mensaje opcional
}

// Respuesta de error
{
  success: false,
  error: string,
  details?: any  // Detalles del error (solo en desarrollo)
}
```

---

## 9. SERVICIOS

### 9.1 Arquitectura de Servicios

```
Controller (API Route)
  ↓
Service Layer (Lógica de Negocio)
  ↓
Repository/ORM (Acceso a Datos)
```

### 9.2 UserService

**Archivo:** [src/services/userService.ts](../src/services/userService.ts)

```typescript
class UserService {
  // Crear usuario con profile
  async createUser(data: CreateUserData): Promise<User>;

  // Verificar si email existe
  async emailExists(email: string): Promise<boolean>;

  // Generar customId (USST-000001)
  async generateCustomId(role: UserRole): Promise<string>;

  // Actualizar estado de compra
  async completePurchase(userId: string, membershipId: string): Promise<User>;

  // Obtener historial de membresías
  async getMembershipHistory(userId: string): Promise<MembershipHistory[]>;
}
```

### 9.3 QuotationService

**Archivo:** [src/services/quotationService.ts](../src/services/quotationService.ts)

```typescript
class QuotationService {
  // Crear cotización
  async create(data: CreateQuotationData): Promise<Quotation>;

  // Calcular totales con descuentos
  calculateTotals(membership: Membership, contractPlan: ContractPlan): Totals;

  // Asignar asesor automáticamente
  async assignAdvisor(quotationId: string): Promise<AdvisorQuotation>;

  // Generar consecutivo (COT-2025-00123)
  async generateConsecutive(): Promise<string>;

  // Verificar expiración
  async checkExpiration(quotationId: string): Promise<boolean>;

  // Marcar como expirada
  async markAsExpired(quotationId: string): Promise<void>;
}
```

### 9.4 EmailService

**Archivo:** [src/services/emailService.ts](../src/services/emailService.ts)

```typescript
class EmailService {
  // Enviar confirmación de cuenta
  async sendAccountConfirmation(user: User, confirmationToken: string): Promise<boolean>;

  // Enviar notificación de cotización
  async sendQuotationCreated(quotation: Quotation): Promise<boolean>;

  // Enviar PIN de autorización
  async sendAuthorizationPin(user: User, quotation: Quotation, pin: string): Promise<boolean>;

  // Enviar alerta de escalamiento
  async sendEscalationAlert(
    quotation: Quotation,
    level: "YELLOW" | "RED" | "CRITICAL"
  ): Promise<boolean>;

  // Enviar email de prueba
  async sendTestEmail(to: string): Promise<boolean>;
}
```

**Configuración:**

- Provider: Resend (https://resend.com)
- Templates: HTML inline con estilos
- Variables: RESEND_API_KEY, RESEND_FROM_EMAIL

### 9.5 PaymentService

**Archivo:** [src/services/paymentService.ts](../src/services/paymentService.ts)

```typescript
class PaymentService {
  // Procesar pago
  async processPayment(data: PaymentData): Promise<Payment>;

  // Verificar comprobante
  async verifyProof(proofId: string): Promise<boolean>;

  // Completar pago (actualiza usuario)
  async completePurchase(userId: string, quotationId: string): Promise<void>;

  // Generar CxC (Cuenta por Cobrar)
  async generateAccountReceivable(quotationId: string): Promise<AccountReceivable>;
}
```

### 9.6 AdvisorService

**Archivo:** [src/services/advisorService.ts](../src/services/advisorService.ts)

```typescript
class AdvisorService {
  // Obtener asesor disponible
  async getAvailableAdvisor(region?: string): Promise<Advisor>;

  // Asignar cotización
  async assignQuotation(advisorId: string, quotationId: string): Promise<AdvisorQuotation>;

  // Obtener carga de trabajo
  async getWorkload(advisorId: string): Promise<number>;

  // Calcular comisiones
  async calculateCommission(quotationId: string): Promise<Decimal>;
}
```

---

## 10. ESTADO GLOBAL

### 10.1 Zustand Stores

#### auth-store.ts

```typescript
interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  // Actions
  login: (credentials: LoginCredentials) => Promise<{ success: boolean }>;
  register: (credentials: RegisterCredentials) => Promise<{ success: boolean }>;
  logout: () => Promise<void>;
  setUser: (user: AuthUser | null) => void;
  checkAuth: () => Promise<void>;
}

// Persistencia en localStorage
persist(authStore, { name: "auth-storage" });
```

#### cart-store.ts

```typescript
interface CartState {
  items: CartItem[];
  total: number;

  // Actions
  addItem: (product: Product, quantity: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
}
```

#### quotation-store.ts

```typescript
interface QuotationState {
  quotations: Quotation[];
  selectedQuotation: Quotation | null;
  isLoading: boolean;

  // Actions
  fetchQuotations: () => Promise<void>;
  createQuotation: (data: CreateQuotationData) => Promise<Quotation>;
  selectQuotation: (id: string) => void;
  authorizeQuotation: (id: string, pin: string) => Promise<boolean>;
}
```

### 10.2 Flujo de Sincronización

```
Component monta
  ↓
useEffect ejecuta
  ↓
Llama a store.fetchData()
  ↓
Store hace fetch a API
  ↓
API retorna datos
  ↓
Store actualiza estado
  ↓
Component re-renderiza
```

---

## 11. SEGURIDAD

### 11.1 Medidas de Seguridad Implementadas

#### ✅ Autenticación

- Passwords hasheadas con bcrypt (cost factor: 12)
- JWT con firma HMAC-SHA256
- Tokens expirar en 30 días
- Refresh token (no implementado aún)

#### ✅ Autorización

- Middleware global verifica todas las rutas protegidas
- Control de acceso basado en roles (RBAC)
- Verificación de `hasCompletedPurchase` para dashboard

#### ✅ Protección de APIs

- Rate limiting (via middleware)
- Validación de inputs con Zod
- Sanitización de datos
- CORS configurado

#### ✅ Base de Datos

- Prepared statements (Prisma ORM)
- No SQL injection posible
- Audit logs para acciones críticas

#### ✅ Datos Sensibles

- Passwords nunca retornadas en APIs
- Tokens almacenados en httpOnly cookies
- Variables de entorno para secrets

### 11.2 Vulnerabilidades Identificadas

#### ✅ CRÍTICO - RESUELTO (25 Oct 2025)

1. ~~**Credenciales hardcodeadas** en package.json~~
   - ✅ Eliminadas 6 líneas con credenciales expuestas
   - ✅ Base de datos migrada a: `amaxoft-admin-secure`
   - ✅ Nuevos secrets generados (128 caracteres)
   - ✅ Archivos .env y .env.local configurados
   - **Ver:** [SEGURIDAD-CORREGIDA.md](./SEGURIDAD-CORREGIDA.md)

#### 🟡 MEDIO

2. **Falta HTTPS en producción**
   - Token transmitido en texto plano
   - **Solución:** Forzar HTTPS en Vercel

3. **Falta refresh tokens**
   - Token de 30 días es muy largo
   - **Solución:** Implementar refresh token rotation

4. **Falta 2FA**
   - Solo email + password
   - **Solución:** Agregar TOTP o SMS

### 11.3 Cumplimiento Legal

#### Ley 1581/2012 (Protección de Datos - Colombia)

- ✅ Consentimientos explícitos en registro
- ✅ Política de tratamiento de datos
- ✅ Términos y condiciones
- ✅ Opt-in para marketing
- ✅ Fecha de consentimiento registrada

```typescript
// En modelo User
acceptedDataPolicy    Boolean   @default(false)
acceptedTerms         Boolean   @default(false)
acceptedMarketing     Boolean   @default(false)
dataConsentDate       DateTime?
termsConsentDate      DateTime?
```

---

## 12. DEPLOYMENT

### 12.1 Entornos

| Entorno        | URL                 | Branch    | Auto-deploy |
| -------------- | ------------------- | --------- | ----------- |
| **Desarrollo** | localhost:3000      | `dev`     | ❌          |
| **Staging**    | staging.amaxoft.com | `staging` | ✅          |
| **Producción** | amaxoft.com         | `main`    | ✅          |

### 12.2 Pipeline de Deployment

```
Developer
  ↓ git push
GitHub Repository
  ↓ webhook
Vercel
  ↓
1. Build (next build)
2. Run tests (jest)
3. Lint (eslint)
4. Type check (tsc --noEmit)
  ↓
Success? → Deploy
  ↓
Neon Database (PostgreSQL)
```

### 12.3 Variables de Entorno

**✅ ACTUALIZADO: 25 de Octubre de 2025**

```bash
# IMPORTANTE: Configurar AMBOS archivos con contenido idéntico
# .env.local - Usado por Next.js runtime
# .env - Requerido por Prisma CLI

# Base de datos (Neon PostgreSQL)
# Base de datos actual: amaxoft-admin-secure
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"

# Autenticación
# Generados con crypto.randomBytes(64).toString('hex')
JWT_SECRET="[128 caracteres hexadecimales]"
NEXTAUTH_SECRET="[128 caracteres hexadecimales diferentes]"
NEXTAUTH_URL="http://localhost:3000"  # Desarrollo
# NEXTAUTH_URL="https://amaxoft.com"  # Producción

# Email (Resend)
RESEND_API_KEY="re_..."
RESEND_FROM_EMAIL="onboarding@resend.dev"
RESEND_FROM_NAME="Amaxoft"

# Node Environment
NODE_ENV="development"

# Opcional (Debugging)
SWAGGER_ENABLED="true"
LOG_LEVEL="debug"

# Pagos (futuro)
MERCADOPAGO_ACCESS_TOKEN=""
OXXO_API_KEY=""

# Twilio (futuro)
TWILIO_ACCOUNT_SID=""
TWILIO_AUTH_TOKEN=""
```

**📝 Notas Importantes:**

- Prisma CLI requiere archivo `.env` (no lee `.env.local`)
- Next.js usa `.env.local` en runtime
- Ambos archivos deben tener contenido idéntico
- Ambos archivos están protegidos por `.gitignore`
- Ver plantilla completa: [.env.example](../.env.example)

### 12.4 Comandos de Deployment

```bash
# Desarrollo
npm run dev

# Build de producción
npm run build

# Validación pre-deploy
npm run validate:prepush
# Ejecuta: lint + type-check + build

# Deployment manual (solo emergencias)
vercel --prod

# Migración de base de datos
npm run db:migrate
```

### 12.5 Rollback

En caso de problemas en producción:

```bash
# 1. Revertir deployment en Vercel UI
# O desde CLI:
vercel rollback

# 2. Si hay cambios en BD:
# - Restaurar snapshot de Neon
# - O ejecutar migration inversa
npx prisma migrate rollback
```

---

**Documento creado por:** Claude Code
**Última actualización:** 25 de Octubre de 2025
**Versión:** 1.0
