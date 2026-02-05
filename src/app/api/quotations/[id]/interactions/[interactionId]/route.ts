import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/lib/logger";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ContactType } from "@prisma/client";

const paramsSchema = z.object({
  id: z.string().min(1),
  interactionId: z.string().min(1),
});

const updateInteractionSchema = z.object({
  contactType: z.nativeEnum(ContactType).optional(),
  type: z.string().min(1).optional(),
  subject: z.string().optional(),
  notes: z.string().min(1).optional(),
  duration: z.number().int().positive().optional(),
  scheduledAt: z.string().datetime().optional(),
  completedAt: z.string().datetime().optional(),
  outcome: z.string().optional(),
});

/**
 * @swagger
 * /api/quotations/{id}/interactions/{interactionId}:
 *   patch:
 *     summary: Actualizar interacción
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 *   delete:
 *     summary: Eliminar interacción
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; interactionId: string }> }
) {
  try {
    const authResult = await withAuth(request, {
      requiredRoles: ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;
    const resolvedParams = await params;
    const validation = paramsSchema.safeParse(resolvedParams);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Parámetros inválidos",
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const { id: quotationId, interactionId } = validation.data;
    const body = await request.json();
    const bodyValidation = updateInteractionSchema.safeParse(body);

    if (!bodyValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
          details: bodyValidation.error.issues,
        },
        { status: 400 }
      );
    }

    // Verificar que la interacción existe y pertenece a la cotización
    const interaction = await prisma.quotationInteraction.findUnique({
      where: { id: interactionId },
      include: {
        quotation: {
          include: {
            advisorQuotations: {
              include: {
                advisor: {
                  include: {
                    user: {
                      select: {
                        id: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!interaction || interaction.quotationId !== quotationId) {
      return NextResponse.json(
        { success: false, error: "Interacción no encontrada" },
        { status: 404 }
      );
    }

    // Verificar permisos: asesores solo pueden actualizar sus propias interacciones
    const isAdmin = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role);
    const isAdvisor = ["ASIN", "ASEX"].includes(user.role);

    if (isAdvisor) {
      const advisor = await prisma.advisor.findUnique({
        where: { userId: user.id },
      });

      if (!advisor || interaction.advisorId !== advisor.id) {
        return NextResponse.json(
          { success: false, error: "No tienes permisos para modificar esta interacción" },
          { status: 403 }
        );
      }
    }

    // Actualizar interacción
    const updateData: Record<string, unknown> = {};
    if (bodyValidation.data.contactType !== undefined)
      updateData.contactType = bodyValidation.data.contactType;
    if (bodyValidation.data.type !== undefined) updateData.type = bodyValidation.data.type;
    if (bodyValidation.data.subject !== undefined) updateData.subject = bodyValidation.data.subject;
    if (bodyValidation.data.notes !== undefined) updateData.notes = bodyValidation.data.notes;
    if (bodyValidation.data.duration !== undefined)
      updateData.duration = bodyValidation.data.duration;
    if (bodyValidation.data.scheduledAt !== undefined) {
      updateData.scheduledAt = bodyValidation.data.scheduledAt
        ? new Date(bodyValidation.data.scheduledAt)
        : null;
    }
    if (bodyValidation.data.completedAt !== undefined) {
      updateData.completedAt = bodyValidation.data.completedAt
        ? new Date(bodyValidation.data.completedAt)
        : null;
    }
    if (bodyValidation.data.outcome !== undefined) updateData.outcome = bodyValidation.data.outcome;

    const updatedInteraction = await prisma.quotationInteraction.update({
      where: { id: interactionId },
      data: updateData,
      include: {
        advisor: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                customId: true,
              },
            },
          },
        },
      },
    });

    logger.info(
      {
        interactionId,
        quotationId,
        updatedBy: user.customId,
      },
      "Quotation interaction updated"
    );

    return NextResponse.json({
      success: true,
      data: {
        interaction: updatedInteraction,
      },
      message: "Interacción actualizada exitosamente",
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; interactionId: string }> }
) {
  try {
    const authResult = await withAuth(request, {
      requiredRoles: ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;
    const resolvedParams = await params;
    const validation = paramsSchema.safeParse(resolvedParams);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Parámetros inválidos",
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const { id: quotationId, interactionId } = validation.data;

    // Verificar que la interacción existe y pertenece a la cotización
    const interaction = await prisma.quotationInteraction.findUnique({
      where: { id: interactionId },
    });

    if (!interaction || interaction.quotationId !== quotationId) {
      return NextResponse.json(
        { success: false, error: "Interacción no encontrada" },
        { status: 404 }
      );
    }

    // Verificar permisos: asesores solo pueden eliminar sus propias interacciones
    const isAdmin = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role);
    const isAdvisor = ["ASIN", "ASEX"].includes(user.role);

    if (isAdvisor) {
      const advisor = await prisma.advisor.findUnique({
        where: { userId: user.id },
      });

      if (!advisor || interaction.advisorId !== advisor.id) {
        return NextResponse.json(
          { success: false, error: "No tienes permisos para eliminar esta interacción" },
          { status: 403 }
        );
      }
    }

    // Eliminar interacción
    await prisma.quotationInteraction.delete({
      where: { id: interactionId },
    });

    logger.info(
      {
        interactionId,
        quotationId,
        deletedBy: user.customId,
      },
      "Quotation interaction deleted"
    );

    return NextResponse.json({
      success: true,
      message: "Interacción eliminada exitosamente",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
