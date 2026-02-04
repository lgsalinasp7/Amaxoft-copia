import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";

const advertisementIdSchema = z.object({
  id: z.string().min(1),
});

const advertisementUpdateSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  image: z.string().min(1).optional(),
  icon: z.string().optional(),
  color: z.string().optional(),
  bgColor: z.string().optional(),
  features: z.array(z.string()).optional(),
  displayOrder: z.number().int().optional(),
  isActive: z.boolean().optional(),
  imagePosition: z.string().optional(),
  objectFit: z.string().optional(),
});

/**
 * GET /api/advertisements/{id}
 * Obtener una publicidad por ID
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const validation = advertisementIdSchema.safeParse(resolvedParams);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: "ID de publicidad inválido" },
        { status: 400 }
      );
    }

    const { id } = validation.data;

    const advertisement = await prisma.advertisement.findUnique({
      where: { id },
    });

    if (!advertisement) {
      return NextResponse.json(
        { success: false, error: "Publicidad no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: advertisement,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * PUT /api/advertisements/{id}
 * Actualizar una publicidad
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const validation = advertisementIdSchema.safeParse(resolvedParams);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: "ID de publicidad inválido" },
        { status: 400 }
      );
    }

    const { id } = validation.data;
    const body = await request.json();
    const dataValidation = advertisementUpdateSchema.safeParse(body);

    if (!dataValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos inválidos",
          details: dataValidation.error.issues,
        },
        { status: 400 }
      );
    }

    // Verificar que existe
    const exists = await prisma.advertisement.findUnique({
      where: { id },
    });

    if (!exists) {
      return NextResponse.json(
        { success: false, error: "Publicidad no encontrada" },
        { status: 404 }
      );
    }

    const advertisement = await prisma.advertisement.update({
      where: { id },
      data: dataValidation.data,
    });

    return NextResponse.json({
      success: true,
      data: advertisement,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * DELETE /api/advertisements/{id}
 * Eliminar una publicidad (soft delete)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const validation = advertisementIdSchema.safeParse(resolvedParams);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: "ID de publicidad inválido" },
        { status: 400 }
      );
    }

    const { id } = validation.data;

    // Verificar que existe
    const exists = await prisma.advertisement.findUnique({
      where: { id },
    });

    if (!exists) {
      return NextResponse.json(
        { success: false, error: "Publicidad no encontrada" },
        { status: 404 }
      );
    }

    // Soft delete (marcar como inactivo)
    await prisma.advertisement.update({
      where: { id },
      data: { isActive: false },
    });

    return NextResponse.json({
      success: true,
      message: "Publicidad eliminada exitosamente",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
