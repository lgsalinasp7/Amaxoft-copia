import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/error-handler";
import { createError, ErrorCode } from "@/lib/errors";
import { verifyAuthToken } from "@/lib/jwt-utils";
import { cookies } from "next/headers";

/**
 * @swagger
 * /api/quotations/user:
 *   get:
 *     summary: Obtener cotizaciones del usuario actual
 *     description: Obtiene todas las cotizaciones asociadas al usuario autenticado
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de cotizaciones del usuario
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 */
export async function GET(request: NextRequest) {
  try {
    // Obtener token de la cookie
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      throw createError.unauthorized("Token no proporcionado", ErrorCode.UNAUTHORIZED);
    }

    // Verificar token
    const payload = verifyAuthToken(token);
    if (!payload || !payload.userId) {
      throw createError.unauthorized("Token inválido", ErrorCode.UNAUTHORIZED);
    }

    const userId = payload.userId;

    // Obtener cotizaciones del usuario
    const quotations = await prisma.quotation.findMany({
      where: {
        userId: userId,
      },
      include: {
        membership: {
          select: {
            id: true,
            name: true,
            price: true,
          },
        },
        contractPlan: {
          select: {
            id: true,
            name: true,
            duration: true,
            discount: true,
          },
        },
        quotationItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                basePrice: true,
              },
            },
          },
        },
        quotationServiceItems: {
          include: {
            service: {
              select: {
                id: true,
                name: true,
                price: true,
                pricingType: true,
              },
            },
          },
        },
        advisorQuotations: {
          include: {
            advisor: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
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
        quotations,
        total: quotations.length,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

