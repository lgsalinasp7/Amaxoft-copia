import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { withRateLimit, RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { handleApiError } from "@/lib/error-handler";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.GENERAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: [
        "USST",
        "USPR",
        "USPL",
        "ASIN",
        "ASEX",
        "ADM1",
        "ADM2",
        "CEO1",
        "CEO2",
        "CEO3",
        "CEOM",
      ],
      allowSelfAccess: true,
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const { id } = await params;

    // Obtener historial de estados con información del usuario
    const statusHistoryRaw = await prisma.quotationStatusHistory.findMany({
      where: { quotationId: id },
      orderBy: { changedAt: "desc" },
    });

    // Obtener información de usuarios que cambiaron estados
    const userIds = [...new Set(statusHistoryRaw.map((h) => h.changedBy))];
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: {
        id: true,
        name: true,
        customId: true,
      },
    });

    const userMap = new Map(users.map((u) => [u.id, u]));

    const statusHistory = statusHistoryRaw.map((history) => ({
      ...history,
      changedByUser: userMap.get(history.changedBy) || {
        id: history.changedBy,
        name: null,
        customId: history.changedBy,
      },
    }));

    // Obtener asignaciones de asesores
    const advisorQuotations = await prisma.advisorQuotation.findMany({
      where: { quotationId: id },
      include: {
        advisor: {
          include: {
            user: {
              select: {
                name: true,
                customId: true,
              },
            },
          },
        },
        assigner: {
          select: {
            name: true,
            customId: true,
          },
        },
      },
      orderBy: { assignedAt: "desc" },
    });

    // Obtener interacciones
    const interactions = await prisma.quotationInteraction.findMany({
      where: { quotationId: id },
      include: {
        advisor: {
          include: {
            user: {
              select: {
                name: true,
                customId: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Obtener tareas
    const tasks = await prisma.quotationTask.findMany({
      where: { quotationId: id },
      include: {
        advisor: {
          include: {
            user: {
              select: {
                name: true,
                customId: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Obtener PINs generados con información del usuario que los creó
    const pinsRaw = await prisma.quotationPin.findMany({
      where: { quotationId: id },
      orderBy: { createdAt: "desc" },
    });

    // Obtener información de usuarios que generaron PINs
    const pinUserIds = [...new Set(pinsRaw.map((p) => p.createdBy))];
    const pinUsers = await prisma.user.findMany({
      where: { id: { in: pinUserIds } },
      select: {
        id: true,
        name: true,
        customId: true,
      },
    });

    const pinUserMap = new Map(pinUsers.map((u) => [u.id, u]));

    const pins = pinsRaw.map((pin) => ({
      ...pin,
      createdByUser: pinUserMap.get(pin.createdBy) || {
        id: pin.createdBy,
        name: null,
        customId: pin.createdBy,
      },
    }));

    return NextResponse.json({
      success: true,
      data: {
        statusHistory,
        advisorQuotations,
        interactions,
        tasks,
        pins,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
