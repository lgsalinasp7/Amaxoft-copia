import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/error-handler";

/**
 * GET /api/services
 * Obtener todos los servicios activos agrupados por categoría
 */
export async function GET() {
  try {
    // Obtener categorías con sus servicios
    const categories = await prisma.serviceCategory.findMany({
      where: {
        isActive: true,
      },
      include: {
        services: {
          where: {
            isActive: true,
          },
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
      items: category.services.map((service) => ({
        id: service.id,
        name: service.name,
        description: service.description,
        price: parseFloat(service.price.toString()),
        pricingType: service.pricingType,
        minQuantity: service.minQuantity,
        maxQuantity: service.maxQuantity,
        quantity: 1, // Cantidad por defecto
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

