import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/middleware/auth";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/lib/logger";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ContactType } from "@prisma/client";

const quotationIdParamsSchema = z.object({
  id: z.string().min(1),
});

const createInteractionSchema = z.object({
  contactType: z.nativeEnum(ContactType),
  type: z.string().min(1),
  subject: z.string().optional(),
  notes: z.string().min(1),
  duration: z.number().int().positive().optional(),
  scheduledAt: z.string().datetime().optional(),
  completedAt: z.string().datetime().optional(),
  outcome: z.string().optional(),
});

/**
 * @swagger
 * /api/quotations/{id}/interactions:
 *   get:
 *     summary: Listar interacciones de una cotización
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await withAuth(request, {
      requiredRoles: ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;
    const { id: quotationId } = await params;

    // Validar parámetros
    const paramsValidation = quotationIdParamsSchema.safeParse({ id: quotationId });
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

    // Verificar que la cotización existe y el usuario tiene acceso
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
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
    });

    if (!quotation) {
      return NextResponse.json(
        { success: false, error: "Cotización no encontrada" },
        { status: 404 }
      );
    }

    // Verificar permisos: asesores solo pueden ver interacciones de sus cotizaciones
    const isAdmin = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role);
    const isAdvisor = ["ASIN", "ASEX"].includes(user.role);

    if (isAdvisor) {
      const advisor = await prisma.advisor.findUnique({
        where: { userId: user.id },
      });

      if (!advisor) {
        return NextResponse.json(
          { success: false, error: "No se encontró el asesor asociado" },
          { status: 404 }
        );
      }

      const hasAssignment = quotation.advisorQuotations.some(
        (aq) => aq.advisorId === advisor.id
      );

      if (!hasAssignment) {
        return NextResponse.json(
          { success: false, error: "No tienes permisos para ver esta cotización" },
          { status: 403 }
        );
      }
    }

    // Obtener interacciones
    const interactions = await prisma.quotationInteraction.findMany({
      where: { quotationId },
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
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        interactions,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * @swagger
 * /api/quotations/{id}/interactions:
 *   post:
 *     summary: Crear nueva interacción
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await withAuth(request, {
      requiredRoles: ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;
    const { id: quotationId } = await params;
    const body = await request.json();
    const validation = createInteractionSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    // Verificar que la cotización existe
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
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
    });

    if (!quotation) {
      return NextResponse.json(
        { success: false, error: "Cotización no encontrada" },
        { status: 404 }
      );
    }

    // Verificar permisos: asesores solo pueden crear interacciones en sus cotizaciones
    const isAdmin = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role);
    const isAdvisor = ["ASIN", "ASEX"].includes(user.role);

    let advisorId: string;

    if (isAdvisor) {
      const advisor = await prisma.advisor.findUnique({
        where: { userId: user.id },
      });

      if (!advisor) {
        return NextResponse.json(
          { success: false, error: "No se encontró el asesor asociado" },
          { status: 404 }
        );
      }

      const hasAssignment = quotation.advisorQuotations.some(
        (aq) => aq.advisorId === advisor.id
      );

      if (!hasAssignment) {
        return NextResponse.json(
          { success: false, error: "No tienes permisos para crear interacciones en esta cotización" },
          { status: 403 }
        );
      }

      advisorId = advisor.id;
    } else {
      // Para admins, usar el primer asesor asignado o crear una asignación temporal
      const firstAssignment = quotation.advisorQuotations[0];
      if (!firstAssignment) {
        return NextResponse.json(
          { success: false, error: "La cotización no tiene asesor asignado" },
          { status: 400 }
        );
      }
      advisorId = firstAssignment.advisorId;
    }

    // Crear interacción
    const interaction = await prisma.quotationInteraction.create({
      data: {
        quotationId,
        advisorId,
        contactType: validation.data.contactType,
        type: validation.data.type,
        subject: validation.data.subject,
        notes: validation.data.notes,
        duration: validation.data.duration,
        scheduledAt: validation.data.scheduledAt ? new Date(validation.data.scheduledAt) : null,
        completedAt: validation.data.completedAt ? new Date(validation.data.completedAt) : null,
        outcome: validation.data.outcome,
      },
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
        interactionId: interaction.id,
        quotationId,
        advisorId,
        contactType: validation.data.contactType,
        createdBy: user.customId,
      },
      "Quotation interaction created"
    );

    return NextResponse.json({
      success: true,
      data: {
        interaction,
      },
      message: "Interacción creada exitosamente",
    });
  } catch (error) {
    return handleApiError(error);
  }
}

