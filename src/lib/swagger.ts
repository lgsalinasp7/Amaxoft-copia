import swaggerJSDoc from "swagger-jsdoc";
import path from "path";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "AMAXOFT API",
      version: "1.0.0",
      description: "API REST para el sistema de gestión empresarial AMAXOFT",
      contact: {
        name: "AMAXOFT",
        email: "info@amaxoft.com",
        url: "https://amaxoft.com",
      },
      license: {
        name: "MIT",
        url: "https://opensource.org/licenses/MIT",
      },
    },
    servers: [
      {
        url: process.env.VERCEL_URL
          ? `https://${process.env.VERCEL_URL}`
          : process.env.NODE_ENV === "production"
            ? "https://amaxoft-admin-amaxofts-projects.vercel.app"
            : "http://localhost:3000",
        description:
          process.env.NODE_ENV === "production"
            ? "Servidor de producción Vercel"
            : "Servidor de desarrollo",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Token JWT obtenido del endpoint de autenticación",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "string", description: "ID único del usuario" },
            email: { type: "string", format: "email", description: "Email del usuario" },
            name: { type: "string", description: "Nombre del usuario" },
            role: {
              type: "string",
              enum: [
                "USST",
                "USPR",
                "USPL",
                "ASIN",
                "ASEX",
                "ADM1",
                "ADM2",
                "CEO1",
                "CEO2",
                "CEO3",
                "CEOM",
              ],
              description: "Rol del usuario en el sistema",
            },
            customId: { type: "string", description: "ID alfanumérico personalizado" },
            currentMembershipId: { type: "string", description: "ID de la membresía actual" },
            companyName: { type: "string", description: "Nombre de la empresa" },
            profilePhoto: {
              type: "string",
              format: "uri",
              description: "URL de la foto de perfil",
            },
            isActive: { type: "boolean", description: "Estado activo del usuario" },
            createdAt: { type: "string", format: "date-time", description: "Fecha de creación" },
            updatedAt: {
              type: "string",
              format: "date-time",
              description: "Fecha de actualización",
            },
          },
        },
        Quotation: {
          type: "object",
          properties: {
            id: { type: "string", description: "ID único de la cotización" },
            consecutiveNumber: {
              type: "string",
              description: "Número consecutivo de la cotización",
            },
            userId: { type: "string", description: "ID del usuario" },
            membershipId: { type: "string", description: "ID de la membresía" },
            contractPlanId: { type: "string", description: "ID del plan de contrato" },
            subtotal: { type: "number", description: "Subtotal de la cotización" },
            membershipDiscount: { type: "number", description: "Descuento por membresía" },
            contractDiscount: { type: "number", description: "Descuento por plan de contrato" },
            totalDiscount: { type: "number", description: "Descuento total" },
            finalTotal: { type: "number", description: "Total final" },
            status: {
              type: "string",
              enum: [
                "OPEN",
                "CLOSED",
                "DISMISSED",
                "PENDING_AUTHORIZATION",
                "AUTHORIZED",
                "PAID",
                "DOCUMENTATION",
                "VALIDATION",
                "PROJECT_GENERATION",
              ],
              description: "Estado de la cotización",
            },
            validity: { type: "string", format: "date-time", description: "Fecha de validez" },
            clientName: { type: "string", description: "Nombre del cliente" },
            clientEmail: { type: "string", format: "email", description: "Email del cliente" },
            clientPhone: { type: "string", description: "Teléfono del cliente" },
            clientCompany: { type: "string", description: "Empresa del cliente" },
            createdAt: { type: "string", format: "date-time", description: "Fecha de creación" },
            updatedAt: {
              type: "string",
              format: "date-time",
              description: "Fecha de actualización",
            },
          },
        },
        Payment: {
          type: "object",
          properties: {
            id: { type: "string", description: "ID único del pago" },
            orderId: { type: "string", description: "ID de la orden" },
            amount: { type: "number", description: "Monto del pago" },
            currency: { type: "string", description: "Moneda del pago" },
            status: {
              type: "string",
              enum: ["PENDING", "COMPLETED", "FAILED", "REFUNDED"],
              description: "Estado del pago",
            },
            provider: {
              type: "string",
              enum: ["MERCADOPAGO", "BANK_TRANSFER", "CASH"],
              description: "Proveedor de pago",
            },
            transactionId: { type: "string", description: "ID de transacción del proveedor" },
            createdAt: { type: "string", format: "date-time", description: "Fecha de creación" },
            updatedAt: {
              type: "string",
              format: "date-time",
              description: "Fecha de actualización",
            },
          },
        },
        DiscountCode: {
          type: "object",
          properties: {
            id: { type: "string", description: "ID único del código de descuento" },
            code: { type: "string", description: "Código de descuento" },
            description: { type: "string", description: "Descripción del código" },
            discountType: {
              type: "string",
              enum: ["PERCENTAGE", "FIXED_AMOUNT"],
              description: "Tipo de descuento",
            },
            discountValue: { type: "number", description: "Valor del descuento" },
            validFrom: {
              type: "string",
              format: "date-time",
              description: "Fecha de inicio de validez",
            },
            validUntil: {
              type: "string",
              format: "date-time",
              description: "Fecha de fin de validez",
            },
            usageLimit: { type: "number", description: "Límite de uso" },
            timesUsed: { type: "number", description: "Veces usado" },
            isActive: { type: "boolean", description: "Estado activo" },
            createdAt: { type: "string", format: "date-time", description: "Fecha de creación" },
          },
        },
        AccountReceivable: {
          type: "object",
          properties: {
            id: { type: "string", description: "ID único de la CxC" },
            consecutiveNumber: { type: "string", description: "Número consecutivo" },
            userId: { type: "string", description: "ID del usuario" },
            membershipId: { type: "string", description: "ID de la membresía" },
            amount: { type: "number", description: "Monto a cobrar" },
            dueDate: { type: "string", format: "date-time", description: "Fecha de vencimiento" },
            status: {
              type: "string",
              enum: ["PENDING", "PAID", "VERIFIED", "CANCELLED"],
              description: "Estado de la CxC",
            },
            generatedDate: {
              type: "string",
              format: "date-time",
              description: "Fecha de generación",
            },
            paidDate: { type: "string", format: "date-time", description: "Fecha de pago" },
            createdAt: { type: "string", format: "date-time", description: "Fecha de creación" },
          },
        },
        ElectronicInvoice: {
          type: "object",
          properties: {
            id: { type: "string", description: "ID único de la factura" },
            invoiceNumber: { type: "string", description: "Número de factura" },
            consecutiveNumber: { type: "number", description: "Número consecutivo" },
            cufe: { type: "string", description: "CUFE de la factura" },
            qrCode: { type: "string", description: "Código QR" },
            issueDate: { type: "string", format: "date-time", description: "Fecha de emisión" },
            dueDate: { type: "string", format: "date-time", description: "Fecha de vencimiento" },
            lineExtensionAmount: { type: "number", description: "Monto sin impuestos" },
            taxExclusiveAmount: { type: "number", description: "Monto exclusivo de impuestos" },
            taxInclusiveAmount: { type: "number", description: "Monto incluyendo impuestos" },
            payableAmount: { type: "number", description: "Monto a pagar" },
            status: {
              type: "string",
              enum: ["DRAFT", "APPROVED", "REJECTED", "PENDING_DIAN", "CANCELLED"],
              description: "Estado de la factura",
            },
            dianStatus: { type: "string", description: "Estado en DIAN" },
            createdAt: { type: "string", format: "date-time", description: "Fecha de creación" },
          },
        },
        Advisor: {
          type: "object",
          properties: {
            id: { type: "string", description: "ID único del asesor" },
            customId: { type: "string", description: "ID alfanumérico del asesor" },
            advisorType: {
              type: "string",
              enum: ["INTERNAL", "EXTERNAL"],
              description: "Tipo de asesor",
            },
            specialization: {
              type: "array",
              items: { type: "string" },
              description: "Especializaciones del asesor",
            },
            region: { type: "string", description: "Región del asesor" },
            territory: {
              type: "array",
              items: { type: "string" },
              description: "Territorio del asesor",
            },
            commissionRate: { type: "number", description: "Tasa de comisión" },
            isActive: { type: "boolean", description: "Estado activo" },
            hireDate: { type: "string", format: "date-time", description: "Fecha de contratación" },
            performanceScore: { type: "number", description: "Puntuación de rendimiento" },
          },
        },
        Project: {
          type: "object",
          properties: {
            id: { type: "string", description: "ID único del proyecto" },
            userId: { type: "string", description: "ID del usuario" },
            quotationId: { type: "string", description: "ID de la cotización" },
            orderId: { type: "string", description: "ID de la orden" },
            name: { type: "string", description: "Nombre del proyecto" },
            description: { type: "string", description: "Descripción del proyecto" },
            status: {
              type: "string",
              enum: ["PLANNING", "IN_PROGRESS", "COMPLETED", "CANCELLED"],
              description: "Estado del proyecto",
            },
            startDate: { type: "string", format: "date-time", description: "Fecha de inicio" },
            endDate: { type: "string", format: "date-time", description: "Fecha de fin" },
            createdAt: { type: "string", format: "date-time", description: "Fecha de creación" },
          },
        },
        Notification: {
          type: "object",
          properties: {
            id: { type: "string", description: "ID único de la notificación" },
            userId: { type: "string", description: "ID del usuario" },
            type: {
              type: "string",
              enum: [
                "GENERAL",
                "QUOTATION_CREATED",
                "QUOTATION_APPROVED",
                "PAYMENT_RECEIVED",
                "PROJECT_STARTED",
                "MEMBERSHIP_EXPIRING",
              ],
              description: "Tipo de notificación",
            },
            title: { type: "string", description: "Título de la notificación" },
            message: { type: "string", description: "Mensaje de la notificación" },
            channel: {
              type: "string",
              enum: ["EMAIL", "SMS", "WHATSAPP", "IN_APP"],
              description: "Canal de notificación",
            },
            sent: { type: "boolean", description: "Estado de envío" },
            read: { type: "boolean", description: "Estado de lectura" },
            createdAt: { type: "string", format: "date-time", description: "Fecha de creación" },
          },
        },
        Error: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            error: { type: "string", description: "Mensaje de error" },
            code: { type: "string", description: "Código de error" },
            details: {
              type: "array",
              items: { type: "object" },
              description: "Detalles del error",
            },
          },
        },
        Success: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            data: { type: "object", description: "Datos de respuesta" },
            message: { type: "string", description: "Mensaje de éxito" },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: [
    // Patrones para desarrollo local y Vercel
    "./src/app/api/**/*.ts",
    "./src/app/api/**/route.ts",
    // Patrones alternativos para diferentes entornos
    path.join(process.cwd(), "src", "app", "api", "**", "*.ts"),
    path.join(process.cwd(), "src", "app", "api", "**", "route.ts"),
  ],
};

export const swaggerSpec = swaggerJSDoc(options);
