import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";

const advertisementSchema = z.object({
  title: z.string().min(1, "El título es requerido"),
  description: z.string().min(1, "La descripción es requerida"),
  image: z.string().min(1, "La imagen es requerida"),
  icon: z.string().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "El color debe ser un código hex válido"),
  bgColor: z.string().optional(),
  features: z.array(z.string()).min(1, "Debe tener al menos una característica"),
  displayOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

/**
 * GET /api/advertisements
 * Obtener todas las publicidades activas ordenadas por displayOrder
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get("includeInactive") === "true";

    const advertisements = await prisma.advertisement.findMany({
      where: includeInactive ? {} : { isActive: true },
      orderBy: [
        { displayOrder: "asc" },
        { createdAt: "asc" },
      ],
    });

    return NextResponse.json({
      success: true,
      data: advertisements,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * POST /api/advertisements
 * Crear una nueva publicidad
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = advertisementSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos inválidos",
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const advertisement = await prisma.advertisement.create({
      data: validation.data,
    });

    return NextResponse.json(
      {
        success: true,
        data: advertisement,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}

