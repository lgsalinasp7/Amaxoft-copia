import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

/**
 * GET /api/admin/metrics/payments
 * Obtener métricas de pagos y Mercado Pago
 */
export async function GET(request: NextRequest) {
  try {
    // Autenticación y autorización (solo admin y CEO)
    const authResult = await withAuth(request, {
      requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    logger.info({}, "Fetching payment metrics");

    // Obtener métricas de pagos
    const [
      totalPayments,
      paymentsByStatus,
      paymentsByProvider,
      totalAmount,
      recentPayments,
      failedPayments,
      pendingPayments,
    ] = await Promise.all([
      // Total de pagos
      prisma.payment.count(),

      // Pagos por estado
      prisma.payment.groupBy({
        by: ["status"],
        _count: { status: true },
      }),

      // Pagos por proveedor
      prisma.payment.groupBy({
        by: ["provider"],
        _count: { provider: true },
      }),

      // Monto total procesado
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: {
          status: "COMPLETED",
        },
      }),

      // Pagos recientes (últimos 10)
      prisma.payment.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          amount: true,
          status: true,
          provider: true,
          createdAt: true,
          order: {
            select: {
              user: {
                select: {
                  name: true,
                  email: true,
                },
              },
            },
          },
        },
      }),

      // Pagos fallidos (últimas 24 horas)
      prisma.payment.count({
        where: {
          status: "FAILED",
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
          },
        },
      }),

      // Pagos pendientes
      prisma.payment.count({
        where: {
          status: "PENDING",
        },
      }),
    ]);

    // Calcular tasas de conversión
    const completedPayments =
      paymentsByStatus.find((s) => s.status === "COMPLETED")?._count.status || 0;
    const conversionRate = totalPayments > 0 ? (completedPayments / totalPayments) * 100 : 0;

    // Métricas de Mercado Pago específicamente
    const mercadoPagoStats = {
      total: paymentsByProvider.find((p) => p.provider === "MERCADOPAGO")?._count.provider || 0,
      percentage:
        totalPayments > 0
          ? ((paymentsByProvider.find((p) => p.provider === "MERCADOPAGO")?._count.provider || 0) /
              totalPayments) *
            100
          : 0,
    };

    const metrics = {
      overview: {
        totalPayments,
        totalAmount: Number(totalAmount._sum.amount || 0),
        conversionRate: Number(conversionRate.toFixed(2)),
        failedPayments24h: failedPayments,
        pendingPayments,
      },
      byStatus: paymentsByStatus.reduce(
        (acc, item) => {
          acc[item.status] = item._count.status;
          return acc;
        },
        {} as Record<string, number>
      ),
      byProvider: paymentsByProvider.reduce(
        (acc, item) => {
          acc[item.provider] = item._count.provider;
          return acc;
        },
        {} as Record<string, number>
      ),
      mercadoPago: mercadoPagoStats,
      recentPayments: recentPayments.map((p) => ({
        id: p.id,
        amount: Number(p.amount),
        status: p.status,
        provider: p.provider,
        createdAt: p.createdAt,
        user: p.order?.user,
      })),
    };

    logger.info({ metrics: { totalPayments, conversionRate } }, "Payment metrics fetched");

    return NextResponse.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    logger.error({ error }, "Error fetching payment metrics");
    return handleApiError(error);
  }
}
