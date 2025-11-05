import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/middleware/auth";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { userService } from "@/services/userService";
import { quotationService } from "@/services/quotationService";
import { paymentService } from "@/services/paymentService";
import { invoiceService } from "@/services/invoiceService";
import { advisorService } from "@/services/advisorService";
import { projectService } from "@/services/projectService";
import { accountReceivableService } from "@/services/accountReceivableService";

// GET /api/analytics/overview - Resumen general
export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.GENERAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Obtener estadísticas de todos los módulos
    const [
      userStats,
      quotationStats,
      paymentStats,
      invoiceStats,
      advisorStats,
      projectStats,
      cxCStats,
    ] = await Promise.all([
      userService.getUserStats(),
      quotationService.getQuotationStats(),
      paymentService.getPaymentStats(),
      invoiceService.getInvoiceStats(),
      advisorService.getAdvisorStats(),
      projectService.getProjectStats(),
      accountReceivableService.getCxCStats(),
    ]);

    const overview = {
      users: {
        total: userStats.totalUsers,
        active: userStats.activeUsers,
        byRole: userStats.usersByRole,
      },
      quotations: {
        total: quotationStats.totalQuotations,
        byStatus: quotationStats.quotationsByStatus,
        totalValue: quotationStats.totalValue,
        averageValue: quotationStats.averageValue,
      },
      payments: {
        total: paymentStats.totalPayments,
        byStatus: paymentStats.paymentsByStatus,
        totalAmount: paymentStats.totalAmount,
        averageAmount: paymentStats.averageAmount,
      },
      invoices: {
        total: invoiceStats.totalInvoices,
        byStatus: invoiceStats.invoicesByStatus,
        totalAmount: invoiceStats.totalAmount,
        averageAmount: invoiceStats.averageAmount,
      },
      advisors: {
        total: advisorStats.totalAdvisors,
        active: advisorStats.activeAdvisors,
        byType: advisorStats.advisorsByType,
        averagePerformance: advisorStats.averagePerformanceScore,
      },
      projects: {
        total: projectStats.totalProjects,
        active: projectStats.activeProjects,
        completed: projectStats.completedProjects,
        byStatus: projectStats.projectsByStatus,
      },
      accountsReceivable: {
        total: cxCStats.totalCxCs,
        totalAmount: cxCStats.totalAmount,
        overdueAmount: cxCStats.overdueAmount,
        byStatus: cxCStats.cxCsByStatus,
      },
    };

    return NextResponse.json({
      success: true,
      data: overview,
    });
  } catch (error) {
    console.error("Error en GET /api/analytics/overview:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
