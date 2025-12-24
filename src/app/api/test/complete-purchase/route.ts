import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

/**
 * Endpoint de prueba para simular la finalización de compra
 * Solo para desarrollo - NO usar en producción
 */
export async function POST(request: NextRequest) {
  // Protección: Solo disponible en desarrollo
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { success: false, error: "Este endpoint no está disponible en producción" },
      { status: 403 }
    );
  }

  logger.info({}, "Test: Simulating purchase completion");

  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json({ success: false, error: "Email requerido" }, { status: 400 });
    }

    // Buscar usuario por email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json({ success: false, error: "Usuario no encontrado" }, { status: 404 });
    }

    // Actualizar estado de compra
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        hasCompletedPurchase: true,
        purchaseDate: new Date(),
        membershipId: "BASICO",
        currentMembershipId: "BASICO",
      },
    });

    logger.info({ email }, "Test: Purchase completed successfully");

    return NextResponse.json({
      success: true,
      message: "Compra simulada exitosamente",
      data: {
        hasCompletedPurchase: true,
        purchaseDate: updatedUser.purchaseDate,
        membershipId: updatedUser.membershipId,
      },
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Test: Error completing purchase"
    );
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
