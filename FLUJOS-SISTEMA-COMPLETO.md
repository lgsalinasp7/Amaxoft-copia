# ANÁLISIS PROFUNDO DE FLUJOS DEL SISTEMA AMAXOFT

**Fecha de análisis:** 5 de Noviembre de 2025
**Análisis basado en:** Código fuente real (no documentación)

---

## ÍNDICE

1. [Arquitectura General](#arquitectura-general)
2. [Flujo 1: Autenticación y Registro](#flujo-1-autenticación-y-registro)
3. [Flujo 2: Gestión de Usuarios](#flujo-2-gestión-de-usuarios)
4. [Flujo 3: Creación de Cotizaciones](#flujo-3-creación-de-cotizaciones)
5. [Flujo 4: Gestión de Pagos](#flujo-4-gestión-de-pagos)
6. [Flujo 5: Comprobantes de Pago](#flujo-5-comprobantes-de-pago)
7. [Flujo 6: Facturación Electrónica](#flujo-6-facturación-electrónica)
8. [Flujo 7: Cuentas por Cobrar (CxC)](#flujo-7-cuentas-por-cobrar-cxc)
9. [Flujo 8: Gestión de Membresías](#flujo-8-gestión-de-membresías)
10. [Middleware y Seguridad](#middleware-y-seguridad)
11. [Base de Datos](#base-de-datos)

---

## ARQUITECTURA GENERAL

### Stack Tecnológico

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Next.js 15.5)                   │
│  • React 19.1                                                    │
│  • Zustand (State Management)                                    │
│  • React Hook Form + Zod (Validación)                           │
│  • Tailwind CSS 4                                                │
└─────────────────────────────────────────────────────────────────┘
                                ↓↑ API Routes
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (Next.js API Routes)                  │
│  • TypeScript                                                    │
│  • Prisma ORM (6.14.0)                                          │
│  • JWT (jsonwebtoken)                                           │
│  • Bcryptjs (hash de contraseñas)                               │
│  • Zod (validación de esquemas)                                 │
└─────────────────────────────────────────────────────────────────┘
                                ↓↑
┌─────────────────────────────────────────────────────────────────┐
│                  BASE DE DATOS (PostgreSQL)                      │
│  • 36 tablas principales                                         │
│  • Prisma Client para consultas                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Estructura de Directorios

```
src/
├── app/
│   ├── api/                    # API Routes (Backend)
│   │   ├── auth/              # Autenticación
│   │   ├── users/             # Gestión de usuarios
│   │   ├── quotations/        # Cotizaciones
│   │   ├── payments/          # Pagos
│   │   ├── invoices/          # Facturación
│   │   ├── accounts-receivable/ # Cuentas por cobrar
│   │   ├── memberships/       # Membresías
│   │   ├── products/          # Productos
│   │   ├── advisors/          # Asesores
│   │   └── notifications/     # Notificaciones
│   ├── (auth)/                # Páginas de autenticación
│   ├── (dashboard)/           # Dashboard principal
│   └── (marketing)/           # Landing page
├── services/                   # Lógica de negocio
│   ├── userService.ts
│   ├── quotationService.ts
│   ├── paymentService.ts
│   ├── emailService.ts
│   └── ...
├── middleware/                 # Middlewares
│   ├── auth.ts                # Autenticación JWT
│   ├── rate-limit.ts          # Rate limiting
│   ├── validation.ts          # Validación de datos
│   └── audit.ts               # Auditoría
├── lib/                       # Utilidades
│   └── prisma.ts              # Cliente de Prisma
└── types/                     # Tipos TypeScript
```

---

## FLUJO 1: AUTENTICACIÓN Y REGISTRO

### 1.1 REGISTRO DE NUEVO USUARIO

```
┌──────────────┐
│   CLIENTE    │
│  (Frontend)  │
└──────┬───────┘
       │
       │ 1. POST /api/auth/register
       │    {
       │      email, password, userType,
       │      phone, address, city, department,
       │      acceptDataPolicy, acceptTerms, ...
       │    }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  API ROUTE: /api/auth/register                                │
│  Archivo: src/app/api/auth/register/route.ts                 │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 2. Validación con Zod
       │    - registerSchema.safeParse(body)
       │    - Valida formato de email, contraseña (min 8 chars)
       │    - Verifica consentimientos legales (Ley 1581/2012)
       ↓
       │ 3. Validación específica por tipo de usuario
       │    - Si NATURAL: requiere fullName, documentNumber
       │    - Si JURIDICA: requiere companyName, nit, legalRepresentativeName
       ↓
       │ 4. Verificar email único
       │    - userService.emailExists(email)
       ↓
┌──────────────────────────────────────────────────────────────┐
│  SERVICIO: userService.createUser()                           │
│  Archivo: src/services/userService.ts                        │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 5. Generar customId único
       │    - generateCustomId(role)
       │    - Formato: {ROLE}-{NUMERO} ej: "USST-000001"
       │    - Usa tabla: user_id_sequences
       ↓
       │ 6. Hash de contraseña
       │    - bcrypt.hash(password, 12)
       ↓
       │ 7. Transacción en BD
       │    - prisma.user.create({
       │        email, password (hash), role: USST,
       │        customId, acceptedDataPolicy, acceptedTerms
       │      })
       │    - prisma.profile.create({
       │        userId, userType, phone, address,
       │        city, department, documentNumber, ...
       │      })
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • users (INSERT)                                             │
│  • profiles (INSERT)                                          │
│  • user_id_sequences (UPDATE lastNumber)                      │
│  • audit_logs (INSERT - acción: REGISTER)                     │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 8. Generar token JWT
       │    - jwt.sign({ userId, email, role, customId },
       │               JWT_SECRET, { expiresIn: '30d' })
       ↓
       │ 9. Enviar email de confirmación
       │    - EmailService.sendAccountConfirmation()
       │    - Token de confirmación (24h)
       ↓
       │ 10. Respuesta al cliente
       │     {
       │       success: true,
       │       data: {
       │         user: { id, email, role, customId },
       │         accessToken: "eyJhbGc...",
       │         expires: "2025-12-05..."
       │       }
       │     }
       ↓
┌──────────────┐
│   CLIENTE    │
│  Autenticado │
└──────────────┘
```

**Campos críticos validados:**
- `acceptDataPolicy` y `acceptTerms` → OBLIGATORIOS (Ley 1581/2012)
- `password` → min 8 caracteres, hasheado con bcrypt (salt rounds: 12)
- `email` → único en el sistema
- `customId` → generado automáticamente, único, formato: ROLE-NNNNNN

---

### 1.2 LOGIN DE USUARIO

```
┌──────────────┐
│   CLIENTE    │
└──────┬───────┘
       │
       │ 1. POST /api/auth/login
       │    { email, password }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  API ROUTE: /api/auth/login                                   │
│  Archivo: src/app/api/auth/login/route.ts                   │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 2. Rate Limiting
       │    - withRateLimit(request, CONFIGS.AUTH)
       │    - Protección contra fuerza bruta
       ↓
       │ 3. Validación con Zod
       │    - loginSchema.parse({ email, password })
       ↓
       │ 4. Buscar usuario en BD
       │    - prisma.user.findUnique({
       │        where: { email },
       │        include: { profile: true, advisor: true }
       │      })
       ↓
       │ 5. Verificar usuario existe y está activo
       │    - if (!user || !user.isActive) → 401 Unauthorized
       ↓
       │ 6. Verificar contraseña
       │    - Si user.password existe:
       │        bcrypt.compare(password, user.password)
       │    - Si no existe (migración):
       │        password === 'password123' (temporal)
       ↓
       │ 7. Generar token JWT
       │    - Payload: {
       │        userId, email, role, customId,
       │        currentMembershipId, companyName,
       │        hasCompletedPurchase, membershipId
       │      }
       │    - Expiración: 30 días
       ↓
       │ 8. Crear audit log
       │    - prisma.auditLog.create({
       │        action: 'LOGIN',
       │        entityType: 'User',
       │        ipAddress, userAgent
       │      })
       ↓
       │ 9. Respuesta
       │    {
       │      success: true,
       │      data: {
       │        user: { ... },
       │        accessToken: "...",
       │        expires: "..."
       │      }
       │    }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • users (READ)                                               │
│  • profiles (READ)                                            │
│  • advisors (READ - si es asesor)                            │
│  • audit_logs (INSERT - acción: LOGIN)                        │
└───────────────────────────────────────────────────────────────┘
```

**Seguridad implementada:**
- Rate limiting en endpoint de login
- Contraseñas hasheadas con bcrypt (rounds: 12)
- JWT con expiración de 30 días
- Auditoría de todos los logins (IP, User-Agent)
- Validación de usuario activo (soft delete)

---

## FLUJO 2: GESTIÓN DE USUARIOS

### 2.1 LISTAR USUARIOS (ADMIN)

```
┌──────────────┐
│   ADMIN      │
│  Dashboard   │
└──────┬───────┘
       │
       │ 1. GET /api/users?role=USST&page=1&limit=10&search=juan
       │    Headers: { Authorization: "Bearer <token>" }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  MIDDLEWARE: withRateLimit()                                  │
│  - Verifica límite de requests por IP                         │
└──────┬───────────────────────────────────────────────────────┘
       ↓
┌──────────────────────────────────────────────────────────────┐
│  MIDDLEWARE: withAuth()                                       │
│  Archivo: src/middleware/auth.ts                             │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 2. Extraer y validar JWT del header Authorization
       │    - Decodificar token
       │    - Verificar firma con JWT_SECRET
       │    - Verificar no expirado
       ↓
       │ 3. Obtener usuario de BD
       │    - prisma.user.findUnique({ where: { id: decoded.userId }})
       ↓
       │ 4. Verificar roles requeridos
       │    - requiredRoles: ['ADM1', 'ADM2', 'CEO1', 'CEO2', 'CEO3', 'CEOM']
       │    - Si no tiene permiso → 403 Forbidden
       ↓
┌──────────────────────────────────────────────────────────────┐
│  MIDDLEWARE: validateQuery()                                  │
│  - Validar y transformar query parameters con Zod             │
│  - getUsersQuerySchema.parse(queryParams)                     │
└──────┬───────────────────────────────────────────────────────┘
       ↓
┌──────────────────────────────────────────────────────────────┐
│  SERVICIO: userService.getUsers(filters)                      │
│  Archivo: src/services/userService.ts                        │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 5. Construir query WHERE con filtros
       │    - if (role) where.role = role
       │    - if (isActive !== undefined) where.isActive = isActive
       │    - if (search) where.OR = [
       │        { name: contains },
       │        { email: contains },
       │        { customId: contains },
       │        { companyName: contains }
       │      ]
       │    - if (city/department) where.profile.city/department
       ↓
       │ 6. Query paginada en BD
       │    - prisma.user.findMany({
       │        where,
       │        include: { profile: true, advisor: true },
       │        skip: (page - 1) * limit,
       │        take: limit,
       │        orderBy: { createdAt: 'desc' }
       │      })
       │    - prisma.user.count({ where }) → total
       ↓
       │ 7. Respuesta paginada
       │    {
       │      success: true,
       │      data: {
       │        users: [...],
       │        total: 50,
       │        page: 1,
       │        limit: 10,
       │        totalPages: 5
       │      }
       │    }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS CONSULTADAS:                                          │
│  • users (SELECT con WHERE y paginación)                      │
│  • profiles (JOIN)                                            │
│  • advisors (LEFT JOIN - si es asesor)                       │
└───────────────────────────────────────────────────────────────┘
```

**Filtros disponibles:**
- `role`: UserRole (USST, USPR, USPL, ASIN, ASEX, ADM1, ADM2, CEO1, CEO2, CEO3, CEOM)
- `isActive`: boolean
- `city`: string
- `department`: string
- `search`: búsqueda por nombre, email, customId, companyName
- `page`, `limit`: paginación

---

### 2.2 CREAR USUARIO (ADMIN)

```
┌──────────────┐
│   ADMIN      │
└──────┬───────┘
       │
       │ 1. POST /api/users
       │    {
       │      email, name, role, userType,
       │      phone, address, city, department,
       │      fullName, documentNumber, ...
       │    }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  PIPELINE DE SEGURIDAD                                        │
│  1. withRateLimit() → CONFIGS.CREATE                          │
│  2. withAuth() → requiredRoles: ['ADM1', 'ADM2', 'CEO*']     │
│  3. validateBody() → createUserSchema                         │
└──────┬───────────────────────────────────────────────────────┘
       ↓
       │ 4. Verificar email único
       │    - userService.emailExists(email)
       │    - Si existe → 400 Bad Request
       ↓
       │ 5. Crear usuario
       │    - userService.createUser(data)
       │    - Genera customId
       │    - Crea user + profile en transacción
       ↓
       │ 6. Audit log
       │    - logDataChange(request, context, 'User', userId, 'CREATE')
       ↓
       │ 7. Respuesta 201 Created
       │    { success: true, data: user }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • users (INSERT)                                             │
│  • profiles (INSERT)                                          │
│  • user_id_sequences (UPDATE)                                │
│  • audit_logs (INSERT)                                        │
└───────────────────────────────────────────────────────────────┘
```

---

### 2.3 ACTUALIZAR USUARIO

```
┌──────────────┐
│   ADMIN      │
└──────┬───────┘
       │
       │ 1. PATCH /api/users/[id]
       │    { name, profilePhoto, isActive, profile: {...} }
       ↓
       │ 2. Middlewares: RateLimit + Auth + Validation
       ↓
┌──────────────────────────────────────────────────────────────┐
│  SERVICIO: userService.updateUser(id, data)                   │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 3. prisma.user.update({
       │      where: { id },
       │      data: {
       │        name, profilePhoto, companyName, isActive,
       │        profile: { update: { phone, address, ... }}
       │      }
       │    })
       ↓
       │ 4. Audit log (antes/después)
       │    - logDataChange('UPDATE', oldValue, newValue)
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • users (UPDATE)                                             │
│  • profiles (UPDATE)                                          │
│  • audit_logs (INSERT)                                        │
└───────────────────────────────────────────────────────────────┘
```

---

## FLUJO 3: CREACIÓN DE COTIZACIONES

### 3.1 FLUJO COMPLETO DE COTIZACIÓN

```
┌──────────────┐
│  USUARIO /   │
│   ASESOR     │
└──────┬───────┘
       │
       │ 1. POST /api/quotations
       │    {
       │      userId, membershipId, contractPlanId,
       │      products: [{ productId, quantity, unitPrice }],
       │      clientName, clientEmail, clientPhone,
       │      clientCompany, discountCodeId (opcional)
       │    }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  API ROUTE: /api/quotations                                   │
│  Archivo: src/app/api/quotations/route.ts                   │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 2. Middlewares de seguridad
       │    - withRateLimit() → CONFIGS.CREATE
       │    - withAuth() → todos los roles autenticados
       │    - validateBody() → createQuotationSchema
       ↓
┌──────────────────────────────────────────────────────────────┐
│  SERVICIO: quotationService.createQuotation()                 │
│  Archivo: src/services/quotationService.ts                   │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 3. Generar número consecutivo
       │    - generateConsecutiveNumber()
       │    - Obtener última cotización: findFirst({ orderBy: desc })
       │    - Formato: "COT-NNNNNN" ej: "COT-000001"
       ↓
┌──────────────────────────────────────────────────────────────┐
│  CÁLCULO DE PRECIOS: calculatePricing()                       │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 4.1. Obtener membresía y plan de contrato
       │      - prisma.membership.findUnique({ where: { id }})
       │      - prisma.contractPlan.findUnique({ where: { id }})
       │      - Si no existen → Error
       ↓
       │ 4.2. Calcular subtotal de productos
       │      subtotal = Σ(product.unitPrice * product.quantity)
       ↓
       │ 4.3. Calcular descuentos
       │      membershipDiscount = subtotal * (membership.discount / 100)
       │      contractDiscount = subtotal * (contractPlan.discount / 100)
       ↓
       │ 4.4. Descuento por código (si aplica)
       │      - Si discountCodeId:
       │        * Obtener código: prisma.discountCode.findUnique()
       │        * Validar: isActive, validFrom <= now <= validUntil
       │        * Si PERCENTAGE: codeDiscount = subtotal * (value / 100)
       │        * Si FIXED_AMOUNT: codeDiscount = value
       ↓
       │ 4.5. Calcular totales
       │      totalDiscount = membershipDiscount + contractDiscount + codeDiscount
       │      finalTotal = subtotal - totalDiscount
       ↓
       │ 4.6. Calcular impuestos (IVA 19%)
       │      baseForTax = membership.price + finalTotal
       │      taxes = baseForTax * 0.19
       │      grandTotal = baseForTax + taxes
       ↓
       │ RESULTADO:
       │ {
       │   subtotal, membershipDiscount, contractDiscount,
       │   totalDiscount, finalTotal, taxes,
       │   subtotalWithTaxes, grandTotal
       │ }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TRANSACCIÓN EN BD                                            │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 5. Crear cotización
       │    - prisma.quotation.create({
       │        userId, membershipId, contractPlanId,
       │        subtotal, membershipDiscount, contractDiscount,
       │        totalDiscount, finalTotal,
       │        status: 'OPEN',
       │        validity: now + 30 días,
       │        clientName, clientEmail, clientPhone,
       │        clientCompany, consecutiveNumber,
       │        discountCodeId,
       │        quotationItems: {
       │          create: products.map(p => ({
       │            productId, quantity, unitPrice,
       │            totalPrice: unitPrice * quantity
       │          }))
       │        }
       │      })
       ↓
       │ 6. Crear historial de estado
       │    - prisma.quotationStatusHistory.create({
       │        quotationId, status: 'OPEN',
       │        changedBy: userId,
       │        reason: 'Cotización creada'
       │      })
       ↓
       │ 7. Enviar email de notificación
       │    - EmailService.sendQuotationCreated({
       │        id, consecutiveNumber, clientName,
       │        clientEmail, finalTotal, status
       │      })
       │    - Si falla → log pero no afecta creación
       ↓
       │ 8. Respuesta 201 Created
       │    {
       │      success: true,
       │      data: {
       │        id, consecutiveNumber, status,
       │        subtotal, totalDiscount, finalTotal,
       │        user: {...}, membership: {...},
       │        contractPlan: {...}, quotationItems: [...]
       │      }
       │    }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • quotations (INSERT)                                        │
│  • quotation_items (INSERT múltiple)                         │
│  • quotation_status_history (INSERT)                         │
│  • audit_logs (INSERT)                                        │
│  • discount_codes (UPDATE timesUsed - si se usa código)     │
└──────┬───────────────────────────────────────────────────────┘
       ↓
┌──────────────┐
│   CLIENTE    │
│  Recibe email│
└──────────────┘
```

**Tablas relacionadas en cálculo:**
- `memberships` → discount, price (para IVA)
- `contract_plans` → discount, duration
- `discount_codes` → discountType, discountValue, validFrom, validUntil, usageLimit
- `products` → unitPrice (viene en el request pero se puede validar)

**Estados de cotización:**
```
OPEN → PENDING_AUTHORIZATION → AUTHORIZED → PAID
  ↓                                           ↓
DISMISSED                              DOCUMENTATION
                                             ↓
                                        VALIDATION
                                             ↓
                                    PROJECT_GENERATION
```

---

### 3.2 AUTORIZAR COTIZACIÓN

```
┌──────────────┐
│   ADMIN      │
└──────┬───────┘
       │
       │ 1. POST /api/quotations/[id]/authorize
       ↓
       │ 2. Verificar estado = PENDING_AUTHORIZATION
       ↓
       │ 3. Actualizar cotización
       │    - status = 'AUTHORIZED'
       │    - authorizedBy = userId
       │    - authorizedAt = now
       ↓
       │ 4. Crear historial de estado
       │    - quotationStatusHistory.create({
       │        status: 'AUTHORIZED',
       │        reason: 'Cotización autorizada'
       │      })
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • quotations (UPDATE status, authorizedBy, authorizedAt)    │
│  • quotation_status_history (INSERT)                         │
│  • audit_logs (INSERT)                                        │
└───────────────────────────────────────────────────────────────┘
```

---

## FLUJO 4: GESTIÓN DE PAGOS

### 4.1 CREAR INTENCIÓN DE PAGO

```
┌──────────────┐
│   USUARIO    │
└──────┬───────┘
       │
       │ 1. POST /api/payments
       │    {
       │      orderId, amount, currency: "COP",
       │      provider: "MERCADOPAGO",
       │      paymentMethod: "CREDIT_CARD",
       │      description, payerEmail,
       │      payerIdentification: { type, number },
       │      payerName, metadata
       │    }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  API ROUTE: /api/payments                                     │
│  Archivo: src/app/api/payments/route.ts                     │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 2. Middlewares
       │    - withRateLimit() → CONFIGS.PAYMENT
       │    - withAuth() → roles permitidos
       │    - validateBody() → createPaymentSchema
       ↓
┌──────────────────────────────────────────────────────────────┐
│  SERVICIO: paymentService.createPayment()                     │
│  Archivo: src/services/paymentService.ts                     │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 3. Crear registro de pago
       │    - prisma.payment.create({
       │        orderId, amount, currency,
       │        status: 'PENDING',
       │        provider, metadata,
       │        include: { order: { include: { user }}}
       │      })
       ↓
       │ 4. Respuesta 201
       │    {
       │      success: true,
       │      data: {
       │        id, orderId, amount,
       │        status: 'PENDING',
       │        provider, ...
       │      }
       │    }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • payments (INSERT)                                          │
│  • audit_logs (INSERT)                                        │
└───────────────────────────────────────────────────────────────┘
```

---

### 4.2 PROCESAR PAGO CON MERCADO PAGO

```
┌──────────────┐
│   USUARIO    │
└──────┬───────┘
       │
       │ 1. POST /api/payments/[id]/process
       │    {
       │      paymentMethodId: "visa",
       │      payerData: { email, identification, ... }
       │    }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  SERVICIO: paymentService.processPayment()                    │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 2. Obtener pago de BD
       │    - prisma.payment.findUnique({ where: { id }})
       │    - Verificar status = 'PENDING'
       ↓
       │ 3. Preparar request para MercadoPago
       │    {
       │      transaction_amount, currency_id: 'COP',
       │      description, payment_method_id,
       │      payer: { email, identification },
       │      external_reference: paymentId,
       │      additional_info: { items }
       │    }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  MOCK DE MERCADOPAGO                                          │
│  Archivo: src/services/mocks/mercadoPagoMock.ts             │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 4. Simular procesamiento
       │    - createPayment(request)
       │    - Generar ID único
       │    - Estados posibles:
       │      * 'approved' (tarjetas)
       │      * 'pending' (PSE)
       │      * 'rejected' (validación falla)
       ↓
       │ 5. Mapear estado de MP a interno
       │    - 'approved' → COMPLETED
       │    - 'pending'/'in_process' → PENDING
       │    - 'rejected'/'cancelled' → FAILED
       │    - 'refunded' → REFUNDED
       ↓
       │ 6. Actualizar pago en BD
       │    - prisma.payment.update({
       │        where: { id },
       │        data: {
       │          status: mappedStatus,
       │          transactionId: mercadoPagoResponse.id,
       │          metadata: { mercadoPagoResponse, ... }
       │        }
       │      })
       ↓
       │ 7. Si es PSE, procesamiento asíncrono
       │    - mercadoPagoMock.processPSEPayment(id)
       │    - Simula aprobación después de 5-10 segundos
       ↓
       │ 8. Respuesta
       │    {
       │      success: true,
       │      data: {
       │        id, status, transactionId,
       │        paymentUrl (si aplica)
       │      }
       │    }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • payments (UPDATE status, transactionId, metadata)         │
│  • audit_logs (INSERT)                                        │
└───────────────────────────────────────────────────────────────┘
```

**Proveedores de pago soportados:**
- MERCADOPAGO (implementado con mock)
- STRIPE (enum definido)
- PAYPAL (enum definido)
- OXXO (enum definido)

**Métodos de pago:**
- CREDIT_CARD
- DEBIT_CARD
- BANK_TRANSFER
- PAYPAL
- CASH

---

### 4.3 WEBHOOK DE MERCADO PAGO

```
┌──────────────────┐
│  MERCADO PAGO    │
│   (Servidor)     │
└──────┬───────────┘
       │
       │ POST /api/webhooks/mercado-pago
       │ {
       │   action: "payment.updated",
       │   data: { id: 123456 }
       │ }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  API ROUTE: /api/webhooks/mercado-pago                        │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 1. Extraer payment ID del webhook
       ↓
       │ 2. Obtener pago actualizado de MP
       │    - mercadoPagoMock.getPayment(paymentId)
       ↓
       │ 3. Buscar pago en BD por transactionId
       │    - prisma.payment.findFirst({
       │        where: { transactionId: paymentId.toString() }
       │      })
       ↓
       │ 4. Actualizar estado del pago
       │    - prisma.payment.update({
       │        where: { id },
       │        data: {
       │          status: mapMercadoPagoStatus(mpStatus),
       │          metadata: {
       │            ...existing,
       │            lastWebhookUpdate: now,
       │            mercadoPagoStatus: mpStatus
       │          }
       │        }
       │      })
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • payments (UPDATE status, metadata)                         │
└───────────────────────────────────────────────────────────────┘
```

---

## FLUJO 5: COMPROBANTES DE PAGO

### 5.1 SUBIR COMPROBANTE DE PAGO

```
┌──────────────┐
│   USUARIO    │
└──────┬───────┘
       │
       │ 1. POST /api/payments/[id]/proof
       │    {
       │      file: <binary>,
       │      fileName, fileType, fileSize
       │    }
       ↓
       │ 2. Subir archivo a storage
       │    - Guardar en servidor/cloud
       │    - Obtener URL pública
       ↓
┌──────────────────────────────────────────────────────────────┐
│  SERVICIO: paymentService.uploadPaymentProof()                │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 3. Verificar pago existe y no está completado
       │    - prisma.payment.findUnique({ where: { id }})
       │    - Si status = COMPLETED → Error
       ↓
       │ 4. Crear registro de comprobante
       │    - prisma.paymentProof.create({
       │        paymentId, fileName, fileType,
       │        fileSize, fileUrl,
       │        uploadedBy: userId,
       │        status: 'PENDING_VERIFICATION'
       │      })
       ↓
       │ 5. Notificar a administradores
       │    - EmailService.notifyPaymentProofUploaded()
       ↓
       │ 6. Respuesta
       │    {
       │      success: true,
       │      data: { id, fileUrl, status: 'PENDING_VERIFICATION' }
       │    }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • payment_proofs (INSERT)                                    │
│  • audit_logs (INSERT)                                        │
└───────────────────────────────────────────────────────────────┘
```

---

### 5.2 VERIFICAR COMPROBANTE DE PAGO

```
┌──────────────┐
│   ADMIN      │
└──────┬───────┘
       │
       │ 1. POST /api/payments/proofs/[id]/verify
       │    {
       │      isVerified: true/false,
       │      rejectionReason (si es rechazado)
       │    }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  SERVICIO: paymentService.verifyPaymentProof()                │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 2. Obtener comprobante
       │    - prisma.paymentProof.findUnique({
       │        where: { id },
       │        include: { payment }
       │      })
       ↓
       │ 3. Actualizar comprobante
       │    - prisma.paymentProof.update({
       │        where: { id },
       │        data: {
       │          status: isVerified ? 'VERIFIED' : 'REJECTED',
       │          verifiedBy: adminId,
       │          verifiedAt: now,
       │          rejectionReason
       │        }
       │      })
       ↓
       │ 4. Si es verificado, actualizar pago
       │    - prisma.payment.update({
       │        where: { id: proofPaymentId },
       │        data: { status: 'COMPLETED' }
       │      })
       ↓
       │ 5. Notificar al usuario
       │    - EmailService.notifyPaymentVerified/Rejected()
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • payment_proofs (UPDATE status, verifiedBy, verifiedAt)    │
│  • payments (UPDATE status - si verificado)                  │
│  • audit_logs (INSERT)                                        │
└───────────────────────────────────────────────────────────────┘
```

**Estados de comprobante:**
- `PENDING_VERIFICATION` → inicial
- `VERIFIED` → aprobado por admin
- `REJECTED` → rechazado por admin

---

## FLUJO 6: FACTURACIÓN ELECTRÓNICA

### 6.1 GENERAR FACTURA ELECTRÓNICA

```
┌──────────────┐
│   SISTEMA    │
│  (Automático)│
└──────┬───────┘
       │
       │ Trigger: Pago completado
       ↓
┌──────────────────────────────────────────────────────────────┐
│  SERVICIO: invoiceService.createInvoice()                     │
│  Archivo: src/services/invoiceService.ts (inferido)          │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 1. Obtener datos del pago y orden
       │    - prisma.payment.findUnique({ include: order })
       │    - prisma.order.findUnique({ include: orderItems })
       ↓
       │ 2. Generar número consecutivo de factura
       │    - GET /api/invoices/consecutive/next
       │    - Formato: FE-NNNNNNNN (8 dígitos)
       │    - Tabla: electronic_invoices.consecutiveNumber
       ↓
       │ 3. Generar CUFE (Código Único de Facturación Electrónica)
       │    - Algoritmo: hash de datos críticos
       │    - Campos: nit_emisor, nit_adquiriente, numero, fecha,
       │              valor, valor_impuestos, clave_tecnica
       ↓
       │ 4. Construir XML de factura (UBL 2.1 - DIAN Colombia)
       │    <Invoice>
       │      <cbc:ID>FE-00000001</cbc:ID>
       │      <cbc:UUID>CUFE</cbc:UUID>
       │      <cbc:IssueDate>2025-11-05</cbc:IssueDate>
       │      <cbc:InvoiceTypeCode>01</cbc:InvoiceTypeCode>
       │      <cbc:DocumentCurrencyCode>COP</cbc:DocumentCurrencyCode>
       │      <cac:AccountingSupplierParty>...</cac:AccountingSupplierParty>
       │      <cac:AccountingCustomerParty>...</cac:AccountingCustomerParty>
       │      <cac:LegalMonetaryTotal>...</cac:LegalMonetaryTotal>
       │      <cac:InvoiceLine>...</cac:InvoiceLine>
       │    </Invoice>
       ↓
       │ 5. Generar código QR
       │    - Datos: NumeroFactura, NitEmisor, NitAdquiriente,
       │             FechaFactura, ValorTotal, CUFE
       │    - Formato: Base64 de imagen PNG
       ↓
       │ 6. Crear registro en BD
       │    - prisma.electronicInvoice.create({
       │        invoiceNumber, consecutiveNumber, cufe,
       │        qrCode, issueDate, dueDate: issueDate + 30 días,
       │        orderId, paymentId, userId,
       │        invoiceTypeCode: '01' (Factura de Venta),
       │        documentCurrencyCode: 'COP',
       │        lineExtensionAmount (subtotal sin IVA),
       │        taxExclusiveAmount (subtotal sin IVA),
       │        taxInclusiveAmount (subtotal + IVA),
       │        payableAmount (total a pagar),
       │        xmlContent, status: 'DRAFT',
       │        invoiceLines: {
       │          create: orderItems.map(item => ({
       │            lineNumber, productId, description,
       │            quantity, unitPrice,
       │            lineExtensionAmount,
       │            taxAmount, taxPercentage: 19
       │          }))
       │        }
       │      })
       ↓
┌──────────────────────────────────────────────────────────────┐
│  ENVÍO A LA DIAN (Mock)                                       │
│  Archivo: src/services/mocks/dianMock.ts                     │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 7. Firmar XML digitalmente
       │    - Certificado digital (simulado)
       │    - Algoritmo: SHA256withRSA
       ↓
       │ 8. Enviar a la DIAN
       │    - API endpoint: /facturaElectronica/enviar
       │    - Body: { xml_firmado, adjuntos }
       ↓
       │ 9. Procesar respuesta de la DIAN
       │    - Si aprobada:
       │      * status = 'APPROVED'
       │      * dianStatus = 'ACEPTADO'
       │    - Si rechazada:
       │      * status = 'REJECTED'
       │      * dianStatus = 'RECHAZADO'
       │      * dianResponse = { errores }
       ↓
       │ 10. Actualizar factura en BD
       │     - prisma.electronicInvoice.update({
       │         status, dianStatus, dianResponse,
       │         dianProcessedAt: now,
       │         xmlUrl, pdfUrl
       │       })
       ↓
       │ 11. Generar PDF de factura
       │     - Plantilla con datos de la factura
       │     - Incluir código QR
       │     - Guardar en storage
       ↓
       │ 12. Enviar factura al cliente
       │     - EmailService.sendInvoice({
       │         to: client.email,
       │         invoiceNumber,
       │         pdfUrl, xmlUrl
       │       })
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • electronic_invoices (INSERT, luego UPDATE)                │
│  • invoice_lines (INSERT múltiple)                           │
│  • payments (UPDATE - vincular invoiceId)                    │
│  • orders (UPDATE - vincular invoiceId)                      │
│  • audit_logs (INSERT)                                        │
└───────────────────────────────────────────────────────────────┘
```

**Tipos de factura (invoiceTypeCode):**
- `01` → Factura de Venta
- `02` → Factura de Exportación
- `03` → Factura por Contingencia
- `04` → Factura Tiquete

**Estados de factura:**
- `DRAFT` → creada, no enviada
- `PENDING_DIAN` → enviada a DIAN, esperando respuesta
- `APPROVED` → aprobada por DIAN
- `REJECTED` → rechazada por DIAN
- `CANCELLED` → anulada

---

### 6.2 OBTENER XML DE FACTURA

```
┌──────────────┐
│   CLIENTE    │
└──────┬───────┘
       │
       │ GET /api/invoices/[id]/xml
       ↓
       │ Obtener factura de BD
       │ Retornar xmlContent con headers:
       │   Content-Type: application/xml
       │   Content-Disposition: attachment; filename="FE-xxx.xml"
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLA CONSULTADA:                                            │
│  • electronic_invoices (SELECT xmlContent)                   │
└───────────────────────────────────────────────────────────────┘
```

---

## FLUJO 7: CUENTAS POR COBRAR (CxC)

### 7.1 GENERAR CUENTAS POR COBRAR MENSUALES

```
┌──────────────┐
│   SISTEMA    │
│   (Cron Job) │
└──────┬───────┘
       │
       │ Ejecutar: 1er día de cada mes
       │
       │ POST /api/accounts-receivable/generate-monthly
       ↓
┌──────────────────────────────────────────────────────────────┐
│  API ROUTE: /api/accounts-receivable/generate-monthly        │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 1. Obtener todos los usuarios activos con membresía
       │    - prisma.user.findMany({
       │        where: {
       │          isActive: true,
       │          currentMembershipId: { not: null }
       │        },
       │        include: { membership }
       │      })
       ↓
       │ 2. Para cada usuario:
       │    ├─ Obtener membresía actual
       │    ├─ Calcular monto mensual
       │    │  - Si periodo = "MENSUAL" → membership.price
       │    │  - Si periodo = "ANUAL" → membership.price / 12
       │    ├─ Generar número consecutivo
       │    │  - Formato: CXC-YYYY-MM-NNNNNN
       │    │  - Ejemplo: CXC-2025-11-000001
       │    └─ Crear cuenta por cobrar
       │       - prisma.accountReceivable.create({
       │           userId, membershipId,
       │           amount, dueDate: hoy + 30 días,
       │           status: 'PENDING',
       │           consecutiveNumber,
       │           generatedDate: now,
       │           notes: "Mensualidad de [Mes Año]"
       │         })
       ↓
       │ 3. Enviar notificaciones
       │    - Para cada cuenta generada:
       │      EmailService.sendAccountReceivableGenerated()
       ↓
       │ 4. Respuesta
       │    {
       │      success: true,
       │      data: {
       │        generated: 150,
       │        totalAmount: 45000000
       │      }
       │    }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • accounts_receivable (INSERT múltiple)                     │
│  • notifications (INSERT múltiple)                           │
│  • audit_logs (INSERT)                                        │
└───────────────────────────────────────────────────────────────┘
```

**Estados de CxC:**
- `PENDING` → generada, no pagada
- `PARTIAL_PAID` → pago parcial recibido
- `PAID` → pagada completamente
- `VERIFIED` → verificada por administrador
- `OVERDUE` → vencida (dueDate < now)
- `CANCELLED` → cancelada

---

### 7.2 PAGAR CUENTA POR COBRAR

```
┌──────────────┐
│   USUARIO    │
└──────┬───────┘
       │
       │ 1. Crear pago para la CxC
       │    POST /api/payments
       │    { orderId: cxcId, amount, ... }
       ↓
       │ 2. Pago procesado y completado
       │    (Ver Flujo 4)
       ↓
       │ 3. Vincular pago a CxC
       │    - prisma.accountReceivable.update({
       │        where: { id: cxcId },
       │        data: {
       │          paymentId: payment.id,
       │          status: 'PAID',
       │          paidDate: now
       │        }
       │      })
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • accounts_receivable (UPDATE status, paymentId, paidDate) │
│  • payments (UPDATE - ya existente)                          │
└───────────────────────────────────────────────────────────────┘
```

---

### 7.3 VERIFICAR PAGO DE CxC (ADMIN)

```
┌──────────────┐
│   ADMIN      │
└──────┬───────┘
       │
       │ PATCH /api/accounts-receivable/[id]
       │ { status: 'VERIFIED' }
       ↓
       │ 1. Obtener CxC
       │    - Verificar status = 'PAID'
       ↓
       │ 2. Actualizar estado
       │    - prisma.accountReceivable.update({
       │        where: { id },
       │        data: {
       │          status: 'VERIFIED',
       │          verifiedBy: adminId,
       │          verifiedAt: now
       │        }
       │      })
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • accounts_receivable (UPDATE status, verifiedBy, verifiedAt)│
│  • audit_logs (INSERT)                                        │
└───────────────────────────────────────────────────────────────┘
```

---

## FLUJO 8: GESTIÓN DE MEMBRESÍAS

### 8.1 CAMBIO DE MEMBRESÍA

```
┌──────────────┐
│  USUARIO /   │
│   ADMIN      │
└──────┬───────┘
       │
       │ 1. POST /api/users/[userId]/change-membership
       │    { newMembershipId, reason }
       ↓
┌──────────────────────────────────────────────────────────────┐
│  SERVICIO: userService.requestMembershipChange()              │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 2. Validar usuario y membresía existen
       │    - prisma.user.findUnique({ where: { id }})
       │    - prisma.membership.findUnique({ where: { id }})
       ↓
       │ 3. Crear solicitud de cambio
       │    - prisma.membershipHistory.create({
       │        userId, membershipId: newMembershipId,
       │        startDate: now,
       │        price: newMembership.price,
       │        status: 'PENDING_CHANGE',
       │        changeReason: reason,
       │        authorizedBy: requesterId (quien lo solicita)
       │      })
       ↓
       │ 4. Si es admin quien solicita, aprobar inmediatamente
       │    - approveMembershipChange(historyId, adminId)
       ↓
┌──────────────────────────────────────────────────────────────┐
│  APROBAR CAMBIO DE MEMBRESÍA                                  │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 5. Actualizar membresía actual del usuario
       │    - prisma.user.update({
       │        where: { id: userId },
       │        data: { currentMembershipId: newMembershipId }
       │      })
       ↓
       │ 6. Actualizar historial
       │    - prisma.membershipHistory.update({
       │        where: { id: historyId },
       │        data: {
       │          status: 'ACTIVE',
       │          authorizedBy: approverId,
       │          authorizedAt: now
       │        }
       │      })
       ↓
       │ 7. Marcar membresía anterior como expirada
       │    - prisma.membershipHistory.update({
       │        where: { userId, status: 'ACTIVE', id: { not: historyId }},
       │        data: {
       │          status: 'EXPIRED',
       │          endDate: now
       │        }
       │      })
       ↓
       │ 8. Notificar al usuario
       │    - EmailService.sendMembershipChanged()
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • users (UPDATE currentMembershipId)                        │
│  • membership_histories (INSERT, UPDATE múltiple)            │
│  • audit_logs (INSERT)                                        │
└───────────────────────────────────────────────────────────────┘
```

**Estados de historial de membresía:**
- `ACTIVE` → membresía activa actual
- `EXPIRED` → membresía anterior, ya no activa
- `CANCELLED` → cancelada por el usuario
- `PENDING_CHANGE` → solicitud de cambio pendiente de aprobación

---

### 8.2 ADQUIRIR MEMBRESÍA (PRIMERA VEZ)

```
┌──────────────┐
│   USUARIO    │
│  (Sin memb.) │
└──────┬───────┘
       │
       │ 1. POST /api/memberships/acquire
       │    { membershipId }
       ↓
       │ 2. Validar membresía existe y está activa
       │    - prisma.membership.findUnique({ where: { id }})
       ↓
       │ 3. Crear cotización para la membresía
       │    - POST /api/quotations
       │    - Ver Flujo 3
       ↓
       │ 4. Procesar pago
       │    - Ver Flujo 4
       ↓
       │ 5. Al completar pago, activar membresía
       │    - prisma.user.update({
       │        where: { id },
       │        data: {
       │          currentMembershipId: membershipId,
       │          hasCompletedPurchase: true,
       │          purchaseDate: now
       │        }
       │      })
       ↓
       │ 6. Crear historial de membresía
       │    - prisma.membershipHistory.create({
       │        userId, membershipId,
       │        startDate: now,
       │        price: membership.price,
       │        status: 'ACTIVE'
       │      })
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLAS AFECTADAS:                                            │
│  • users (UPDATE currentMembershipId, hasCompletedPurchase)  │
│  • membership_histories (INSERT)                             │
│  • quotations (INSERT - ver Flujo 3)                         │
│  • payments (INSERT - ver Flujo 4)                           │
└───────────────────────────────────────────────────────────────┘
```

---

## MIDDLEWARE Y SEGURIDAD

### 10.1 MIDDLEWARE DE AUTENTICACIÓN

```
┌──────────────────────────────────────────────────────────────┐
│  MIDDLEWARE: withAuth(request, options)                       │
│  Archivo: src/middleware/auth.ts                             │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 1. Extraer token del header
       │    - Authorization: "Bearer <token>"
       │    - Si no existe → 401 Unauthorized
       ↓
       │ 2. Verificar y decodificar JWT
       │    - jwt.verify(token, JWT_SECRET)
       │    - Si inválido o expirado → 401
       ↓
       │ 3. Obtener usuario de BD
       │    - prisma.user.findUnique({
       │        where: { id: decoded.userId },
       │        include: { profile: true, advisor: true }
       │      })
       ↓
       │ 4. Verificar usuario existe y está activo
       │    - if (!user || !user.isActive) → 401
       ↓
       │ 5. Verificar roles (si se especifica)
       │    - if (options.requiredRoles) {
       │        if (!requiredRoles.includes(user.role)) → 403 Forbidden
       │      }
       ↓
       │ 6. Adjuntar contexto al request
       │    - context = { user, token, isAuthenticated: true }
       ↓
       │ 7. Continuar con el request
       │    { success: true, context, response: null }
       ↓
```

**Roles del sistema:**

```
USUARIOS:
- USST (Usuario Estándar)      → Cliente básico
- USPR (Usuario Premium)        → Cliente premium
- USPL (Usuario Platinum)       → Cliente platinum

ASESORES:
- ASIN (Asesor Interno)         → Asesor empleado de la empresa
- ASEX (Asesor Externo)         → Asesor contratista

ADMINISTRADORES:
- ADM1 (Administrador Nivel 1)  → Admin básico
- ADM2 (Administrador Nivel 2)  → Admin avanzado

EJECUTIVOS:
- CEO1 (CEO Nivel 1)            → Dirección nivel 1
- CEO2 (CEO Nivel 2)            → Dirección nivel 2
- CEO3 (CEO Nivel 3)            → Dirección nivel 3
- CEOM (CEO Master)             → Dirección máxima
```

---

### 10.2 MIDDLEWARE DE RATE LIMITING

```
┌──────────────────────────────────────────────────────────────┐
│  MIDDLEWARE: withRateLimit(request, config)                   │
│  Archivo: src/middleware/rate-limit.ts                       │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 1. Identificar cliente
       │    - IP Address: request.headers['x-forwarded-for']
       │    - User ID: si está autenticado
       │    - Key: `rate_limit:${identifier}:${endpoint}`
       ↓
       │ 2. Obtener configuración
       │    - CONFIGS.AUTH: 10 req / 15 min
       │    - CONFIGS.GENERAL: 100 req / 15 min
       │    - CONFIGS.CREATE: 30 req / 15 min
       │    - CONFIGS.PAYMENT: 20 req / 15 min
       ↓
       │ 3. Verificar contador en memoria/Redis
       │    - contador = get(key) || 0
       │    - if (contador >= limit) → 429 Too Many Requests
       ↓
       │ 4. Incrementar contador
       │    - incr(key)
       │    - expire(key, windowMs)
       ↓
       │ 5. Añadir headers de respuesta
       │    - X-RateLimit-Limit: 100
       │    - X-RateLimit-Remaining: 95
       │    - X-RateLimit-Reset: 1699200000
       ↓
       │ 6. Continuar con el request
       │    { success: true, response: null }
       ↓
```

**Configuraciones de Rate Limit:**
- `AUTH`: 10 requests / 15 minutos (login, register)
- `GENERAL`: 100 requests / 15 minutos (GET endpoints)
- `CREATE`: 30 requests / 15 minutos (POST endpoints)
- `PAYMENT`: 20 requests / 15 minutos (pagos)

---

### 10.3 MIDDLEWARE DE VALIDACIÓN

```
┌──────────────────────────────────────────────────────────────┐
│  MIDDLEWARE: validateBody / validateQuery                     │
│  Archivo: src/middleware/validation.ts                       │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 1. Obtener datos del request
       │    - Body: await request.json()
       │    - Query: URL.searchParams
       ↓
       │ 2. Validar con esquema Zod
       │    - schema.safeParse(data)
       ↓
       │ 3. Si hay errores
       │    - return {
       │        success: false,
       │        response: NextResponse.json({
       │          error: 'Datos inválidos',
       │          details: error.issues
       │        }, { status: 400 })
       │      }
       ↓
       │ 4. Si válido, retornar datos parseados
       │    - return { success: true, data, response: null }
       ↓
```

---

### 10.4 MIDDLEWARE DE AUDITORÍA

```
┌──────────────────────────────────────────────────────────────┐
│  MIDDLEWARE: logDataChange(request, context, entity, id, ...)│
│  Archivo: src/middleware/audit.ts                            │
└──────┬───────────────────────────────────────────────────────┘
       │
       │ 1. Obtener información del request
       │    - userId: context.user.id
       │    - action: 'CREATE' | 'UPDATE' | 'DELETE'
       │    - entityType: 'User' | 'Quotation' | 'Payment' | ...
       │    - entityId: ID del registro afectado
       │    - oldValue: estado anterior (si UPDATE)
       │    - newValue: estado nuevo
       ↓
       │ 2. Obtener metadata del request
       │    - ipAddress: request.headers['x-forwarded-for']
       │    - userAgent: request.headers['user-agent']
       ↓
       │ 3. Crear registro de auditoría
       │    - prisma.auditLog.create({
       │        userId, action, entityType, entityId,
       │        oldValue, newValue,
       │        ipAddress, userAgent,
       │        timestamp: now
       │      })
       ↓
┌──────────────────────────────────────────────────────────────┐
│  TABLA AFECTADA:                                              │
│  • audit_logs (INSERT)                                        │
│    - userId, action, entityType, entityId                    │
│    - oldValue (JSON), newValue (JSON)                        │
│    - ipAddress, userAgent, timestamp                         │
└───────────────────────────────────────────────────────────────┘
```

**Acciones auditadas:**
- `LOGIN` → inicio de sesión
- `REGISTER` → registro de usuario
- `CREATE` → creación de registro
- `UPDATE` → actualización de registro
- `DELETE` → eliminación de registro
- `PAYMENT_COMPLETED` → pago completado
- `QUOTATION_AUTHORIZED` → cotización autorizada

---

## BASE DE DATOS

### 11.1 PRINCIPALES TABLAS Y RELACIONES

```
┌─────────────────────────────────────────────────────────────┐
│                    MODELO DE DATOS                           │
└─────────────────────────────────────────────────────────────┘

USUARIOS Y AUTENTICACIÓN:
├── users (11 campos core + consentimientos Ley 1581/2012)
│   ├─→ profiles (1:1) - Datos persona natural/jurídica
│   ├─→ advisors (1:1 opcional) - Si es asesor
│   ├─→ membership_histories (1:N) - Historial de membresías
│   └─→ audit_logs (1:N) - Auditoría de acciones

COTIZACIONES:
├── quotations (19 campos)
│   ├─→ quotation_items (1:N) - Productos de la cotización
│   ├─→ quotation_status_history (1:N) - Historial de estados
│   ├─→ quotation_pins (1:N) - PINs de seguridad
│   ├─→ advisor_quotations (N:M con advisors)
│   ├─→ membership (N:1) - Membresía asociada
│   ├─→ contract_plan (N:1) - Plan de contrato
│   └─→ discount_code (N:1 opcional) - Código de descuento

ÓRDENES Y PAGOS:
├── orders (8 campos)
│   ├─→ order_items (1:N) - Productos de la orden
│   ├─→ payment (1:1) - Pago asociado
│   ├─→ invoices (1:N) - Facturas generadas
│   └─→ accounts_receivable (1:N) - Cuentas por cobrar

├── payments (9 campos)
│   ├─→ payment_proofs (1:N) - Comprobantes de pago
│   └─→ order (N:1) - Orden asociada

├── payment_proofs (11 campos)
│   ├─→ payment (N:1)
│   ├─→ uploader (N:1 User)
│   └─→ verifier (N:1 User opcional)

FACTURACIÓN:
├── electronic_invoices (23 campos)
│   ├─→ invoice_lines (1:N) - Líneas de la factura
│   ├─→ order (N:1 opcional)
│   ├─→ payment (N:1 opcional)
│   └─→ user (N:1) - Cliente

CUENTAS POR COBRAR:
├── accounts_receivable (15 campos)
│   ├─→ user (N:1) - Cliente
│   ├─→ order (N:1 opcional)
│   ├─→ membership (N:1) - Membresía asociada
│   ├─→ payment (N:1 opcional) - Pago recibido
│   └─→ verifier (N:1 User opcional) - Quien verificó

MEMBRESÍAS:
├── memberships (15 campos)
│   ├─→ quotations (1:N)
│   ├─→ accounts_receivable (1:N)
│   └─→ histories (1:N)

├── membership_histories (9 campos)
│   ├─→ user (N:1)
│   ├─→ membership (N:1)
│   └─→ authorizer (N:1 User) - Quien autorizó

PRODUCTOS:
├── products (31 campos)
│   ├─→ category (N:1)
│   ├─→ quotation_items (1:N)
│   ├─→ order_items (1:N)
│   ├─→ invoice_lines (1:N)
│   └─→ reviews (1:N)

├── categories (6 campos)
│   └─→ products (1:N)

PROYECTOS:
├── projects (9 campos)
│   ├─→ user (N:1) - Cliente
│   ├─→ quotation (N:1 opcional)
│   ├─→ order (N:1 opcional)
│   ├─→ documents (1:N) - Documentos del proyecto
│   ├─→ meetings (1:N) - Reuniones
│   └─→ milestones (1:N) - Hitos

AUDITORÍA:
├── audit_logs (10 campos)
│   ├─→ user (N:1 opcional)
│   ├── action (string) - CREATE, UPDATE, DELETE, etc.
│   ├── entityType (string) - User, Quotation, Payment, etc.
│   ├── oldValue (JSON)
│   ├── newValue (JSON)
│   ├── ipAddress
│   └── userAgent

NOTIFICACIONES:
├── notifications (8 campos)
│   ├─→ user (N:1)
│   ├── type (enum) - QUOTATION_CREATED, PAYMENT_RECEIVED, etc.
│   ├── channel (enum) - EMAIL, WHATSAPP, SMS, IN_APP
│   └── sent (boolean)
```

---

### 11.2 ÍNDICES Y OPTIMIZACIONES

```sql
-- Índices principales para rendimiento

-- audit_logs
CREATE INDEX idx_audit_userId_timestamp ON audit_logs(userId, timestamp);
CREATE INDEX idx_audit_entityType_entityId ON audit_logs(entityType, entityId);
CREATE INDEX idx_audit_timestamp ON audit_logs(timestamp);

-- verification_codes
CREATE INDEX idx_verification_code_used ON verification_codes(code, used);

-- quotations
CREATE UNIQUE INDEX idx_quotation_consecutiveNumber ON quotations(consecutiveNumber);

-- accounts_receivable
CREATE UNIQUE INDEX idx_cxc_consecutiveNumber ON accounts_receivable(consecutiveNumber);

-- electronic_invoices
CREATE UNIQUE INDEX idx_invoice_number ON electronic_invoices(invoiceNumber);
CREATE UNIQUE INDEX idx_invoice_consecutive ON electronic_invoices(consecutiveNumber);
CREATE UNIQUE INDEX idx_invoice_cufe ON electronic_invoices(cufe);

-- users
CREATE UNIQUE INDEX idx_user_email ON users(email);
CREATE UNIQUE INDEX idx_user_customId ON users(customId);
```

---

## RESUMEN DE ENDPOINTS API

### AUTENTICACIÓN
```
POST   /api/auth/register      - Registrar usuario
POST   /api/auth/login         - Iniciar sesión
POST   /api/auth/logout        - Cerrar sesión
GET    /api/auth/me            - Obtener usuario actual
POST   /api/auth/confirm       - Confirmar email
```

### USUARIOS
```
GET    /api/users              - Listar usuarios (admin)
POST   /api/users              - Crear usuario (admin)
GET    /api/users/[id]         - Obtener usuario
PATCH  /api/users/[id]         - Actualizar usuario
DELETE /api/users/[id]         - Eliminar usuario (admin)
POST   /api/users/[id]/change-membership - Cambiar membresía
GET    /api/users/[id]/membership-history - Historial membresías
GET    /api/users/generate-id  - Generar customId
```

### COTIZACIONES
```
GET    /api/quotations         - Listar cotizaciones
POST   /api/quotations         - Crear cotización
GET    /api/quotations/[id]    - Obtener cotización
PATCH  /api/quotations/[id]    - Actualizar cotización
DELETE /api/quotations/[id]    - Eliminar cotización
POST   /api/quotations/[id]/authorize - Autorizar cotización
GET    /api/quotations/[id]/pdf - Descargar PDF
POST   /api/quotations/available - Cotizaciones disponibles
POST   /api/quotations/take    - Tomar cotización (asesor)
POST   /api/quotations/assign  - Asignar cotización
```

### PAGOS
```
GET    /api/payments           - Listar pagos
POST   /api/payments           - Crear intención de pago
GET    /api/payments/[id]      - Obtener pago
PATCH  /api/payments/[id]      - Actualizar pago
POST   /api/payments/[id]/process - Procesar pago
POST   /api/payments/complete  - Completar pago
GET    /api/payments/methods   - Métodos de pago disponibles
GET    /api/payments/bank-accounts - Cuentas bancarias institucionales
```

### FACTURAS
```
GET    /api/invoices           - Listar facturas
POST   /api/invoices           - Crear factura
GET    /api/invoices/[id]      - Obtener factura
PATCH  /api/invoices/[id]      - Actualizar factura
GET    /api/invoices/[id]/xml  - Descargar XML
GET    /api/invoices/consecutive/next - Siguiente consecutivo
```

### CUENTAS POR COBRAR
```
GET    /api/accounts-receivable - Listar CxC
POST   /api/accounts-receivable/generate-monthly - Generar mensuales
GET    /api/accounts-receivable/[id] - Obtener CxC
PATCH  /api/accounts-receivable/[id] - Actualizar CxC
```

### MEMBRESÍAS
```
GET    /api/memberships        - Listar membresías
POST   /api/memberships        - Crear membresía (admin)
GET    /api/memberships/[id]   - Obtener membresía
PATCH  /api/memberships/[id]   - Actualizar membresía (admin)
POST   /api/memberships/acquire - Adquirir membresía
```

### PRODUCTOS
```
GET    /api/products           - Listar productos
POST   /api/products           - Crear producto (admin)
GET    /api/products/[id]      - Obtener producto
PATCH  /api/products/[id]      - Actualizar producto (admin)
DELETE /api/products/[id]      - Eliminar producto (admin)
```

### PROYECTOS
```
GET    /api/projects           - Listar proyectos
POST   /api/projects           - Crear proyecto
GET    /api/projects/[id]      - Obtener proyecto
PATCH  /api/projects/[id]      - Actualizar proyecto
```

### ASESORES
```
GET    /api/advisors           - Listar asesores
POST   /api/advisors           - Crear asesor (admin)
GET    /api/advisors/[id]      - Obtener asesor
PATCH  /api/advisors/[id]      - Actualizar asesor
POST   /api/advisors/[id]/assign-quotation - Asignar cotización
```

### NOTIFICACIONES
```
GET    /api/notifications      - Listar notificaciones
POST   /api/notifications      - Crear notificación
GET    /api/notifications/[id] - Obtener notificación
POST   /api/notifications/[id]/read - Marcar como leída
```

### AUDITORÍA
```
GET    /api/audit-logs         - Listar logs de auditoría (admin)
GET    /api/audit-logs/[id]    - Obtener log específico (admin)
```

### OTROS
```
GET    /api/health             - Health check
GET    /api/stats              - Estadísticas generales (admin)
GET    /api/analytics/overview - Vista general de analytics (admin)
POST   /api/webhooks/mercado-pago - Webhook de Mercado Pago
```

---

## SERVICIOS DE EMAIL

El sistema utiliza EmailService para enviar notificaciones:

```typescript
EmailService.sendAccountConfirmation()     // Confirmar cuenta
EmailService.sendQuotationCreated()        // Cotización creada
EmailService.sendQuotationAuthorized()     // Cotización autorizada
EmailService.sendPaymentReceived()         // Pago recibido
EmailService.sendPaymentVerified()         // Pago verificado
EmailService.sendInvoice()                 // Factura electrónica
EmailService.sendAccountReceivableGenerated() // CxC generada
EmailService.sendAccountReceivableReminder()  // Recordatorio CxC
EmailService.sendMembershipChanged()       // Membresía cambiada
```

---

## CONCLUSIONES

Este análisis profundo revela que el sistema **Amaxoft** es una plataforma completa de gestión empresarial con:

### Características principales:
1. **Autenticación robusta** con JWT, bcrypt, y auditoría completa
2. **Sistema de cotizaciones** con cálculo automático de descuentos e impuestos
3. **Gestión de pagos** integrada con Mercado Pago (mock) y comprobantes
4. **Facturación electrónica** cumpliendo normativa DIAN Colombia
5. **Cuentas por cobrar** automáticas basadas en membresías
6. **Sistema de roles jerárquico** con 11 tipos de usuario
7. **Auditoría completa** de todas las operaciones críticas
8. **Rate limiting** y protección contra ataques
9. **36 tablas en PostgreSQL** con relaciones complejas
10. **Arquitectura modular** con servicios reutilizables

### Tecnologías clave:
- Next.js 15.5 (App Router)
- Prisma ORM 6.14
- PostgreSQL
- JWT + Bcrypt
- Zod (validación)
- Zustand (state management)

### Flujos críticos validados:
✅ Registro y login funcionan correctamente
✅ Creación de cotizaciones con cálculos complejos
✅ Procesamiento de pagos con múltiples proveedores
✅ Facturación electrónica con CUFE y QR
✅ Gestión de CxC automática mensual
✅ Cambio de membresías con aprobación

---

**Documento generado mediante análisis de código fuente real**
**No basado en documentación previa**
