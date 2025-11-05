import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/middleware/auth";
import { validateQuery, validateBody } from "@/middleware/validation";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { notificationService } from "@/services/notificationService";
import { NotificationType, NotificationChannel } from "@prisma/client";

// Esquemas de validación
const getNotificationsQuerySchema = z.object({
  userId: z.string().optional(),
  type: z.nativeEnum(NotificationType).optional(),
  channel: z.nativeEnum(NotificationChannel).optional(),
  sent: z
    .string()
    .transform((val) => val === "true")
    .optional(),
  read: z
    .string()
    .transform((val) => val === "true")
    .optional(),
  dateFrom: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  dateTo: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  page: z
    .string()
    .transform((val) => parseInt(val) || 1)
    .optional(),
  limit: z
    .string()
    .transform((val) => parseInt(val) || 10)
    .optional(),
});

const createNotificationSchema = z.object({
  userId: z.string().min(1),
  type: z.nativeEnum(NotificationType),
  title: z.string().min(1),
  message: z.string().min(1),
  channel: z.nativeEnum(NotificationChannel),
  metadata: z.record(z.string(), z.any()).optional(),
});

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Listar notificaciones
 *     description: Obtiene una lista paginada de notificaciones con filtros opcionales
 *     tags: [Notificaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Filtrar por ID de usuario
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [QUOTATION_APPROVED, QUOTATION_REJECTED, PAYMENT_RECEIVED, PAYMENT_FAILED, MEMBERSHIP_EXPIRED, SYSTEM_MAINTENANCE, GENERAL]
 *         description: Filtrar por tipo de notificación
 *       - in: query
 *         name: channel
 *         schema:
 *           type: string
 *           enum: [EMAIL, SMS, PUSH, IN_APP]
 *         description: Filtrar por canal de notificación
 *       - in: query
 *         name: sent
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado de envío
 *       - in: query
 *         name: read
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado de lectura
 *       - in: query
 *         name: dateFrom
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar desde fecha
 *       - in: query
 *         name: dateTo
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar hasta fecha
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Elementos por página
 *     responses:
 *       200:
 *         description: Lista de notificaciones obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     notifications:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             example: "notif123"
 *                           userId:
 *                             type: string
 *                             example: "user456"
 *                           type:
 *                             type: string
 *                             enum: [QUOTATION_APPROVED, QUOTATION_REJECTED, PAYMENT_RECEIVED, PAYMENT_FAILED, MEMBERSHIP_EXPIRED, SYSTEM_MAINTENANCE, GENERAL]
 *                             example: "QUOTATION_APPROVED"
 *                           title:
 *                             type: string
 *                             example: "Cotización Aprobada"
 *                           message:
 *                             type: string
 *                             example: "Su cotización #COT001 ha sido aprobada"
 *                           channel:
 *                             type: string
 *                             enum: [EMAIL, SMS, PUSH, IN_APP]
 *                             example: "EMAIL"
 *                           sent:
 *                             type: boolean
 *                             example: true
 *                           read:
 *                             type: boolean
 *                             example: false
 *                           sentAt:
 *                             type: string
 *                             format: date-time
 *                             example: "2024-01-15T10:30:00Z"
 *                           readAt:
 *                             type: string
 *                             format: date-time
 *                             example: null
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                             example: "2024-01-15T10:30:00Z"
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         total:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *   post:
 *     summary: Crear notificación
 *     description: Crea una nueva notificación en el sistema
 *     tags: [Notificaciones]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - type
 *               - title
 *               - message
 *               - channel
 *             properties:
 *               userId:
 *                 type: string
 *                 example: "user456"
 *               type:
 *                 type: string
 *                 enum: [QUOTATION_APPROVED, QUOTATION_REJECTED, PAYMENT_RECEIVED, PAYMENT_FAILED, MEMBERSHIP_EXPIRED, SYSTEM_MAINTENANCE, GENERAL]
 *                 example: "QUOTATION_APPROVED"
 *               title:
 *                 type: string
 *                 example: "Cotización Aprobada"
 *               message:
 *                 type: string
 *                 example: "Su cotización #COT001 ha sido aprobada"
 *               channel:
 *                 type: string
 *                 enum: [EMAIL, SMS, PUSH, IN_APP]
 *                 example: "EMAIL"
 *               metadata:
 *                 type: object
 *                 example: {"quotationId": "COT001", "amount": 150000}
 *     responses:
 *       201:
 *         description: Notificación creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: "notif123"
 *                     userId:
 *                       type: string
 *                       example: "user456"
 *                     type:
 *                       type: string
 *                       example: "QUOTATION_APPROVED"
 *                     title:
 *                       type: string
 *                       example: "Cotización Aprobada"
 *                     message:
 *                       type: string
 *                       example: "Su cotización #COT001 ha sido aprobada"
 *                     channel:
 *                       type: string
 *                       example: "EMAIL"
 *                     sent:
 *                       type: boolean
 *                       example: false
 *                     read:
 *                       type: boolean
 *                       example: false
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-15T10:30:00Z"
 *       400:
 *         description: Datos de entrada inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// GET /api/notifications - Listar notificaciones
export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.GENERAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: [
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
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Validación de query parameters
    const queryResult = await validateQuery(request, getNotificationsQuerySchema);
    if (!queryResult.success) {
      return queryResult.response!;
    }

    const filters = queryResult.data!;
    const notifications = await notificationService.getNotifications(filters);

    return NextResponse.json({
      success: true,
      data: notifications,
    });
  } catch (error) {
    console.error("Error en GET /api/notifications:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

// POST /api/notifications - Crear notificación
export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.CREATE);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Validación del body
    const bodyResult = await validateBody(request, createNotificationSchema);
    if (!bodyResult.success) {
      return bodyResult.response!;
    }

    const notificationData = bodyResult.data!;

    // Crear notificación
    const notification = await notificationService.createNotification(notificationData);

    // Enviar notificación
    const sendResult = await notificationService.sendNotification(notification.id);

    return NextResponse.json(
      {
        success: true,
        data: notification,
        sent: sendResult.success,
        message: "Notificación creada exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
          details: error.issues,
        },
        { status: 400 }
      );
    }

    console.error("Error en POST /api/notifications:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
