import { NextRequest, NextResponse } from "next/server";
import { vercelConfig } from "@/lib/vercel-config";

// Especificación manual de Swagger con todos los endpoints
export async function GET(request: NextRequest) {
  const baseUrl = vercelConfig.getBaseUrl();

  const swaggerSpec = {
    openapi: "3.0.0",
    info: {
      title: "AMAXOFT API",
      description: "API REST del sistema de gestión empresarial AMAXOFT",
      version: "1.0.0",
      contact: {
        name: "Amaxoft IT Solutions",
        email: "info@amaxoft.com",
        url: "https://amaxoft.com",
      },
    },
    servers: [
      {
        url: baseUrl,
        description: "Servidor de producción",
      },
      {
        url: "http://localhost:3000",
        description: "Servidor de desarrollo",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        Error: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: false,
            },
            error: {
              type: "string",
              example: "Mensaje de error",
            },
          },
        },
        User: {
          type: "object",
          properties: {
            id: {
              type: "string",
              example: "usr_12345",
            },
            email: {
              type: "string",
              example: "usuario@ejemplo.com",
            },
            name: {
              type: "string",
              example: "Juan Pérez",
            },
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
              example: "USST",
            },
            customId: {
              type: "string",
              example: "USR-2024-001",
            },
          },
        },
        Quotation: {
          type: "object",
          properties: {
            id: {
              type: "string",
              example: "quot_abcdef123456",
            },
            consecutiveNumber: {
              type: "string",
              example: "COT-2024-001",
            },
            status: {
              type: "string",
              enum: ["OPEN", "ASSIGNED", "POR_AUTORIZAR", "AUTORIZADA", "EXPIRED", "DISMISSED"],
              example: "OPEN",
            },
            finalTotal: {
              type: "number",
              example: 1500000,
            },
            clientName: {
              type: "string",
              example: "Empresa ABC",
            },
            clientEmail: {
              type: "string",
              example: "cliente@empresa.com",
            },
            createdAt: {
              type: "string",
              format: "date-time",
              example: "2024-01-15T10:30:00Z",
            },
          },
        },
      },
    },
    paths: {
      // ===== ENDPOINTS DE EMAIL =====
      "/api/test-email": {
        post: {
          tags: ["Testing"],
          summary: "Probar sistema de emails",
          description: "Envía un email de prueba para verificar la configuración de Resend",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email"],
                  properties: {
                    email: {
                      type: "string",
                      format: "email",
                      example: "test@example.com",
                      description: "Email de destino para la prueba",
                    },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Email de prueba enviado exitosamente",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: {
                        type: "boolean",
                        example: true,
                      },
                      message: {
                        type: "string",
                        example: "Email de prueba enviado exitosamente",
                      },
                      data: {
                        type: "object",
                        properties: {
                          email: {
                            type: "string",
                            example: "test@example.com",
                          },
                          timestamp: {
                            type: "string",
                            format: "date-time",
                            example: "2024-01-15T10:30:00Z",
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
            "400": {
              description: "Email no proporcionado o formato inválido",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
            "500": {
              description: "Error enviando email",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
          },
        },
      },

      "/api/auth/confirm": {
        get: {
          tags: ["Autenticación"],
          summary: "Confirmar cuenta de usuario",
          description:
            "Confirma la cuenta de un usuario usando el token de confirmación enviado por email",
          parameters: [
            {
              name: "token",
              in: "query",
              required: true,
              schema: {
                type: "string",
              },
              description: "Token de confirmación JWT",
            },
          ],
          responses: {
            "200": {
              description: "Cuenta confirmada exitosamente",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: {
                        type: "boolean",
                        example: true,
                      },
                      message: {
                        type: "string",
                        example: "Cuenta confirmada exitosamente",
                      },
                      data: {
                        type: "object",
                        properties: {
                          user: {
                            $ref: "#/components/schemas/User",
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
            "400": {
              description: "Token inválido o expirado",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
            "404": {
              description: "Usuario no encontrado",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
          },
        },
      },

      // ===== ENDPOINTS DE COTIZACIONES =====
      "/api/quotations/available": {
        get: {
          tags: ["Cotizaciones"],
          summary: "Obtener cotizaciones disponibles",
          description:
            "Retorna una lista de cotizaciones con estado OPEN que no tienen un asesor asignado",
          security: [
            {
              bearerAuth: [],
            },
          ],
          responses: {
            "200": {
              description: "Lista de cotizaciones disponibles",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: {
                        type: "boolean",
                        example: true,
                      },
                      data: {
                        type: "array",
                        items: {
                          $ref: "#/components/schemas/Quotation",
                        },
                      },
                      message: {
                        type: "string",
                        example: "Cotizaciones disponibles obtenidas exitosamente",
                      },
                    },
                  },
                },
              },
            },
            "401": {
              description: "No autorizado",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
          },
        },
      },

      "/api/quotations/take": {
        post: {
          tags: ["Cotizaciones"],
          summary: "Asesor toma una cotización disponible",
          description:
            "Permite a un asesor asignarse una cotización con estado OPEN que no tiene asesor",
          security: [
            {
              bearerAuth: [],
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["quotationId"],
                  properties: {
                    quotationId: {
                      type: "string",
                      example: "quot_abcdef123456",
                      description: "ID de la cotización a tomar",
                    },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Cotización tomada y asignada exitosamente",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: {
                        type: "boolean",
                        example: true,
                      },
                      data: {
                        type: "object",
                        properties: {
                          id: {
                            type: "string",
                            example: "advquot_xyz789",
                          },
                          quotationId: {
                            type: "string",
                            example: "quot_abcdef123456",
                          },
                          advisorId: {
                            type: "string",
                            example: "adv_12345",
                          },
                          status: {
                            type: "string",
                            example: "ASSIGNED",
                          },
                        },
                      },
                      message: {
                        type: "string",
                        example: "Cotización tomada y asignada exitosamente",
                      },
                    },
                  },
                },
              },
            },
            "400": {
              description: "Datos de entrada inválidos o cotización no disponible",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
            "401": {
              description: "No autorizado",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
          },
        },
      },

      "/api/quotations/assign": {
        post: {
          tags: ["Cotizaciones"],
          summary: "Administrador asigna una cotización a un asesor",
          description:
            "Permite a un administrador asignar manualmente una cotización a un asesor específico",
          security: [
            {
              bearerAuth: [],
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["quotationId", "advisorId"],
                  properties: {
                    quotationId: {
                      type: "string",
                      example: "quot_abcdef123456",
                      description: "ID de la cotización",
                    },
                    advisorId: {
                      type: "string",
                      example: "adv_12345",
                      description: "ID del asesor",
                    },
                    reason: {
                      type: "string",
                      example: "Asignación manual por alta prioridad",
                      description: "Razón de la asignación",
                    },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Cotización asignada exitosamente",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: {
                        type: "boolean",
                        example: true,
                      },
                      data: {
                        type: "object",
                        properties: {
                          id: {
                            type: "string",
                            example: "advquot_xyz789",
                          },
                          quotationId: {
                            type: "string",
                            example: "quot_abcdef123456",
                          },
                          advisorId: {
                            type: "string",
                            example: "adv_12345",
                          },
                          status: {
                            type: "string",
                            example: "ASSIGNED",
                          },
                        },
                      },
                      message: {
                        type: "string",
                        example: "Cotización asignada exitosamente",
                      },
                    },
                  },
                },
              },
            },
            "400": {
              description: "Datos de entrada inválidos o cotización no disponible",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
            "401": {
              description: "No autorizado",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
          },
        },
      },

      "/api/quotations/{id}/timer": {
        get: {
          tags: ["Cotizaciones"],
          summary: "Obtener el estado del timer de una cotización",
          description:
            "Retorna el estado actual del timer (verde, amarillo, rojo, expirado) y el tiempo restante para una cotización",
          security: [
            {
              bearerAuth: [],
            },
          ],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: {
                type: "string",
              },
              description: "ID de la cotización",
            },
          ],
          responses: {
            "200": {
              description: "Estado del timer obtenido exitosamente",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: {
                        type: "boolean",
                        example: true,
                      },
                      data: {
                        type: "object",
                        properties: {
                          status: {
                            type: "string",
                            enum: ["GREEN", "YELLOW", "RED", "EXPIRED"],
                            example: "GREEN",
                          },
                          timeRemaining: {
                            type: "string",
                            example: "15 horas 30 minutos",
                          },
                        },
                      },
                      message: {
                        type: "string",
                        example: "Estado del timer obtenido exitosamente",
                      },
                    },
                  },
                },
              },
            },
            "400": {
              description: "Parámetros inválidos",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
            "401": {
              description: "No autorizado",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
          },
        },
      },

      "/api/quotations/{id}/extend-timer": {
        post: {
          tags: ["Cotizaciones"],
          summary: "Extender el timer de una cotización",
          description:
            "Permite a un administrador extender el tiempo de validez de una cotización asignada",
          security: [
            {
              bearerAuth: [],
            },
          ],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: {
                type: "string",
              },
              description: "ID de la cotización",
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["hours"],
                  properties: {
                    hours: {
                      type: "number",
                      format: "integer",
                      example: 24,
                      description: "Número de horas a añadir al timer actual",
                    },
                    reason: {
                      type: "string",
                      example: "Cliente solicitó más tiempo para revisión",
                      description: "Razón por la cual se extiende el timer",
                    },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Timer extendido exitosamente",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: {
                        type: "boolean",
                        example: true,
                      },
                      data: {
                        type: "object",
                        properties: {
                          id: {
                            type: "string",
                            example: "advquot_xyz789",
                          },
                          timerExpiresAt: {
                            type: "string",
                            format: "date-time",
                            example: "2025-11-22T10:00:00Z",
                          },
                        },
                      },
                      message: {
                        type: "string",
                        example: "Timer de cotización extendido exitosamente",
                      },
                    },
                  },
                },
              },
            },
            "400": {
              description: "Datos de entrada o parámetros inválidos",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
            "401": {
              description: "No autorizado",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
          },
        },
      },

      // ===== ENDPOINTS DE PIN =====
      "/api/quotations/{id}/pin/generate": {
        post: {
          tags: ["Cotizaciones"],
          summary: "Generar un PIN de autorización para una cotización",
          description:
            "Genera un nuevo PIN de 6 dígitos para una cotización y lo envía al cliente por email",
          security: [
            {
              bearerAuth: [],
            },
          ],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: {
                type: "string",
              },
              description: "ID de la cotización",
            },
          ],
          responses: {
            "200": {
              description: "PIN generado y enviado exitosamente",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: {
                        type: "boolean",
                        example: true,
                      },
                      data: {
                        type: "object",
                        properties: {
                          pin: {
                            type: "string",
                            example: "123456",
                          },
                          expiresAt: {
                            type: "string",
                            format: "date-time",
                            example: "2025-11-22T10:15:00Z",
                          },
                        },
                      },
                      message: {
                        type: "string",
                        example: "PIN generado y enviado exitosamente",
                      },
                    },
                  },
                },
              },
            },
            "400": {
              description: "Parámetros inválidos",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
            "401": {
              description: "No autorizado",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
          },
        },
      },

      "/api/quotations/{id}/pin/validate": {
        post: {
          tags: ["Cotizaciones"],
          summary: "Validar un PIN de autorización para una cotización",
          description: "Permite al cliente validar un PIN recibido para autorizar una cotización",
          security: [
            {
              bearerAuth: [],
            },
          ],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: {
                type: "string",
              },
              description: "ID de la cotización",
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["pin"],
                  properties: {
                    pin: {
                      type: "string",
                      example: "123456",
                      description: "PIN de 6 dígitos numéricos",
                    },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "PIN validado exitosamente",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: {
                        type: "boolean",
                        example: true,
                      },
                      message: {
                        type: "string",
                        example: "PIN validado exitosamente. Cotización autorizada.",
                      },
                    },
                  },
                },
              },
            },
            "400": {
              description: "Datos de entrada o parámetros inválidos / PIN incorrecto o expirado",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
            "401": {
              description: "No autorizado",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
          },
        },
      },

      "/api/quotations/{id}/pin/status": {
        get: {
          tags: ["Cotizaciones"],
          summary: "Obtener el estado de un PIN de autorización para una cotización",
          description:
            "Retorna el estado actual de un PIN (activo, expirado, bloqueado, no encontrado) para una cotización",
          security: [
            {
              bearerAuth: [],
            },
          ],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: {
                type: "string",
              },
              description: "ID de la cotización",
            },
          ],
          responses: {
            "200": {
              description: "Estado del PIN obtenido exitosamente",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: {
                        type: "boolean",
                        example: true,
                      },
                      data: {
                        type: "object",
                        properties: {
                          status: {
                            type: "string",
                            enum: ["ACTIVE", "EXPIRED", "BLOCKED", "NOT_FOUND"],
                            example: "ACTIVE",
                          },
                          attemptsLeft: {
                            type: "number",
                            example: 3,
                          },
                          expiresAt: {
                            type: "string",
                            format: "date-time",
                            example: "2025-11-22T10:15:00Z",
                          },
                        },
                      },
                      message: {
                        type: "string",
                        example: "Estado del PIN obtenido exitosamente",
                      },
                    },
                  },
                },
              },
            },
            "400": {
              description: "Parámetros inválidos",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
            "401": {
              description: "No autorizado",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
          },
        },
      },

      // ===== ENDPOINTS DE AUTENTICACIÓN =====
      "/api/auth/register": {
        post: {
          tags: ["Autenticación"],
          summary: "Registrar nuevo usuario",
          description:
            "Crea una nueva cuenta de usuario y envía email de confirmación automáticamente",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: [
                    "email",
                    "password",
                    "confirmPassword",
                    "userType",
                    "phone",
                    "address",
                    "city",
                    "acceptDataPolicy",
                    "acceptTerms",
                  ],
                  properties: {
                    email: {
                      type: "string",
                      format: "email",
                      example: "usuario@ejemplo.com",
                    },
                    password: {
                      type: "string",
                      minLength: 8,
                      example: "password123",
                    },
                    confirmPassword: {
                      type: "string",
                      example: "password123",
                    },
                    userType: {
                      type: "string",
                      enum: ["INDIVIDUAL", "COMPANY"],
                      example: "INDIVIDUAL",
                    },
                    phone: {
                      type: "string",
                      example: "+57 300 123 4567",
                    },
                    address: {
                      type: "string",
                      example: "Calle 123 #45-67",
                    },
                    city: {
                      type: "string",
                      example: "Bogotá",
                    },
                    acceptDataPolicy: {
                      type: "boolean",
                      example: true,
                    },
                    acceptTerms: {
                      type: "boolean",
                      example: true,
                    },
                  },
                },
              },
            },
          },
          responses: {
            "201": {
              description: "Usuario registrado exitosamente",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: {
                        type: "boolean",
                        example: true,
                      },
                      data: {
                        type: "object",
                        properties: {
                          user: {
                            $ref: "#/components/schemas/User",
                          },
                          token: {
                            type: "string",
                            example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                          },
                        },
                      },
                      message: {
                        type: "string",
                        example:
                          "Usuario registrado exitosamente. Revisa tu email para confirmar tu cuenta.",
                      },
                    },
                  },
                },
              },
            },
            "400": {
              description: "Datos de entrada inválidos",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
            "409": {
              description: "Usuario ya existe",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/Error",
                  },
                },
              },
            },
          },
        },
      },
    },
  };

  return NextResponse.json(swaggerSpec, {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=3600",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}
