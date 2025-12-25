import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { logger } from "@/lib/logger";
import { handleApiError } from "@/lib/error-handler";
import { prisma } from "@/lib/prisma";

/**
 * @swagger
 * /api/payments/complete:
 *   post:
 *     summary: Completar pago y habilitar acceso al dashboard
 *     description: Actualiza el estado de compra del usuario para habilitar acceso al dashboard
 *     tags: [Pagos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quotationId
 *             properties:
 *               quotationId:
 *                 type: string
 *                 example: "COT-2025-00123"
 *     responses:
 *       200:
 *         description: Pago completado exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 */
export async function POST(request: NextRequest) {
  logger.info({}, "Payment completion process started");

  try {
    const authResult = await withAuth(request);
    if (!authResult.success) {
      return authResult.response!;
    }

    const { user } = authResult.context!;
    const body = await request.json();
    const { quotationId } = body;

    if (!quotationId) {
      return NextResponse.json(
        { success: false, error: "ID de cotización requerido" },
        { status: 400 }
      );
    }

    logger.debug(
      { userId: user.id, email: user.email, quotationId },
      "Processing payment completion"
    );

    // Buscar la cotización
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        membership: true,
        quotationItems: true,
      },
    });

    if (!quotation) {
      return NextResponse.json(
        { success: false, error: "Cotización no encontrada" },
        { status: 404 }
      );
    }

    // Verificar que la cotización pertenece al usuario
    if (quotation.userId !== user.id) {
      return NextResponse.json(
        { success: false, error: "No tienes permisos para esta cotización" },
        { status: 403 }
      );
    }

    // Actualizar estado de compra del usuario
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        hasCompletedPurchase: true,
        purchaseDate: new Date(),
        ...(quotation.membershipId && {
          membershipId: quotation.membershipId,
          currentMembershipId: quotation.membershipId,
        }),
      },
    });

    // Actualizar estado de la cotización
    await prisma.quotation.update({
      where: { id: quotationId },
      data: {
        status: "PAID",
        paidAt: new Date(),
      },
    });

    // Crear historial de membresía solo si hay membresía
    if (quotation.membershipId && quotation.membership) {
      await prisma.membershipHistory.create({
        data: {
          userId: user.id,
          membershipId: quotation.membershipId,
          startDate: new Date(),
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 año
          price: quotation.membership.price,
          status: "ACTIVE",
          authorizedBy: user.id,
          changeReason: "Pago completado automáticamente",
        },
      });
    }

    logger.info(
      { userId: user.id, email: user.email, quotationId },
      "Payment completed successfully"
    );

    return NextResponse.json({
      success: true,
      message: "Pago completado exitosamente. Acceso al dashboard habilitado.",
      data: {
        hasCompletedPurchase: true,
        purchaseDate: updatedUser.purchaseDate,
        membershipId: updatedUser.membershipId,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
