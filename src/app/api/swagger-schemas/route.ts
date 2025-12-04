import { NextRequest, NextResponse } from "next/server";

// GET /api/swagger-schemas - Endpoint específico para mostrar schemas
export async function GET(request: NextRequest) {
  try {
    const baseUrl = process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.NODE_ENV === "production"
        ? "https://amaxoft-admin-amaxofts-projects.vercel.app"
        : "http://localhost:3000";

    const schemasOnlySpec = {
      openapi: "3.0.0",
      info: {
        title: "AMAXOFT API - Schemas",
        version: "1.0.0",
        description: "Esquemas de datos del sistema AMAXOFT",
      },
      servers: [
        {
          url: baseUrl,
          description: "Servidor AMAXOFT",
        },
      ],
      paths: {
        "/api/schemas": {
          get: {
            summary: "Obtener todos los schemas",
            description: "Endpoint de prueba para mostrar todos los schemas disponibles",
            tags: ["Schemas"],
            responses: {
              "200": {
                description: "Lista de schemas disponibles",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        schemas: {
                          type: "array",
                          items: {
                            type: "string",
                          },
                          example: [
                            "User",
                            "Quotation",
                            "Project",
                            "Notification",
                            "Error",
                            "Success",
                          ],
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
      components: {
        schemas: {
          User: {
            type: "object",
            required: ["id", "email", "name", "role"],
            properties: {
              id: {
                type: "string",
                description: "ID único del usuario",
                example: "usr_123456789",
              },
              email: {
                type: "string",
                format: "email",
                description: "Email del usuario",
                example: "usuario@empresa.com",
              },
              name: {
                type: "string",
                description: "Nombre del usuario",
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
                description: "Rol del usuario en el sistema",
                example: "USPR",
              },
              customId: {
                type: "string",
                description: "ID alfanumérico personalizado",
                example: "USR001",
              },
              currentMembershipId: {
                type: "string",
                description: "ID de la membresía actual",
                example: "mem_123456789",
              },
              companyName: {
                type: "string",
                description: "Nombre de la empresa",
                example: "Empresa ABC S.A.S.",
              },
              profilePhoto: {
                type: "string",
                format: "uri",
                description: "URL de la foto de perfil",
                example: "https://example.com/photos/user123.jpg",
              },
              isActive: {
                type: "boolean",
                description: "Estado activo del usuario",
                example: true,
              },
              createdAt: {
                type: "string",
                format: "date-time",
                description: "Fecha de creación",
                example: "2024-01-15T10:30:00Z",
              },
              updatedAt: {
                type: "string",
                format: "date-time",
                description: "Fecha de actualización",
                example: "2024-01-15T10:30:00Z",
              },
            },
          },
          Quotation: {
            type: "object",
            required: ["id", "consecutiveNumber", "userId", "finalTotal", "status"],
            properties: {
              id: {
                type: "string",
                description: "ID único de la cotización",
                example: "quo_123456789",
              },
              consecutiveNumber: {
                type: "string",
                description: "Número consecutivo de la cotización",
                example: "COT-2024-001",
              },
              userId: {
                type: "string",
                description: "ID del usuario",
                example: "usr_123456789",
              },
              membershipId: {
                type: "string",
                description: "ID de la membresía",
                example: "mem_123456789",
              },
              contractPlanId: {
                type: "string",
                description: "ID del plan de contrato",
                example: "plan_123456789",
              },
              subtotal: {
                type: "number",
                description: "Subtotal de la cotización",
                example: 1000000,
              },
              membershipDiscount: {
                type: "number",
                description: "Descuento por membresía",
                example: 50000,
              },
              contractDiscount: {
                type: "number",
                description: "Descuento por plan de contrato",
                example: 100000,
              },
              totalDiscount: {
                type: "number",
                description: "Descuento total",
                example: 150000,
              },
              finalTotal: {
                type: "number",
                description: "Total final",
                example: 850000,
              },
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
                example: "OPEN",
              },
              validity: {
                type: "string",
                format: "date-time",
                description: "Fecha de validez",
                example: "2024-02-15T10:30:00Z",
              },
              clientName: {
                type: "string",
                description: "Nombre del cliente",
                example: "María García",
              },
              clientEmail: {
                type: "string",
                format: "email",
                description: "Email del cliente",
                example: "maria@empresa.com",
              },
              clientPhone: {
                type: "string",
                description: "Teléfono del cliente",
                example: "+57 300 123 4567",
              },
              clientCompany: {
                type: "string",
                description: "Empresa del cliente",
                example: "Empresa XYZ Ltda.",
              },
              createdAt: {
                type: "string",
                format: "date-time",
                description: "Fecha de creación",
                example: "2024-01-15T10:30:00Z",
              },
              updatedAt: {
                type: "string",
                format: "date-time",
                description: "Fecha de actualización",
                example: "2024-01-15T10:30:00Z",
              },
            },
          },
          Project: {
            type: "object",
            required: ["id", "name", "status"],
            properties: {
              id: {
                type: "string",
                description: "ID único del proyecto",
                example: "proj_123456789",
              },
              userId: {
                type: "string",
                description: "ID del usuario",
                example: "usr_123456789",
              },
              quotationId: {
                type: "string",
                description: "ID de la cotización",
                example: "quo_123456789",
              },
              orderId: {
                type: "string",
                description: "ID de la orden",
                example: "ord_123456789",
              },
              name: {
                type: "string",
                description: "Nombre del proyecto",
                example: "Implementación Sistema Contable",
              },
              description: {
                type: "string",
                description: "Descripción del proyecto",
                example: "Implementación completa del sistema contable AMAXOFT",
              },
              status: {
                type: "string",
                enum: ["PLANNING", "IN_PROGRESS", "COMPLETED", "CANCELLED"],
                description: "Estado del proyecto",
                example: "PLANNING",
              },
              startDate: {
                type: "string",
                format: "date-time",
                description: "Fecha de inicio",
                example: "2024-02-01T09:00:00Z",
              },
              endDate: {
                type: "string",
                format: "date-time",
                description: "Fecha de fin",
                example: "2024-03-01T17:00:00Z",
              },
              createdAt: {
                type: "string",
                format: "date-time",
                description: "Fecha de creación",
                example: "2024-01-15T10:30:00Z",
              },
            },
          },
          Notification: {
            type: "object",
            required: ["id", "userId", "type", "title", "message"],
            properties: {
              id: {
                type: "string",
                description: "ID único de la notificación",
                example: "notif_123456789",
              },
              userId: {
                type: "string",
                description: "ID del usuario",
                example: "usr_123456789",
              },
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
                example: "QUOTATION_CREATED",
              },
              title: {
                type: "string",
                description: "Título de la notificación",
                example: "Nueva cotización creada",
              },
              message: {
                type: "string",
                description: "Mensaje de la notificación",
                example: "Se ha creado una nueva cotización con número COT-2024-001",
              },
              channel: {
                type: "string",
                enum: ["EMAIL", "SMS", "WHATSAPP", "IN_APP"],
                description: "Canal de notificación",
                example: "IN_APP",
              },
              sent: {
                type: "boolean",
                description: "Estado de envío",
                example: true,
              },
              read: {
                type: "boolean",
                description: "Estado de lectura",
                example: false,
              },
              createdAt: {
                type: "string",
                format: "date-time",
                description: "Fecha de creación",
                example: "2024-01-15T10:30:00Z",
              },
            },
          },
          Error: {
            type: "object",
            required: ["success", "error"],
            properties: {
              success: {
                type: "boolean",
                example: false,
                description: "Indica si la operación fue exitosa",
              },
              error: {
                type: "string",
                description: "Mensaje de error",
                example: "Usuario no encontrado",
              },
              code: {
                type: "string",
                description: "Código de error",
                example: "USER_NOT_FOUND",
              },
              details: {
                type: "array",
                items: { type: "object" },
                description: "Detalles del error",
                example: [{ field: "email", message: "Email es requerido" }],
              },
            },
          },
          Success: {
            type: "object",
            required: ["success"],
            properties: {
              success: {
                type: "boolean",
                example: true,
                description: "Indica si la operación fue exitosa",
              },
              data: {
                type: "object",
                description: "Datos de respuesta",
                example: { id: "usr_123456789", name: "Juan Pérez" },
              },
              message: {
                type: "string",
                description: "Mensaje de éxito",
                example: "Operación completada exitosamente",
              },
            },
          },
        },
      },
    };

    return NextResponse.json(schemasOnlySpec, {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  } catch (error) {
    console.error("Error generando schemas:", error);
    return NextResponse.json({ success: false, error: "Error generando schemas" }, { status: 500 });
  }
}
