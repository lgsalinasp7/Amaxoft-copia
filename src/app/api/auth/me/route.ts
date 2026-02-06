import { NextRequest, NextResponse } from "next/server";
import { createApiHandler } from "@/lib/api-handler";
import { prisma } from "@/lib/prisma";
import { ALLOWED_AUTH_ROLES } from "@/lib/constants/roles";
import { USER_BASIC_SELECT, createUserResponse } from "@/lib/user-transformers";
import { RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Obtener información del usuario actual
 *     description: Retorna la información de la sesión del usuario autenticado
 *     tags: [Autenticación]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Información del usuario obtenida exitosamente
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
 *                     user:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           example: "user123"
 *                         email:
 *                           type: string
 *                           example: "usuario@empresa.com"
 *                         name:
 *                           type: string
 *                           example: "Juan Pérez"
 *                         role:
 *                           type: string
 *                           enum: [USST, USPR, USPL, ASIN, ASEX, ADM1, ADM2, CEO1, CEO2, CEO3, CEOM]
 *                           example: "USST"
 *                         customId:
 *                           type: string
 *                           example: "USR001"
 *                         currentMembershipId:
 *                           type: string
 *                           example: "MEM001"
 *                         companyName:
 *                           type: string
 *                           example: "Empresa S.A.S"
 *                         profilePhoto:
 *                           type: string
 *                           format: uri
 *                           example: "https://example.com/photo.jpg"
 *                         isActive:
 *                           type: boolean
 *                           example: true
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *                           example: "2024-01-15T10:30:00Z"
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
export const GET = createApiHandler(
  {
    action: "get_current_user",
    auth: {
      required: true,
      roles: ALLOWED_AUTH_ROLES,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
    csrf: false, // GET no requiere CSRF
  },
  async ({ user, logger }) => {
    if (!user) {
      logger.warn({}, "User not authenticated");
      throw new Error("Usuario no autenticado");
    }

    // Obtener datos completos del usuario desde la base de datos incluyendo profile
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        ...USER_BASIC_SELECT,
        profileCompleted: true,
        profile: {
          select: {
            id: true,
            profileValidated: true,
          },
        },
      },
    });

    if (!dbUser) {
      logger.warn({ userId: user.id }, "User not found in database");
      throw new Error("Usuario no encontrado");
    }

    // Crear respuesta base del usuario
    const userResponse = createUserResponse({
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role,
      customId: dbUser.customId,
      currentMembershipId: dbUser.currentMembershipId,
      companyName: dbUser.companyName,
      profilePhoto: dbUser.profilePhoto,
      hasCompletedPurchase: dbUser.hasCompletedPurchase,
      purchaseDate: dbUser.purchaseDate,
      membershipId: dbUser.membershipId,
      isActive: dbUser.isActive,
      createdAt: dbUser.createdAt,
    });

    // Retornar objeto plano - createApiHandler lo envuelve en { success: true, data: ... }
    return {
      user: {
        ...userResponse,
        profileCompleted: dbUser.profileCompleted ?? false,
        profile: dbUser.profile
          ? {
              id: dbUser.profile.id,
              profileValidated: dbUser.profile.profileValidated ?? false,
            }
          : null,
      },
    };
  }
);
