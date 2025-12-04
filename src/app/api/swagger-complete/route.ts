import { NextRequest, NextResponse } from "next/server";
import { vercelConfig } from "@/lib/vercel-config";

// GET /api/swagger-complete - Swagger con TODOS los endpoints reales
export async function GET(request: NextRequest) {
  try {
    const baseUrl = vercelConfig.getBaseUrl();

    // Especificación completa de Swagger con TODOS los endpoints
    const swaggerSpec = {
      openapi: "3.0.0",
      info: {
        title: "AMAXOFT API - Completa",
        version: "1.0.0",
        description:
          "API REST completa para el sistema de gestión empresarial AMAXOFT - Todos los endpoints documentados",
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
          url: baseUrl,
          description:
            process.env.NODE_ENV === "production"
              ? "Servidor de producción Vercel"
              : "Servidor de desarrollo",
        },
      ],
      paths: {
        // ===========================================
        // HEALTH & DEBUG ENDPOINTS
        // ===========================================
        "/api/health": {
          get: {
            summary: "Health Check",
            description: "Verificar el estado del servidor",
            tags: ["Health"],
            responses: {
              "200": {
                description: "Servidor funcionando correctamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string", example: "Servidor funcionando" },
                        timestamp: { type: "string", format: "date-time" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/health-detailed": {
          get: {
            summary: "Health Check Detallado",
            description: "Diagnóstico completo del sistema",
            tags: ["Health"],
            responses: {
              "200": {
                description: "Diagnóstico completo del sistema",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        timestamp: { type: "string", format: "date-time" },
                        environment: { type: "string" },
                        baseUrl: { type: "string" },
                        status: { type: "string" },
                        services: { type: "object" },
                        system: { type: "object" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/debug-swagger": {
          get: {
            summary: "Debug Swagger",
            description: "Información de diagnóstico para Swagger",
            tags: ["Debug"],
            responses: {
              "200": {
                description: "Información de diagnóstico",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        timestamp: { type: "string", format: "date-time" },
                        environment: { type: "string" },
                        vercel: { type: "object" },
                        baseUrl: { type: "string" },
                        swaggerSpec: { type: "object" },
                        endpoints: { type: "object" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/test-simple": {
          get: {
            summary: "Test Simple",
            description: "Ruta de prueba simple",
            tags: ["Test"],
            responses: {
              "200": {
                description: "Respuesta de prueba",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string" },
                        timestamp: { type: "string", format: "date-time" },
                        environment: { type: "object" },
                        url: { type: "string" },
                        method: { type: "string" },
                        version: { type: "string" },
                      },
                    },
                  },
                },
              },
            },
          },
        },

        // ===========================================
        // AUTHENTICATION ENDPOINTS
        // ===========================================
        "/api/auth/login": {
          post: {
            summary: "Iniciar sesión",
            description: "Autenticar usuario y obtener token JWT",
            tags: ["Authentication"],
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      email: { type: "string", format: "email", example: "usuario@ejemplo.com" },
                      password: { type: "string", example: "password123" },
                    },
                    required: ["email", "password"],
                  },
                },
              },
            },
            responses: {
              "200": {
                description: "Login exitoso",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        token: { type: "string", example: "jwt-token-here" },
                        user: { $ref: "#/components/schemas/User" },
                      },
                    },
                  },
                },
              },
              "401": {
                description: "Credenciales inválidas",
                content: {
                  "application/json": {
                    schema: { $ref: "#/components/schemas/Error" },
                  },
                },
              },
            },
          },
        },
        "/api/auth/logout": {
          post: {
            summary: "Cerrar sesión",
            description: "Invalidar token JWT y cerrar sesión",
            tags: ["Authentication"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Logout exitoso",
                content: {
                  "application/json": {
                    schema: { $ref: "#/components/schemas/Success" },
                  },
                },
              },
            },
          },
        },
        "/api/auth/me": {
          get: {
            summary: "Obtener perfil del usuario",
            description: "Obtener información del usuario autenticado",
            tags: ["Authentication"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Información del usuario",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        user: { $ref: "#/components/schemas/User" },
                      },
                    },
                  },
                },
              },
            },
          },
        },

        // ===========================================
        // USERS ENDPOINTS
        // ===========================================
        "/api/users": {
          get: {
            summary: "Obtener usuarios",
            description: "Listar todos los usuarios del sistema",
            tags: ["Users"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Lista de usuarios",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "array",
                          items: { $ref: "#/components/schemas/User" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/users/{id}": {
          get: {
            summary: "Obtener usuario por ID",
            description: "Obtener información de un usuario específico",
            tags: ["Users"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID del usuario",
              },
            ],
            responses: {
              "200": {
                description: "Información del usuario",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { $ref: "#/components/schemas/User" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/users/generate-id": {
          post: {
            summary: "Generar ID de usuario",
            description: "Generar un nuevo ID alfanumérico para usuario",
            tags: ["Users"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "ID generado exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        customId: { type: "string", example: "USR001" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/users/{id}/change-membership": {
          post: {
            summary: "Cambiar membresía de usuario",
            description: "Actualizar la membresía de un usuario",
            tags: ["Users"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID del usuario",
              },
            ],
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      membershipId: { type: "string" },
                    },
                    required: ["membershipId"],
                  },
                },
              },
            },
            responses: {
              "200": {
                description: "Membresía actualizada",
                content: {
                  "application/json": {
                    schema: { $ref: "#/components/schemas/Success" },
                  },
                },
              },
            },
          },
        },
        "/api/users/{id}/membership-history": {
          get: {
            summary: "Historial de membresías",
            description: "Obtener el historial de membresías de un usuario",
            tags: ["Users"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID del usuario",
              },
            ],
            responses: {
              "200": {
                description: "Historial de membresías",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "array",
                          items: { $ref: "#/components/schemas/MembershipHistory" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },

        // ===========================================
        // QUOTATIONS ENDPOINTS
        // ===========================================
        "/api/quotations": {
          get: {
            summary: "Obtener cotizaciones",
            description: "Listar todas las cotizaciones",
            tags: ["Quotations"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Lista de cotizaciones",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "array",
                          items: { $ref: "#/components/schemas/Quotation" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/quotations/{id}": {
          get: {
            summary: "Obtener cotización por ID",
            description: "Obtener información de una cotización específica",
            tags: ["Quotations"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID de la cotización",
              },
            ],
            responses: {
              "200": {
                description: "Información de la cotización",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { $ref: "#/components/schemas/Quotation" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/quotations/{id}/authorize": {
          post: {
            summary: "Autorizar cotización",
            description: "Autorizar una cotización para procesamiento",
            tags: ["Quotations"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID de la cotización",
              },
            ],
            responses: {
              "200": {
                description: "Cotización autorizada",
                content: {
                  "application/json": {
                    schema: { $ref: "#/components/schemas/Success" },
                  },
                },
              },
            },
          },
        },
        "/api/quotations/{id}/pdf": {
          get: {
            summary: "Generar PDF de cotización",
            description: "Generar PDF de una cotización específica",
            tags: ["Quotations"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID de la cotización",
              },
            ],
            responses: {
              "200": {
                description: "PDF generado exitosamente",
                content: {
                  "application/pdf": {
                    schema: {
                      type: "string",
                      format: "binary",
                    },
                  },
                },
              },
            },
          },
        },

        // ===========================================
        // PAYMENTS ENDPOINTS
        // ===========================================
        "/api/payments": {
          get: {
            summary: "Obtener pagos",
            description: "Listar todos los pagos",
            tags: ["Payments"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Lista de pagos",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "array",
                          items: { $ref: "#/components/schemas/Payment" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/payments/{id}": {
          get: {
            summary: "Obtener pago por ID",
            description: "Obtener información de un pago específico",
            tags: ["Payments"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID del pago",
              },
            ],
            responses: {
              "200": {
                description: "Información del pago",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { $ref: "#/components/schemas/Payment" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/payments/{id}/process": {
          post: {
            summary: "Procesar pago",
            description: "Procesar un pago específico",
            tags: ["Payments"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID del pago",
              },
            ],
            responses: {
              "200": {
                description: "Pago procesado exitosamente",
                content: {
                  "application/json": {
                    schema: { $ref: "#/components/schemas/Success" },
                  },
                },
              },
            },
          },
        },
        "/api/payments/methods": {
          get: {
            summary: "Obtener métodos de pago",
            description: "Listar métodos de pago disponibles",
            tags: ["Payments"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Métodos de pago disponibles",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "array",
                          items: { $ref: "#/components/schemas/PaymentMethod" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/payments/bank-accounts": {
          get: {
            summary: "Obtener cuentas bancarias",
            description: "Listar cuentas bancarias configuradas",
            tags: ["Payments"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Cuentas bancarias",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "array",
                          items: { $ref: "#/components/schemas/BankAccount" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },

        // ===========================================
        // INVOICES ENDPOINTS
        // ===========================================
        "/api/invoices": {
          get: {
            summary: "Obtener facturas",
            description: "Listar todas las facturas",
            tags: ["Invoices"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Lista de facturas",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "array",
                          items: { $ref: "#/components/schemas/Invoice" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/invoices/{id}": {
          get: {
            summary: "Obtener factura por ID",
            description: "Obtener información de una factura específica",
            tags: ["Invoices"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID de la factura",
              },
            ],
            responses: {
              "200": {
                description: "Información de la factura",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { $ref: "#/components/schemas/Invoice" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/invoices/{id}/xml": {
          get: {
            summary: "Obtener XML de factura",
            description: "Obtener el XML de una factura específica",
            tags: ["Invoices"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID de la factura",
              },
            ],
            responses: {
              "200": {
                description: "XML de la factura",
                content: {
                  "application/xml": {
                    schema: {
                      type: "string",
                    },
                  },
                },
              },
            },
          },
        },
        "/api/invoices/consecutive/next": {
          get: {
            summary: "Obtener siguiente consecutivo",
            description: "Obtener el siguiente número consecutivo para facturas",
            tags: ["Invoices"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Siguiente consecutivo",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        consecutiveNumber: { type: "string", example: "FAC001" },
                      },
                    },
                  },
                },
              },
            },
          },
        },

        // ===========================================
        // PROJECTS ENDPOINTS
        // ===========================================
        "/api/projects": {
          get: {
            summary: "Obtener proyectos",
            description: "Listar todos los proyectos",
            tags: ["Projects"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Lista de proyectos",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "array",
                          items: { $ref: "#/components/schemas/Project" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/projects/{id}": {
          get: {
            summary: "Obtener proyecto por ID",
            description: "Obtener información de un proyecto específico",
            tags: ["Projects"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID del proyecto",
              },
            ],
            responses: {
              "200": {
                description: "Información del proyecto",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { $ref: "#/components/schemas/Project" },
                      },
                    },
                  },
                },
              },
            },
          },
        },

        // ===========================================
        // NOTIFICATIONS ENDPOINTS
        // ===========================================
        "/api/notifications": {
          get: {
            summary: "Obtener notificaciones",
            description: "Listar todas las notificaciones",
            tags: ["Notifications"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Lista de notificaciones",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "array",
                          items: { $ref: "#/components/schemas/Notification" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/notifications/{id}": {
          get: {
            summary: "Obtener notificación por ID",
            description: "Obtener información de una notificación específica",
            tags: ["Notifications"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID de la notificación",
              },
            ],
            responses: {
              "200": {
                description: "Información de la notificación",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { $ref: "#/components/schemas/Notification" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/notifications/{id}/read": {
          post: {
            summary: "Marcar notificación como leída",
            description: "Marcar una notificación específica como leída",
            tags: ["Notifications"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID de la notificación",
              },
            ],
            responses: {
              "200": {
                description: "Notificación marcada como leída",
                content: {
                  "application/json": {
                    schema: { $ref: "#/components/schemas/Success" },
                  },
                },
              },
            },
          },
        },

        // ===========================================
        // ADVISORS ENDPOINTS
        // ===========================================
        "/api/advisors": {
          get: {
            summary: "Obtener asesores",
            description: "Listar todos los asesores",
            tags: ["Advisors"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Lista de asesores",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "array",
                          items: { $ref: "#/components/schemas/Advisor" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/advisors/{id}": {
          get: {
            summary: "Obtener asesor por ID",
            description: "Obtener información de un asesor específico",
            tags: ["Advisors"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID del asesor",
              },
            ],
            responses: {
              "200": {
                description: "Información del asesor",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { $ref: "#/components/schemas/Advisor" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/advisors/{id}/assign-quotation": {
          post: {
            summary: "Asignar cotización a asesor",
            description: "Asignar una cotización específica a un asesor",
            tags: ["Advisors"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID del asesor",
              },
            ],
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      quotationId: { type: "string" },
                    },
                    required: ["quotationId"],
                  },
                },
              },
            },
            responses: {
              "200": {
                description: "Cotización asignada exitosamente",
                content: {
                  "application/json": {
                    schema: { $ref: "#/components/schemas/Success" },
                  },
                },
              },
            },
          },
        },

        // ===========================================
        // DISCOUNT CODES ENDPOINTS
        // ===========================================
        "/api/discount-codes": {
          get: {
            summary: "Obtener códigos de descuento",
            description: "Listar todos los códigos de descuento",
            tags: ["Discount Codes"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Lista de códigos de descuento",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "array",
                          items: { $ref: "#/components/schemas/DiscountCode" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/discount-codes/{code}": {
          get: {
            summary: "Obtener código de descuento por código",
            description: "Obtener información de un código de descuento específico",
            tags: ["Discount Codes"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "code",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "Código de descuento",
              },
            ],
            responses: {
              "200": {
                description: "Información del código de descuento",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { $ref: "#/components/schemas/DiscountCode" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/discount-codes/validate": {
          post: {
            summary: "Validar código de descuento",
            description: "Validar si un código de descuento es válido",
            tags: ["Discount Codes"],
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      code: { type: "string" },
                      amount: { type: "number" },
                    },
                    required: ["code", "amount"],
                  },
                },
              },
            },
            responses: {
              "200": {
                description: "Código validado",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        valid: { type: "boolean" },
                        discount: { type: "number" },
                      },
                    },
                  },
                },
              },
            },
          },
        },

        // ===========================================
        // ACCOUNTS RECEIVABLE ENDPOINTS
        // ===========================================
        "/api/accounts-receivable": {
          get: {
            summary: "Obtener cuentas por cobrar",
            description: "Listar todas las cuentas por cobrar",
            tags: ["Accounts Receivable"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Lista de cuentas por cobrar",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "array",
                          items: { $ref: "#/components/schemas/AccountReceivable" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/accounts-receivable/{id}": {
          get: {
            summary: "Obtener cuenta por cobrar por ID",
            description: "Obtener información de una cuenta por cobrar específica",
            tags: ["Accounts Receivable"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID de la cuenta por cobrar",
              },
            ],
            responses: {
              "200": {
                description: "Información de la cuenta por cobrar",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { $ref: "#/components/schemas/AccountReceivable" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/accounts-receivable/generate-monthly": {
          post: {
            summary: "Generar cuentas por cobrar mensuales",
            description: "Generar cuentas por cobrar para el mes actual",
            tags: ["Accounts Receivable"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Cuentas por cobrar generadas exitosamente",
                content: {
                  "application/json": {
                    schema: { $ref: "#/components/schemas/Success" },
                  },
                },
              },
            },
          },
        },

        // ===========================================
        // AUDIT LOGS ENDPOINTS
        // ===========================================
        "/api/audit-logs": {
          get: {
            summary: "Obtener logs de auditoría",
            description: "Listar todos los logs de auditoría",
            tags: ["Audit Logs"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Lista de logs de auditoría",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "array",
                          items: { $ref: "#/components/schemas/AuditLog" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/audit-logs/{id}": {
          get: {
            summary: "Obtener log de auditoría por ID",
            description: "Obtener información de un log de auditoría específico",
            tags: ["Audit Logs"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID del log de auditoría",
              },
            ],
            responses: {
              "200": {
                description: "Información del log de auditoría",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { $ref: "#/components/schemas/AuditLog" },
                      },
                    },
                  },
                },
              },
            },
          },
        },

        // ===========================================
        // STATS & ANALYTICS ENDPOINTS
        // ===========================================
        "/api/stats": {
          get: {
            summary: "Obtener estadísticas",
            description: "Obtener estadísticas generales del sistema",
            tags: ["Stats"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Estadísticas del sistema",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { $ref: "#/components/schemas/Stats" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/analytics/overview": {
          get: {
            summary: "Obtener resumen de analytics",
            description: "Obtener resumen de analytics del sistema",
            tags: ["Analytics"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Resumen de analytics",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { $ref: "#/components/schemas/AnalyticsOverview" },
                      },
                    },
                  },
                },
              },
            },
          },
        },

        // ===========================================
        // PINS ENDPOINTS
        // ===========================================
        "/api/pins/send": {
          post: {
            summary: "Enviar PIN",
            description: "Enviar PIN de verificación",
            tags: ["Pins"],
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      phone: { type: "string" },
                      email: { type: "string", format: "email" },
                    },
                    required: ["phone"],
                  },
                },
              },
            },
            responses: {
              "200": {
                description: "PIN enviado exitosamente",
                content: {
                  "application/json": {
                    schema: { $ref: "#/components/schemas/Success" },
                  },
                },
              },
            },
          },
        },
        "/api/pins/verify": {
          post: {
            summary: "Verificar PIN",
            description: "Verificar PIN de verificación",
            tags: ["Pins"],
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      phone: { type: "string" },
                      pin: { type: "string" },
                    },
                    required: ["phone", "pin"],
                  },
                },
              },
            },
            responses: {
              "200": {
                description: "PIN verificado exitosamente",
                content: {
                  "application/json": {
                    schema: { $ref: "#/components/schemas/Success" },
                  },
                },
              },
            },
          },
        },

        // ===========================================
        // WEBHOOKS ENDPOINTS
        // ===========================================
        "/api/webhooks/mercado-pago": {
          post: {
            summary: "Webhook Mercado Pago",
            description: "Webhook para recibir notificaciones de Mercado Pago",
            tags: ["Webhooks"],
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      id: { type: "string" },
                      type: { type: "string" },
                      data: { type: "object" },
                    },
                  },
                },
              },
            },
            responses: {
              "200": {
                description: "Webhook procesado exitosamente",
                content: {
                  "application/json": {
                    schema: { $ref: "#/components/schemas/Success" },
                  },
                },
              },
            },
          },
        },
      },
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
                  "CLOSED",
                  "DISMISSED",
                  "ASSIGNED",
                  "EXPIRED",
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
              quotationId: { type: "string", description: "ID de la cotización" },
              amount: { type: "number", description: "Monto del pago" },
              method: { type: "string", description: "Método de pago" },
              status: { type: "string", description: "Estado del pago" },
              transactionId: { type: "string", description: "ID de la transacción" },
              createdAt: { type: "string", format: "date-time", description: "Fecha de creación" },
              updatedAt: {
                type: "string",
                format: "date-time",
                description: "Fecha de actualización",
              },
            },
          },
          Invoice: {
            type: "object",
            properties: {
              id: { type: "string", description: "ID único de la factura" },
              consecutiveNumber: {
                type: "string",
                description: "Número consecutivo de la factura",
              },
              quotationId: { type: "string", description: "ID de la cotización" },
              amount: { type: "number", description: "Monto de la factura" },
              status: { type: "string", description: "Estado de la factura" },
              xml: { type: "string", description: "XML de la factura" },
              createdAt: { type: "string", format: "date-time", description: "Fecha de creación" },
              updatedAt: {
                type: "string",
                format: "date-time",
                description: "Fecha de actualización",
              },
            },
          },
          Project: {
            type: "object",
            properties: {
              id: { type: "string", description: "ID único del proyecto" },
              name: { type: "string", description: "Nombre del proyecto" },
              description: { type: "string", description: "Descripción del proyecto" },
              status: { type: "string", description: "Estado del proyecto" },
              quotationId: { type: "string", description: "ID de la cotización" },
              createdAt: { type: "string", format: "date-time", description: "Fecha de creación" },
              updatedAt: {
                type: "string",
                format: "date-time",
                description: "Fecha de actualización",
              },
            },
          },
          Notification: {
            type: "object",
            properties: {
              id: { type: "string", description: "ID único de la notificación" },
              userId: { type: "string", description: "ID del usuario" },
              title: { type: "string", description: "Título de la notificación" },
              message: { type: "string", description: "Mensaje de la notificación" },
              type: { type: "string", description: "Tipo de notificación" },
              isRead: { type: "boolean", description: "Estado de lectura" },
              createdAt: { type: "string", format: "date-time", description: "Fecha de creación" },
              updatedAt: {
                type: "string",
                format: "date-time",
                description: "Fecha de actualización",
              },
            },
          },
          Advisor: {
            type: "object",
            properties: {
              id: { type: "string", description: "ID único del asesor" },
              name: { type: "string", description: "Nombre del asesor" },
              email: { type: "string", format: "email", description: "Email del asesor" },
              phone: { type: "string", description: "Teléfono del asesor" },
              isActive: { type: "boolean", description: "Estado activo del asesor" },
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
              description: { type: "string", description: "Descripción del descuento" },
              percentage: { type: "number", description: "Porcentaje de descuento" },
              amount: { type: "number", description: "Monto de descuento" },
              isActive: { type: "boolean", description: "Estado activo del código" },
              validFrom: { type: "string", format: "date-time", description: "Válido desde" },
              validTo: { type: "string", format: "date-time", description: "Válido hasta" },
              createdAt: { type: "string", format: "date-time", description: "Fecha de creación" },
              updatedAt: {
                type: "string",
                format: "date-time",
                description: "Fecha de actualización",
              },
            },
          },
          AccountReceivable: {
            type: "object",
            properties: {
              id: { type: "string", description: "ID único de la cuenta por cobrar" },
              userId: { type: "string", description: "ID del usuario" },
              amount: { type: "number", description: "Monto por cobrar" },
              dueDate: { type: "string", format: "date-time", description: "Fecha de vencimiento" },
              status: { type: "string", description: "Estado de la cuenta" },
              createdAt: { type: "string", format: "date-time", description: "Fecha de creación" },
              updatedAt: {
                type: "string",
                format: "date-time",
                description: "Fecha de actualización",
              },
            },
          },
          AuditLog: {
            type: "object",
            properties: {
              id: { type: "string", description: "ID único del log de auditoría" },
              userId: { type: "string", description: "ID del usuario" },
              action: { type: "string", description: "Acción realizada" },
              entity: { type: "string", description: "Entidad afectada" },
              entityId: { type: "string", description: "ID de la entidad" },
              details: { type: "object", description: "Detalles de la acción" },
              createdAt: { type: "string", format: "date-time", description: "Fecha de creación" },
            },
          },
          Stats: {
            type: "object",
            properties: {
              totalUsers: { type: "number", description: "Total de usuarios" },
              totalQuotations: { type: "number", description: "Total de cotizaciones" },
              totalPayments: { type: "number", description: "Total de pagos" },
              totalInvoices: { type: "number", description: "Total de facturas" },
              totalProjects: { type: "number", description: "Total de proyectos" },
            },
          },
          AnalyticsOverview: {
            type: "object",
            properties: {
              period: { type: "string", description: "Período de análisis" },
              metrics: { type: "object", description: "Métricas del período" },
              trends: { type: "object", description: "Tendencias" },
            },
          },
          MembershipHistory: {
            type: "object",
            properties: {
              id: { type: "string", description: "ID único del historial" },
              userId: { type: "string", description: "ID del usuario" },
              membershipId: { type: "string", description: "ID de la membresía" },
              startDate: { type: "string", format: "date-time", description: "Fecha de inicio" },
              endDate: { type: "string", format: "date-time", description: "Fecha de fin" },
              createdAt: { type: "string", format: "date-time", description: "Fecha de creación" },
            },
          },
          PaymentMethod: {
            type: "object",
            properties: {
              id: { type: "string", description: "ID único del método de pago" },
              name: { type: "string", description: "Nombre del método" },
              type: { type: "string", description: "Tipo de método" },
              isActive: { type: "boolean", description: "Estado activo" },
            },
          },
          BankAccount: {
            type: "object",
            properties: {
              id: { type: "string", description: "ID único de la cuenta bancaria" },
              bankName: { type: "string", description: "Nombre del banco" },
              accountNumber: { type: "string", description: "Número de cuenta" },
              accountType: { type: "string", description: "Tipo de cuenta" },
              isActive: { type: "boolean", description: "Estado activo" },
            },
          },
          Error: {
            type: "object",
            properties: {
              success: { type: "boolean", example: false },
              error: { type: "string", description: "Mensaje de error" },
              timestamp: { type: "string", format: "date-time" },
            },
          },
          Success: {
            type: "object",
            properties: {
              success: { type: "boolean", example: true },
              message: { type: "string", description: "Mensaje de éxito" },
              timestamp: { type: "string", format: "date-time" },
            },
          },
        },
      },
      security: [
        {
          bearerAuth: [],
        },
      ],
    };

    return NextResponse.json(swaggerSpec, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("Error generando Swagger completo:", error);

    return NextResponse.json(
      {
        error: "Error interno del servidor",
        message: error instanceof Error ? error.message : "Error desconocido",
        timestamp: new Date().toISOString(),
      },
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
}
