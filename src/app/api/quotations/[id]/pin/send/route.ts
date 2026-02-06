import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";
import { PinService } from "@/services/pinService";
import { EmailService } from "@/services/emailService";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { ROLE_GROUPS } from "@/lib/constants/roles";

const quotationIdParamsSchema = z.object({
  id: z.string().min(1),
});

/**
 * @swagger
 * /api/quotations/{id}/pin/send:
 *   post:
 *     summary: Reenviar PIN de autorización por email
 *     description: Reenvía el PIN de autorización de una cotización al cliente por email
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
 *         description: PIN reenviado exitosamente
 *       400:
 *         description: No hay PIN generado para esta cotización
 *       401:
 *         description: No autorizado
 *       403:
 *         description: No tienes permisos para reenviar PINs
 *       404:
 *         description: Cotización no encontrada
 *       500:
 *         description: Error interno del servidor
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ROLE_GROUPS.STAFF,
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;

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

    // Verificar que la cotización existe
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            customId: true,
          },
        },
        pins: {
          where: {
            isBlocked: false,
            expiresAt: {
              gt: new Date(),
            },
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
      },
    });

    if (!quotation) {
      return NextResponse.json(
        { success: false, error: "Cotización no encontrada" },
        { status: 404 }
      );
    }

    // Verificar que hay un PIN activo
    if (!quotation.pins || quotation.pins.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "No hay PIN generado para esta cotización. Genera uno primero.",
        },
        { status: 400 }
      );
    }

    const activePin = quotation.pins[0];

    // Verificar que la cotización tiene un usuario asociado
    if (!quotation.user) {
      return NextResponse.json(
        {
          success: false,
          error: "La cotización no tiene un usuario asociado para enviar el PIN",
        },
        { status: 400 }
      );
    }

    // Reenviar el PIN por email
    try {
      await EmailService.sendAuthorizationPin(
        {
          id: quotation.user.id,
          name: quotation.user.name || "Usuario",
          email: quotation.user.email,
          customId: quotation.user.customId,
        },
        {
          id: quotation.id,
          consecutiveNumber: quotation.consecutiveNumber,
          clientName: quotation.clientName,
          clientEmail: quotation.clientEmail,
          finalTotal: Number(quotation.finalTotal),
          status: quotation.status,
          createdAt: quotation.createdAt,
        },
        activePin.pin
      );

      logger.info(
        {
          quotationId,
          email: quotation.user.email,
          userId: quotation.user.id,
        },
        "PIN re-sent successfully"
      );

      return NextResponse.json({
        success: true,
        message: "PIN reenviado exitosamente al cliente",
      });
    } catch (emailError) {
      logger.error(
        {
          quotationId,
          error: emailError instanceof Error ? emailError.message : String(emailError),
        },
        "Error re-sending PIN email"
      );

      return NextResponse.json(
        {
          success: false,
          error: "Error al reenviar el PIN por email",
          details: emailError instanceof Error ? emailError.message : String(emailError),
        },
        { status: 500 }
      );
    }
  } catch (error) {
    return handleApiError(error);
  }
}
