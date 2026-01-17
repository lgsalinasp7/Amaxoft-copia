import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { withRateLimit, RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { handleApiError } from "@/lib/error-handler";
import { prisma } from "@/lib/prisma";
import { ALLOWED_AUTH_ROLES } from "@/lib/constants/roles";
import { USER_BASIC_SELECT, createUserResponse } from "@/lib/user-transformers";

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
export async function GET(request: NextRequest) {
  try {
    // #region agent log (debug-session)
    if (process.env.NODE_ENV === "development") {
      fetch("http://127.0.0.1:7242/ingest/27ec3928-aff3-4645-a1a6-ea6c2289c6f8", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: "debug-session",
          runId: "post-fix",
          hypothesisId: "H2",
          location: "src/app/api/auth/me/route.ts:GET:entry",
          message: "Entered /api/auth/me",
          data: {
            pathname: new URL(request.url).pathname,
            hasAccessTokenCookie: !!request.cookies?.get?.("accessToken")?.value,
            hasAuthorizationHeader: !!request.headers?.get?.("authorization"),
          },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
    }
    // #endregion

    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.GENERAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación usando constantes de roles
    const authResult = await withAuth(request, {
      requiredRoles: ALLOWED_AUTH_ROLES,
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const authUser = authResult.context!.user;

    // #region agent log (debug-session)
    if (process.env.NODE_ENV === "development") {
      fetch("http://127.0.0.1:7242/ingest/27ec3928-aff3-4645-a1a6-ea6c2289c6f8", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: "debug-session",
          runId: "post-fix",
          hypothesisId: "H3",
          location: "src/app/api/auth/me/route.ts:GET:after-withAuth",
          message: "withAuth succeeded in /api/auth/me",
          data: {
            userIdPrefix: authUser?.id ? String(authUser.id).slice(0, 6) : null,
            role: authUser?.role || null,
          },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
    }
    // #endregion

    // Obtener datos completos del usuario desde la base de datos incluyendo profile
    const dbUser = await prisma.user.findUnique({
      where: { id: authUser.id },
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
      // #region agent log (debug-session)
      if (process.env.NODE_ENV === "development") {
        fetch("http://127.0.0.1:7242/ingest/27ec3928-aff3-4645-a1a6-ea6c2289c6f8", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: "debug-session",
            runId: "post-fix",
            hypothesisId: "H5",
            location: "src/app/api/auth/me/route.ts:GET:user-not-found",
            message: "User not found in DB for JWT userId",
            data: {
              userIdPrefix: authUser?.id ? String(authUser.id).slice(0, 6) : null,
            },
            timestamp: Date.now(),
          }),
        }).catch(() => {});
      }
      // #endregion
      return NextResponse.json({ success: false, error: "Usuario no encontrado" }, { status: 404 });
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

    // Agregar información del perfil de forma segura
    // #region agent log (debug-session)
    if (process.env.NODE_ENV === "development") {
      fetch("http://127.0.0.1:7242/ingest/27ec3928-aff3-4645-a1a6-ea6c2289c6f8", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: "debug-session",
          runId: "post-fix",
          hypothesisId: "H3",
          location: "src/app/api/auth/me/route.ts:GET:success",
          message: "/api/auth/me returning success",
          data: {
            userIdPrefix: dbUser?.id ? String(dbUser.id).slice(0, 6) : null,
            role: dbUser?.role || null,
            hasCompletedPurchase: !!dbUser?.hasCompletedPurchase,
          },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
    }
    // #endregion
    return NextResponse.json({
      success: true,
      data: {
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
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
