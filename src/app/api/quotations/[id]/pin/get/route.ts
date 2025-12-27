import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { UserRole } from "@/types/auth-extended";

const quotationIdParamsSchema = z.object({
  id: z.string().min(1),
});

/**
 * @swagger
 * /api/quotations/{id}/pin/get:
 *   get:
 *     summary: Obtener PIN activo de una cotización (solo asesores y administradores)
 *     description: Obtiene el PIN activo de una cotización para que el asesor pueda verlo y enviarlo manualmente
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la cotización
 *     responses:
 *       200:
 *         description: PIN obtenido exitosamente
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: No tienes permisos para ver PINs
 *       404:
 *         description: No hay PIN activo para esta cotización
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Solo asesores y administradores pueden ver el PIN
    const allowedRoles: UserRole[] = [
      "ASIN",
      "ASEX",
      "ADM1",
      "ADM2",
      "CEO1",
      "CEO2",
      "CEO3",
      "CEOM",
    ];
    const authResult = await withAuth(request, {
      requiredRoles: allowedRoles,
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;

    // Verificación adicional de seguridad
    if (!allowedRoles.includes(user.role)) {
      return NextResponse.json(
        { success: false, error: "No tienes permisos para ver PINs" },
        { status: 403 }
      );
    }

    // Obtener parámetros
    const resolvedParams = await params;

    // Validación de parámetros
    const paramsValidation = quotationIdParamsSchema.safeParse(resolvedParams);
    if (!paramsValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Parámetros inválidos",
          details: paramsValidation.error.issues,
        },
        { status: 400 }
      );
    }

    const { id: quotationId } = paramsValidation.data;

    // Obtener PIN activo (no expirado y no bloqueado)
    const pinRecord = await prisma.quotationPin.findFirst({
      where: {
        quotationId,
        expiresAt: {
          gt: new Date(), // Solo PINs no expirados
        },
        isBlocked: false,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!pinRecord) {
      // No loggear como error, es comportamiento esperado cuando no hay PIN activo
      return NextResponse.json(
        {
          success: false,
          error: "No hay PIN activo para esta cotización",
          code: "NO_ACTIVE_PIN",
        },
        { status: 404 }
      );
    }

    // Calcular tiempo restante
    const now = new Date();
    const expiresAt = pinRecord.expiresAt;
    const expiresInMinutes = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60));
    const attemptsRemaining = pinRecord.maxAttempts - pinRecord.attempts;

    logger.info(
      {
        quotationId,
        pinId: pinRecord.id,
        expiresInMinutes,
        attemptsRemaining,
        viewedBy: user.id,
      },
      "PIN retrieved by advisor/admin"
    );

    return NextResponse.json({
      success: true,
      data: {
        quotationId: pinRecord.quotationId,
        pin: pinRecord.pin, // PIN visible para asesores/admins
        expiresAt: pinRecord.expiresAt,
        expiresInMinutes: Math.max(0, expiresInMinutes),
        attemptsRemaining: Math.max(0, attemptsRemaining),
        attempts: pinRecord.attempts,
        maxAttempts: pinRecord.maxAttempts,
        createdAt: pinRecord.createdAt,
        createdBy: pinRecord.createdBy,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
