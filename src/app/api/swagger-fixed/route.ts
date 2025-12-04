import { NextRequest, NextResponse } from "next/server";
import { vercelConfig } from "@/lib/vercel-config";

// GET /api/swagger-fixed - Swagger con todas las rutas
export async function GET(request: NextRequest) {
  try {
    const baseUrl = vercelConfig.getBaseUrl();

    // Especificación base de Swagger
    const swaggerSpec = {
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
          url: baseUrl,
          description:
            process.env.NODE_ENV === "production"
              ? "Servidor de producción Vercel"
              : "Servidor de desarrollo",
        },
      ],
      paths: {
        // Health endpoints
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
        // Authentication endpoints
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
                        user: {
                          type: "object",
                          properties: {
                            id: { type: "string" },
                            email: { type: "string" },
                            name: { type: "string" },
                            role: { type: "string" },
                          },
                        },
                      },
                    },
                  },
                },
              },
              "401": {
                description: "Credenciales inválidas",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: false },
                        error: { type: "string", example: "Credenciales inválidas" },
                      },
                    },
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
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string", example: "Sesión cerrada exitosamente" },
                      },
                    },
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
                        user: {
                          type: "object",
                          properties: {
                            id: { type: "string" },
                            email: { type: "string" },
                            name: { type: "string" },
                            role: { type: "string" },
                            isActive: { type: "boolean" },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        // Users endpoints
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
                          items: {
                            $ref: "#/components/schemas/User",
                          },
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
        // Quotations endpoints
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
                          items: {
                            $ref: "#/components/schemas/Quotation",
                          },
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
    console.error("Error generando Swagger:", error);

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
