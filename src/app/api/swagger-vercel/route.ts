import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";

// GET /api/swagger-vercel - Especificación de Swagger optimizada para Vercel
export async function GET(request: NextRequest) {
  try {
    const baseUrl = process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.NODE_ENV === "production"
        ? "https://amaxoft-admin-bzt1fxmdg-amaxofts-projects.vercel.app"
        : "http://localhost:3000";

    const vercelOptimizedSpec = {
      openapi: "3.0.0",
      info: {
        title: "AMAXOFT API",
        version: "1.0.0",
        description:
          "API REST para el sistema de gestión empresarial AMAXOFT - Optimizada para Vercel",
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
        "/api/memberships": {
          get: {
            summary: "Listar membresías",
            description: "Obtiene todas las membresías activas del sistema (público)",
            tags: ["Membresías"],
            parameters: [
              {
                name: "popular",
                in: "query",
                schema: { type: "boolean" },
                description: "Filtrar solo membresías populares",
              },
            ],
            responses: {
              "200": {
                description: "Lista de membresías obtenida exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "array",
                          items: {
                            type: "object",
                            properties: {
                              id: { type: "string" },
                              name: { type: "string" },
                              price: { type: "number" },
                              period: { type: "string" },
                              discount: { type: "integer" },
                              features: { type: "array", items: { type: "string" } },
                              color: { type: "string" },
                              bgGradient: { type: "string" },
                              popular: { type: "boolean" },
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
          post: {
            summary: "Crear membresía",
            description: "Crea una nueva membresía en el sistema (requiere autenticación)",
            tags: ["Membresías"],
            security: [{ bearerAuth: [] }],
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["name", "price", "period", "features"],
                    properties: {
                      name: { type: "string", example: "DIAMOND" },
                      price: { type: "number", example: 1800000 },
                      period: { type: "string", example: "COP/año" },
                      discount: { type: "number", example: 15 },
                      features: {
                        type: "array",
                        items: { type: "string" },
                        example: ["Servidor dedicado", "Soporte 24/7"],
                      },
                      color: { type: "string", example: "#9333ea" },
                      bgGradient: { type: "string", example: "from-purple-500 to-purple-700" },
                      popular: { type: "boolean", example: false },
                    },
                  },
                },
              },
            },
            responses: {
              "201": {
                description: "Membresía creada exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { type: "object" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/memberships/{id}": {
          get: {
            summary: "Obtener membresía por ID",
            description: "Obtiene los detalles de una membresía específica",
            tags: ["Membresías"],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID de la membresía",
              },
            ],
            responses: {
              "200": {
                description: "Membresía obtenida exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { type: "object" },
                      },
                    },
                  },
                },
              },
              "404": {
                description: "Membresía no encontrada",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: false },
                        error: { type: "string", example: "Membresía no encontrada" },
                      },
                    },
                  },
                },
              },
            },
          },
          put: {
            summary: "Actualizar membresía",
            description: "Actualiza los datos de una membresía existente (requiere autenticación)",
            tags: ["Membresías"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID de la membresía",
              },
            ],
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      name: { type: "string" },
                      price: { type: "number" },
                      period: { type: "string" },
                      discount: { type: "number" },
                      features: { type: "array", items: { type: "string" } },
                      popular: { type: "boolean" },
                      isActive: { type: "boolean" },
                    },
                  },
                },
              },
            },
            responses: {
              "200": {
                description: "Membresía actualizada exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { type: "object" },
                      },
                    },
                  },
                },
              },
            },
          },
          delete: {
            summary: "Eliminar membresía",
            description: "Elimina una membresía del sistema (requiere autenticación)",
            tags: ["Membresías"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID de la membresía",
              },
            ],
            responses: {
              "200": {
                description: "Membresía eliminada exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string", example: "Membresía eliminada exitosamente" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/memberships/acquire": {
          post: {
            summary: "Adquirir membresía",
            description: "Permite a un usuario adquirir una membresía",
            tags: ["Membresías"],
            security: [{ bearerAuth: [] }],
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["userId", "membershipId"],
                    properties: {
                      userId: { type: "string" },
                      membershipId: { type: "string" },
                    },
                  },
                },
              },
            },
            responses: {
              "200": {
                description: "Membresía adquirida exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string" },
                        data: { type: "object" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/products": {
          get: {
            summary: "Listar productos",
            description: "Obtiene todos los productos activos con filtros opcionales (público)",
            tags: ["Productos"],
            parameters: [
              {
                name: "categoryId",
                in: "query",
                schema: { type: "string" },
                description: "Filtrar por categoría",
              },
              {
                name: "search",
                in: "query",
                schema: { type: "string" },
                description: "Buscar por nombre o descripción",
              },
              {
                name: "minPrice",
                in: "query",
                schema: { type: "number" },
                description: "Precio mínimo",
              },
              {
                name: "maxPrice",
                in: "query",
                schema: { type: "number" },
                description: "Precio máximo",
              },
              {
                name: "page",
                in: "query",
                schema: { type: "integer", default: 1 },
                description: "Número de página",
              },
              {
                name: "limit",
                in: "query",
                schema: { type: "integer", default: 12 },
                description: "Elementos por página",
              },
            ],
            responses: {
              "200": {
                description: "Lista de productos obtenida exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "object",
                          properties: {
                            products: {
                              type: "array",
                              items: {
                                type: "object",
                                properties: {
                                  id: { type: "string" },
                                  name: { type: "string" },
                                  description: { type: "string" },
                                  price: { type: "number" },
                                  sku: { type: "string" },
                                  images: { type: "string" },
                                  stock: { type: "integer" },
                                  isActive: { type: "boolean" },
                                  categoryId: { type: "string" },
                                  category: {
                                    type: "object",
                                    properties: {
                                      id: { type: "string" },
                                      name: { type: "string" },
                                    },
                                  },
                                },
                              },
                            },
                            total: { type: "integer" },
                            page: { type: "integer" },
                            limit: { type: "integer" },
                            totalPages: { type: "integer" },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          post: {
            summary: "Crear producto",
            description: "Crea un nuevo producto en el sistema (requiere autenticación)",
            tags: ["Productos"],
            security: [{ bearerAuth: [] }],
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["name", "sku", "description", "categoryId", "basePrice"],
                    properties: {
                      name: { type: "string", example: "Sistema de Recursos Humanos" },
                      sku: { type: "string", example: "RRHH-2024" },
                      description: {
                        type: "string",
                        example: "Gestión completa de recursos humanos",
                      },
                      categoryId: { type: "string", example: "cm2xxx..." },
                      basePrice: { type: "number", example: 280000 },
                      stock: { type: "integer", example: 50 },
                      isActive: { type: "boolean", example: true },
                    },
                  },
                },
              },
            },
            responses: {
              "201": {
                description: "Producto creado exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { type: "object" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/products/{id}": {
          get: {
            summary: "Obtener producto por ID",
            description: "Obtiene los detalles completos de un producto específico (público)",
            tags: ["Productos"],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID del producto",
              },
            ],
            responses: {
              "200": {
                description: "Producto obtenido exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "object",
                          properties: {
                            id: { type: "string" },
                            name: { type: "string" },
                            description: { type: "string" },
                            price: { type: "number" },
                            sku: { type: "string" },
                            images: { type: "string" },
                            stock: { type: "integer" },
                            isActive: { type: "boolean" },
                            categoryId: { type: "string" },
                            category: {
                              type: "object",
                              properties: {
                                id: { type: "string" },
                                name: { type: "string" },
                                description: { type: "string" },
                              },
                            },
                            reviews: {
                              type: "array",
                              items: {
                                type: "object",
                                properties: {
                                  id: { type: "string" },
                                  rating: { type: "number" },
                                  comment: { type: "string" },
                                  isActive: { type: "boolean" },
                                  createdAt: { type: "string", format: "date-time" },
                                  user: {
                                    type: "object",
                                    properties: {
                                      name: { type: "string" },
                                      profilePhoto: { type: "string" },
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
                },
              },
              "404": {
                description: "Producto no encontrado",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: false },
                        error: { type: "string", example: "Producto no encontrado" },
                      },
                    },
                  },
                },
              },
            },
          },
          put: {
            summary: "Actualizar producto",
            description: "Actualiza los datos de un producto existente (requiere autenticación)",
            tags: ["Productos"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID del producto",
              },
            ],
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      name: { type: "string" },
                      description: { type: "string" },
                      basePrice: { type: "number" },
                      stock: { type: "integer" },
                      isActive: { type: "boolean" },
                    },
                  },
                },
              },
            },
            responses: {
              "200": {
                description: "Producto actualizado exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: { type: "object" },
                      },
                    },
                  },
                },
              },
            },
          },
          delete: {
            summary: "Eliminar producto",
            description: "Elimina un producto del sistema (requiere autenticación)",
            tags: ["Productos"],
            security: [{ bearerAuth: [] }],
            parameters: [
              {
                name: "id",
                in: "path",
                required: true,
                schema: { type: "string" },
                description: "ID del producto",
              },
            ],
            responses: {
              "200": {
                description: "Producto eliminado exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string", example: "Producto eliminado exitosamente" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        "/api/categories": {
          get: {
            summary: "Listar categorías",
            description: "Obtiene todas las categorías activas de productos (público)",
            tags: ["Productos"],
            responses: {
              "200": {
                description: "Lista de categorías obtenida exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "array",
                          items: {
                            type: "object",
                            properties: {
                              id: { type: "string" },
                              name: { type: "string" },
                              description: { type: "string" },
                              productCount: { type: "integer" },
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
        },
        "/api/auth/logout": {
          post: {
            summary: "Cerrar sesión",
            description: "Cerrar sesión del usuario",
            tags: ["Authentication"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Logout exitoso",
                content: {
                  "application/json": {
                    schema: {
                      $ref: "#/components/schemas/Success",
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
                description: "Perfil del usuario",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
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
        "/api/users": {
          post: {
            summary: "Crear usuario",
            description: "Crear un nuevo usuario",
            tags: ["Users"],
            security: [{ bearerAuth: [] }],
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      email: { type: "string", format: "email" },
                      name: { type: "string" },
                      role: { type: "string" },
                      customId: { type: "string" },
                      companyName: { type: "string" },
                    },
                    required: ["email", "name", "role"],
                  },
                },
              },
            },
            responses: {
              "201": {
                description: "Usuario creado exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          $ref: "#/components/schemas/User",
                        },
                        message: { type: "string", example: "Usuario creado exitosamente" },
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
                        data: {
                          $ref: "#/components/schemas/User",
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          put: {
            summary: "Actualizar usuario",
            description: "Actualizar información de un usuario",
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
                      name: { type: "string" },
                      email: { type: "string", format: "email" },
                      role: { type: "string" },
                      companyName: { type: "string" },
                    },
                  },
                },
              },
            },
            responses: {
              "200": {
                description: "Usuario actualizado exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          $ref: "#/components/schemas/User",
                        },
                        message: { type: "string", example: "Usuario actualizado exitosamente" },
                      },
                    },
                  },
                },
              },
            },
          },
          delete: {
            summary: "Eliminar usuario",
            description: "Eliminar un usuario del sistema",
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
                description: "Usuario eliminado exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      $ref: "#/components/schemas/Success",
                    },
                  },
                },
              },
            },
          },
        },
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
                          items: {
                            $ref: "#/components/schemas/Project",
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          post: {
            summary: "Crear proyecto",
            description: "Crear un nuevo proyecto",
            tags: ["Projects"],
            security: [{ bearerAuth: [] }],
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      name: { type: "string" },
                      description: { type: "string" },
                      userId: { type: "string" },
                      quotationId: { type: "string" },
                    },
                    required: ["name", "userId"],
                  },
                },
              },
            },
            responses: {
              "201": {
                description: "Proyecto creado exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          $ref: "#/components/schemas/Project",
                        },
                        message: { type: "string", example: "Proyecto creado exitosamente" },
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
                        data: {
                          $ref: "#/components/schemas/Project",
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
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
                          items: {
                            type: "object",
                            properties: {
                              id: { type: "string" },
                              amount: { type: "number" },
                              status: { type: "string" },
                              createdAt: { type: "string", format: "date-time" },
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
        },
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
                          items: {
                            type: "object",
                            properties: {
                              id: { type: "string" },
                              invoiceNumber: { type: "string" },
                              amount: { type: "number" },
                              status: { type: "string" },
                              createdAt: { type: "string", format: "date-time" },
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
        },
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
                          items: {
                            type: "object",
                            properties: {
                              id: { type: "string" },
                              customId: { type: "string" },
                              advisorType: { type: "string" },
                              specialization: { type: "array", items: { type: "string" } },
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
        },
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
                          items: {
                            type: "object",
                            properties: {
                              id: { type: "string" },
                              consecutiveNumber: { type: "string" },
                              amount: { type: "number" },
                              dueDate: { type: "string", format: "date-time" },
                              status: { type: "string" },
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
        },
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
                          items: {
                            type: "object",
                            properties: {
                              id: { type: "string" },
                              code: { type: "string" },
                              description: { type: "string" },
                              discountType: { type: "string" },
                              discountValue: { type: "number" },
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
        },
        "/api/analytics/overview": {
          get: {
            summary: "Obtener análisis general",
            description: "Obtener estadísticas generales del sistema",
            tags: ["Analytics"],
            security: [{ bearerAuth: [] }],
            responses: {
              "200": {
                description: "Análisis general",
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: {
                        success: { type: "boolean", example: true },
                        data: {
                          type: "object",
                          properties: {
                            totalUsers: { type: "number" },
                            totalQuotations: { type: "number" },
                            totalProjects: { type: "number" },
                            totalRevenue: { type: "number" },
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
        "/api/stats": {
          get: {
            summary: "Obtener estadísticas",
            description: "Obtener estadísticas del sistema",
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
                        data: {
                          type: "object",
                          properties: {
                            users: { type: "number" },
                            quotations: { type: "number" },
                            projects: { type: "number" },
                            payments: { type: "number" },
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
                      },
                    },
                  },
                },
              },
            },
          },
        },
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
          post: {
            summary: "Crear cotización",
            description: "Crear una nueva cotización",
            tags: ["Quotations"],
            security: [{ bearerAuth: [] }],
            requestBody: {
              required: true,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      userId: { type: "string" },
                      membershipId: { type: "string" },
                      contractPlanId: { type: "string" },
                      products: {
                        type: "array",
                        items: {
                          type: "object",
                          properties: {
                            productId: { type: "string" },
                            quantity: { type: "number" },
                            unitPrice: { type: "number" },
                          },
                        },
                      },
                      clientName: { type: "string" },
                      clientEmail: { type: "string", format: "email" },
                      clientPhone: { type: "string" },
                      clientCompany: { type: "string" },
                    },
                    required: [
                      "userId",
                      "membershipId",
                      "contractPlanId",
                      "products",
                      "clientName",
                      "clientEmail",
                      "clientPhone",
                    ],
                  },
                },
              },
            },
            responses: {
              "201": {
                description: "Cotización creada exitosamente",
                content: {
                  "application/json": {
                    schema: {
                      $ref: "#/components/schemas/Success",
                    },
                  },
                },
              },
            },
          },
        },
        "/api/notifications": {
          get: {
            summary: "Obtener notificaciones",
            description: "Listar notificaciones del usuario",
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
                          items: {
                            $ref: "#/components/schemas/Notification",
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
    };

    return NextResponse.json(vercelOptimizedSpec, {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error generating Swagger Vercel documentation"
    );
    return NextResponse.json(
      { success: false, error: "Error generando documentación para Vercel" },
      { status: 500 }
    );
  }
}
