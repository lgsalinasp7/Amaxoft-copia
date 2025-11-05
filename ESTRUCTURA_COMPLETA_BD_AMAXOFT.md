# Estructura Completa de Base de Datos - Sistema Amaxoft Admin

## Diagrama de Relaciones

```mermaid
erDiagram
    %% === NÚCLEO DE USUARIOS ===
    User {
        string id PK
        string email UK
        string name
        string password
        enum role
        string customId UK
        boolean isActive
        datetime emailVerified
        string image
        string profilePhoto
        string companyName
        string currentMembershipId
        boolean hasCompletedPurchase
        datetime purchaseDate
        string membershipId
        boolean acceptedDataPolicy
        boolean acceptedTerms
        boolean acceptedMarketing
        datetime dataConsentDate
        datetime termsConsentDate
        datetime createdAt
        datetime updatedAt
    }

    Profile {
        string id PK
        string userId FK UK
        enum userType
        string email
        string phone
        string address
        string city
        string department
        string fullName
        enum documentType
        string documentNumber
        enum taxRegime
        string rutNumber
        string companyName
        string nit
        enum companyTaxRegime
        string legalRepresentativeName
        string legalRepresentativeDocument
        datetime createdAt
        datetime updatedAt
    }

    Address {
        string id PK
        string userId FK
        string street
        string city
        string state
        string postalCode
        string country
        boolean isDefault
        datetime createdAt
        datetime updatedAt
    }

    UserIdSequence {
        string id PK
        string rolePrefix UK
        int lastNumber
        datetime updatedAt
    }

    %% === SISTEMA DE PRODUCTOS ===
    Category {
        string id PK
        string name UK
        string description
        string image
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    Product {
        string id PK
        string name
        string sku UK
        string categoryId FK
        float price
        string images
        string description
        float basePrice
        string imageThumbnail
        string cardFeatures
        string primaryColor
        string gradientStart
        string gradientEnd
        string cardBackgroundStyle
        string modalTitle
        string modalDescription
        string modalDetailedFeatures
        string modalBenefits
        string modalImageLarge
        string modalImageGallery
        boolean pdfEnabled
        string pdfType
        string pdfCanvaPages
        string pdfTemplate
        string pdfSections
        string pdfCustomContent
        int stock
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    Review {
        string id PK
        string userId FK
        string productId FK
        int rating
        string comment
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    %% === SISTEMA DE MEMBRESÍAS ===
    Membership {
        string id PK
        string name UK
        decimal price
        string period
        int discount
        string[] features
        string color
        string bgGradient
        boolean popular
        string imageThumbnail
        string modalTitle
        string modalDescription
        string modalDetailedFeatures
        string modalBenefits
        string modalImage
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    MembershipHistory {
        string id PK
        string userId FK
        string membershipId FK
        datetime startDate
        datetime endDate
        decimal price
        enum status
        string changeReason
        string authorizedBy FK
        datetime authorizedAt
        datetime createdAt
        datetime updatedAt
    }

    ContractPlan {
        string id PK
        string name UK
        int duration
        int discount
        string description
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    %% === SISTEMA DE COTIZACIONES ===
    Quotation {
        string id PK
        string userId FK
        string membershipId FK
        string contractPlanId FK
        decimal subtotal
        decimal membershipDiscount
        decimal contractDiscount
        decimal totalDiscount
        decimal finalTotal
        enum status
        datetime validity
        string clientName
        string clientEmail
        string clientPhone
        string clientCompany
        string consecutiveNumber UK
        string discountCodeId FK
        string dismissalReason
        string reopenedBy FK
        datetime reopenedAt
        string authorizedBy FK
        datetime authorizedAt
        datetime paidAt
        datetime createdAt
        datetime updatedAt
    }

    QuotationItem {
        string id PK
        string quotationId FK
        string productId FK
        int quantity
        decimal unitPrice
        decimal totalPrice
        datetime createdAt
    }

    QuotationStatusHistory {
        string id PK
        string quotationId FK
        enum status
        string changedBy FK
        string reason
        datetime changedAt
    }

    QuotationPin {
        string id PK
        string quotationId FK
        string pin
        datetime expiresAt
        int attempts
        int maxAttempts
        boolean isBlocked
        datetime blockedUntil
        string createdBy FK
        datetime createdAt
    }

    %% === SISTEMA DE ASESORES ===
    Advisor {
        string id PK
        string userId FK UK
        string customId UK
        enum advisorType
        string[] specialization
        string region
        string[] territory
        decimal commissionRate
        boolean isActive
        datetime hireDate
        datetime terminationDate
        decimal performanceScore
        string notes
        datetime createdAt
        datetime updatedAt
    }

    AdvisorQuotation {
        string id PK
        string advisorId FK
        string quotationId FK
        datetime assignedAt
        string assignedBy FK
        string status
        string notes
        datetime timerExpiresAt
    }

    %% === SISTEMA DE ÓRDENES ===
    Order {
        string id PK
        string userId FK
        string addressId FK
        enum status
        decimal total
        enum paymentStatus
        enum paymentMethod
        string notes
        datetime createdAt
        datetime updatedAt
    }

    OrderItem {
        string id PK
        string orderId FK
        string productId FK
        int quantity
        decimal price
        datetime createdAt
    }

    OrderStatusHistory {
        string id PK
        string orderId FK
        enum status
        string changedBy FK
        string reason
        datetime createdAt
    }

    %% === SISTEMA DE PAGOS ===
    Payment {
        string id PK
        string orderId FK UK
        decimal amount
        string currency
        enum status
        enum provider
        string transactionId
        json metadata
        datetime createdAt
        datetime updatedAt
    }

    PaymentProof {
        string id PK
        string paymentId FK
        string fileUrl
        string fileName
        string fileType
        int fileSize
        string uploadedBy FK
        datetime uploadedAt
        enum status
        string verifiedBy FK
        datetime verifiedAt
        string rejectionReason
        datetime createdAt
    }

    AccountReceivable {
        string id PK
        string userId FK
        string orderId FK
        string membershipId FK
        decimal amount
        datetime dueDate
        enum status
        datetime generatedDate
        datetime paidDate
        string paymentId FK
        string verifiedBy FK
        datetime verifiedAt
        string consecutiveNumber UK
        string notes
        datetime createdAt
        datetime updatedAt
    }

    %% === FACTURACIÓN ELECTRÓNICA ===
    ElectronicInvoice {
        string id PK
        string invoiceNumber UK
        int consecutiveNumber UK
        string cufe UK
        string qrCode
        datetime issueDate
        datetime dueDate
        string orderId FK
        string paymentId FK
        string userId FK
        string invoiceTypeCode
        string documentCurrencyCode
        decimal lineExtensionAmount
        decimal taxExclusiveAmount
        decimal taxInclusiveAmount
        decimal payableAmount
        string xmlContent
        string xmlUrl
        string pdfUrl
        enum status
        string dianStatus
        json dianResponse
        datetime dianProcessedAt
        string notes
        datetime createdAt
        datetime updatedAt
    }

    InvoiceLine {
        string id PK
        string invoiceId FK
        int lineNumber
        string productId FK
        string description
        decimal quantity
        decimal unitPrice
        decimal lineExtensionAmount
        decimal taxAmount
        decimal taxPercentage
    }

    BankAccountConfig {
        string id PK
        string bankName
        string accountType
        string accountNumber
        string accountHolder
        string identificationType
        string identificationNumber
        boolean isActive
        int displayOrder
        datetime createdAt
        datetime updatedAt
    }

    %% === GESTIÓN DE PROYECTOS ===
    Project {
        string id PK
        string userId FK
        string quotationId FK
        string orderId FK
        string name
        string description
        enum status
        datetime startDate
        datetime endDate
        datetime createdAt
        datetime updatedAt
    }

    ProjectMilestone {
        string id PK
        string projectId FK
        string name
        string description
        enum status
        datetime dueDate
        datetime completedAt
        datetime createdAt
        datetime updatedAt
    }

    Meeting {
        string id PK
        string projectId FK
        string title
        string description
        datetime scheduledAt
        int duration
        enum status
        string meetingUrl
        string notes
        datetime createdAt
        datetime updatedAt
    }

    Document {
        string id PK
        string projectId FK
        string name
        enum type
        string url
        int size
        enum documentCategory
        enum status
        string verifiedBy FK
        datetime verifiedAt
        string rejectionReason
        datetime expirationDate
        datetime createdAt
    }

    Contract {
        string id PK
        string quotationId FK
        string orderId FK
        enum status
        string content
        datetime signedAt
        datetime createdAt
        datetime updatedAt
    }

    %% === SISTEMA DE DESCUENTOS ===
    DiscountCode {
        string id PK
        string code UK
        string description
        enum discountType
        decimal discountValue
        datetime validFrom
        datetime validUntil
        int usageLimit
        int timesUsed
        boolean isActive
        string createdBy FK
        string authorizedBy FK
        datetime authorizedAt
        string financialApproval
        datetime createdAt
        datetime updatedAt
    }

    %% === CARRITO DE COMPRAS ===
    Cart {
        string id PK
        string userId FK UK
        datetime createdAt
        datetime updatedAt
    }

    CartItem {
        string id PK
        string cartId FK
        string productId FK
        int quantity
        datetime createdAt
    }

    %% === SISTEMA DE NOTIFICACIONES ===
    Notification {
        string id PK
        string userId FK
        enum type
        string title
        string message
        enum channel
        boolean sent
        datetime sentAt
        datetime createdAt
    }

    VerificationCode {
        string id PK
        string userId FK
        string code UK
        string purpose
        datetime expiresAt
        boolean used
        enum sentVia
        int attempts
        int maxAttempts
        datetime verifiedAt
        string ipAddress
        datetime createdAt
    }

    %% === AUDITORÍA ===
    AuditLog {
        string id PK
        string userId FK
        string action
        string entityType
        string entityId
        json oldValue
        json newValue
        string ipAddress
        string userAgent
        json metadata
        datetime timestamp
    }

    %% === RELACIONES PRINCIPALES ===
    
    %% Usuario y Perfil
    User ||--o| Profile : "tiene"
    User ||--o{ Address : "tiene"
    User ||--o| Advisor : "es"
    User ||--o| Cart : "tiene"
    
    %% Usuario y Negocio
    User ||--o{ Order : "realiza"
    User ||--o{ Quotation : "solicita"
    User ||--o{ Project : "posee"
    User ||--o{ Review : "escribe"
    User ||--o{ Notification : "recibe"
    User ||--o{ AuditLog : "genera"
    User ||--o{ VerificationCode : "tiene"
    
    %% Productos
    Category ||--o{ Product : "contiene"
    Product ||--o{ Review : "tiene"
    Product ||--o{ CartItem : "en"
    Product ||--o{ OrderItem : "en"
    Product ||--o{ QuotationItem : "en"
    Product ||--o{ InvoiceLine : "en"
    
    %% Membresías
    Membership ||--o{ MembershipHistory : "tiene historial"
    Membership ||--o{ AccountReceivable : "genera"
    Membership ||--o{ Quotation : "incluye"
    
    MembershipHistory }o--|| User : "pertenece a"
    MembershipHistory }o--o| User : "autorizada por"
    
    %% Cotizaciones
    Quotation }o--|| User : "solicitada por"
    Quotation }o--|| Membership : "incluye"
    Quotation }o--|| ContractPlan : "usa plan"
    Quotation }o--o| DiscountCode : "aplica"
    Quotation ||--o{ QuotationItem : "contiene"
    Quotation ||--o{ QuotationStatusHistory : "tiene historial"
    Quotation ||--o{ QuotationPin : "tiene PIN"
    Quotation ||--o{ AdvisorQuotation : "asignada a"
    Quotation ||--o{ Project : "genera"
    Quotation ||--o{ Contract : "tiene contrato"
    
    QuotationItem }o--|| Product : "incluye"
    
    %% Asesores
    Advisor }o--|| User : "es usuario"
    Advisor ||--o{ AdvisorQuotation : "tiene asignaciones"
    
    AdvisorQuotation }o--o| User : "asignada por"
    
    %% Órdenes
    Order }o--|| User : "realizada por"
    Order }o--|| Address : "envía a"
    Order ||--o| Payment : "tiene pago"
    Order ||--o{ OrderItem : "contiene"
    Order ||--o{ OrderStatusHistory : "tiene historial"
    Order ||--o{ AccountReceivable : "genera"
    Order ||--o{ ElectronicInvoice : "facturada"
    Order ||--o{ Project : "genera"
    
    OrderItem }o--|| Product : "incluye"
    
    %% Pagos
    Payment ||--o{ PaymentProof : "tiene comprobantes"
    Payment ||--o{ AccountReceivable : "paga"
    Payment ||--o{ ElectronicInvoice : "facturado"
    
    PaymentProof }o--|| User : "subido por"
    PaymentProof }o--o| User : "verificado por"
    
    %% Cuentas por Cobrar
    AccountReceivable }o--|| User : "debe"
    AccountReceivable }o--|| Membership : "por membresía"
    AccountReceivable }o--o| Order : "por orden"
    AccountReceivable }o--o| Payment : "pagado con"
    AccountReceivable }o--o| User : "verificado por"
    
    %% Facturación
    ElectronicInvoice }o--|| User : "emitida para"
    ElectronicInvoice }o--o| Order : "por orden"
    ElectronicInvoice }o--o| Payment : "por pago"
    ElectronicInvoice ||--o{ InvoiceLine : "contiene líneas"
    
    InvoiceLine }o--o| Product : "incluye"
    
    %% Proyectos
    Project }o--|| User : "pertenece a"
    Project }o--o| Quotation : "generado por"
    Project }o--o| Order : "generado por"
    Project ||--o{ ProjectMilestone : "tiene hitos"
    Project ||--o{ Meeting : "tiene reuniones"
    Project ||--o{ Document : "tiene documentos"
    
    ProjectMilestone }o--|| Project : "pertenece a"
    Meeting }o--|| Project : "pertenece a"
    Document }o--|| Project : "pertenece a"
    Document }o--o| User : "verificado por"
    
    %% Contratos
    Contract }o--|| Quotation : "basado en"
    
    %% Descuentos
    DiscountCode }o--|| User : "creado por"
    DiscountCode }o--|| User : "autorizado por"
    DiscountCode ||--o{ Quotation : "aplicado en"
    
    %% Carrito
    Cart }o--|| User : "pertenece a"
    Cart ||--o{ CartItem : "contiene"
    
    CartItem }o--|| Product : "incluye"
    
    %% Notificaciones
    Notification }o--|| User : "enviada a"
    VerificationCode }o--|| User : "pertenece a"
    
    %% Auditoría
    AuditLog }o--o| User : "generada por"
```

## Resumen de Relaciones por Tabla

### **Tablas con Más Relaciones (Núcleo del Sistema)**

1. **User** (15 relaciones)
   - Relaciones directas: Profile, Address, Advisor, Cart, Order, Quotation, Project, Review, Notification, AuditLog, VerificationCode
   - Relaciones indirectas: PaymentProof (2), AccountReceivable, MembershipHistory, DiscountCode (2), AdvisorQuotation

2. **Quotation** (8 relaciones)
   - User, Membership, ContractPlan, DiscountCode, QuotationItem, QuotationStatusHistory, QuotationPin, AdvisorQuotation, Project, Contract

3. **Product** (5 relaciones)
   - Category, Review, CartItem, OrderItem, QuotationItem, InvoiceLine

4. **Order** (7 relaciones)
   - User, Address, Payment, OrderItem, OrderStatusHistory, AccountReceivable, ElectronicInvoice, Project

5. **Project** (6 relaciones)
   - User, Quotation, Order, ProjectMilestone, Meeting, Document

### **Patrones de Relaciones**

#### **1. Relaciones 1:1**
- User ↔ Profile
- User ↔ Advisor  
- User ↔ Cart
- Order ↔ Payment

#### **2. Relaciones 1:N (Uno a Muchos)**
- User → Address, Order, Quotation, Project, Review, Notification, AuditLog, VerificationCode
- Category → Product
- Membership → MembershipHistory, AccountReceivable, Quotation
- Quotation → QuotationItem, QuotationStatusHistory, QuotationPin, AdvisorQuotation, Project, Contract
- Order → OrderItem, OrderStatusHistory, AccountReceivable, ElectronicInvoice, Project
- Payment → PaymentProof, AccountReceivable, ElectronicInvoice
- Project → ProjectMilestone, Meeting, Document

#### **3. Relaciones N:N (Muchos a Muchos)**
- User ↔ Product (a través de Review, CartItem, OrderItem, QuotationItem)
- Advisor ↔ Quotation (a través de AdvisorQuotation)

#### **4. Relaciones de Cascada (Cascade Delete)**
- Profile, Address, OrderItem, PaymentProof, ProjectMilestone, Meeting, Document, Cart, CartItem, QuotationItem, QuotationStatusHistory, QuotationPin, OrderStatusHistory, InvoiceLine

#### **5. Restricciones Únicas**
- QuotationItem: `@@unique([userId, productId])`
- Review: `@@unique([userId, productId])`
- AdvisorQuotation: `@@unique([advisorId, quotationId])`

#### **6. Índices de Optimización**
- AuditLog: `@@index([userId, timestamp])`, `@@index([entityType, entityId])`, `@@index([timestamp])`
- VerificationCode: `@@index([code, used])`

Esta estructura permite un sistema robusto con integridad referencial completa, auditoría exhaustiva y gestión eficiente de todos los procesos de negocio del sistema Amaxoft Admin.
