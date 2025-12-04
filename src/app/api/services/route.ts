import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";

const serviceSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  description: z.string().optional(),
  price: z.number().nonnegative("El precio debe ser positivo"),
  pricingType: z.enum(["FIXED", "PER_HOUR", "PER_MONTH", "PER_MODULE"]),
  minQuantity: z.number().int().min(1).optional(),
  maxQuantity: z.number().int().min(1).optional(),
  categoryId: z.string().min(1, "La categoría es requerida"),
  isActive: z.boolean().default(true),
});

/**
 * GET /api/services
 * Obtener todos los servicios activos agrupados por categoría
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get("includeInactive") === "true";

    // Obtener categorías con sus servicios
    const categories = await prisma.serviceCategory.findMany({
      where: includeInactive ? {} : { isActive: true },
      include: {
        services: {
          where: includeInactive ? {} : { isActive: true },
          orderBy: {
            name: "asc",
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    // Transformar los datos para el frontend
    const transformedCategories = categories.map((category) => ({
      id: category.id,
      name: category.name,
      description: category.description,
      image: category.image,
      color: category.color,
      icon: category.icon,
      isActive: category.isActive,
      items: category.services.map((service) => ({
        id: service.id,
        name: service.name,
        description: service.description,
        price: parseFloat(service.price.toString()),
        pricingType: service.pricingType,
        minQuantity: service.minQuantity,
        maxQuantity: service.maxQuantity,
        quantity: 1, // Cantidad por defecto
        isActive: service.isActive,
      })),
    }));

    return NextResponse.json({
      success: true,
      data: transformedCategories,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * POST /api/services
 * Crear un nuevo servicio
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = serviceSchema.safeParse(body);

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

    // Verificar que la categoría existe
    const category = await prisma.serviceCategory.findUnique({
      where: { id: validation.data.categoryId },
    });

    if (!category) {
      return NextResponse.json(
        { success: false, error: "Categoría no encontrada" },
        { status: 404 }
      );
    }

    const service = await prisma.service.create({
      data: {
        name: validation.data.name,
        description: validation.data.description,
        price: validation.data.price,
        pricingType: validation.data.pricingType,
        minQuantity: validation.data.minQuantity,
        maxQuantity: validation.data.maxQuantity,
        categoryId: validation.data.categoryId,
        isActive: validation.data.isActive,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: service,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
