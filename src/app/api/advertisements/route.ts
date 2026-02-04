import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";
import { getPaginationParams, buildPaginatedResult } from "@/lib/prisma-optimizations";

const advertisementSchema = z.object({
  title: z.string().optional().default(""),
  description: z.string().optional().default(""),
  image: z.string().min(1, "La imagen es requerida"),
  icon: z.string().optional(),
  color: z.string().optional().default("#166099"),
  bgColor: z.string().optional(),
  features: z.array(z.string()).optional().default([]),
  displayOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
  imagePosition: z.string().optional().default("center center"),
  objectFit: z.string().optional().default("cover"),
});

/**
 * GET /api/advertisements
 * Obtener todas las publicidades activas ordenadas por displayOrder
 * Soporta paginación opcional: ?page=1&limit=10
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get("includeInactive") === "true";
    const page = parseInt(searchParams.get("page") || "0");
    const limit = parseInt(searchParams.get("limit") || "0");

    const where = includeInactive ? {} : { isActive: true };

    // Si no se pide paginación explícita (page=0 o limit=0), retornar todo el listado
    if (page <= 0 || limit <= 0) {
      const advertisements = await prisma.advertisement.findMany({
        where,
        orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
      });

      return NextResponse.json({
        success: true,
        data: advertisements,
      });
    }

    // Listado paginado
    const { skip, take } = getPaginationParams(page, limit);

    const [advertisements, total] = await Promise.all([
      prisma.advertisement.findMany({
        where,
        orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
        skip,
        take,
      }),
      prisma.advertisement.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      ...buildPaginatedResult(advertisements, total, page, take),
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
