import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/middleware/auth";
import { validateBody } from "@/middleware/validation";
import { handleApiError } from "@/lib/error-handler";
import { mercadoPagoService } from "@/services/mercadoPagoService";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

// Esquema de validación
const createSubscriptionSchema = z.object({
  membershipId: z.string().min(1, "ID de membresía requerido"),
  userId: z.string().optional(), // Opcional, por defecto usa el usuario autenticado
});

/**
 * POST /api/subscriptions/create
 * Crear suscripción recurrente en Mercado Pago para una membresía
 */
export async function POST(request: NextRequest) {
  try {
    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ["USST", "USPR", "USPL", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const { user } = authResult.context!;

    // Validación del body
    const bodyResult = await validateBody(request, createSubscriptionSchema);
    if (!bodyResult.success) {
      return bodyResult.response!;
    }

    const { membershipId, userId: targetUserId } = bodyResult.data!;
    const finalUserId = targetUserId || user.id;

    logger.info(
      { userId: finalUserId, membershipId },
      "Creating subscription for membership"
    );

    // Verificar que la membresía existe
    const membership = await prisma.membership.findUnique({
      where: { id: membershipId },
    });

    if (!membership) {
      return NextResponse.json(
        { success: false, error: "Membresía no encontrada" },
        { status: 404 }
      );
    }

    // Verificar que el usuario existe
    const targetUser = await prisma.user.findUnique({
      where: { id: finalUserId },
    });

    if (!targetUser) {
      return NextResponse.json(
        { success: false, error: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    // Crear suscripción en Mercado Pago
    const subscription = await mercadoPagoService.createSubscription({
      reason: `Membresía ${membership.name} - Amaxoft`,
      auto_recurring: {
        frequency: 1,
        frequency_type: "months",
        transaction_amount: Number(membership.price),
        currency_id: "COP",
      },
      back_url: `${process.env.NEXT_PUBLIC_APP_URL}/subscription/success?membership=${membershipId}`,
      payer_email: targetUser.email,
      external_reference: `${finalUserId}-${membershipId}`,
    });

    // Guardar referencia de la suscripción en el metadata del usuario
    await prisma.user.update({
      where: { id: finalUserId },
      data: {
        membershipId: membershipId,
        // Podríamos agregar un campo subscriptionId en el futuro
      },
    });

    logger.info(
      {
        subscriptionId: subscription.id,
        userId: finalUserId,
        membershipId,
        amount: membership.price,
      },
      "Subscription created successfully"
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          subscriptionId: subscription.id,
          status: subscription.status,
          initPoint: subscription.init_point,
          membership: {
            id: membership.id,
            name: membership.name,
            price: membership.price,
          },
        },
        message: "Suscripción creada exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error({ error }, "Error creating subscription");
    return handleApiError(error);
  }
}

