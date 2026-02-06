import { createApiHandler } from "@/lib/api-handler";
import { RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { ROLE_GROUPS } from "@/lib/constants/roles";
import { userService } from "@/services/userService";
import { quotationService } from "@/services/quotationService";
import { paymentService } from "@/services/paymentService";
import { invoiceService } from "@/services/invoiceService";
import { advisorService } from "@/services/advisorService";
import { projectService } from "@/services/projectService";
import { accountReceivableService } from "@/services/accountReceivableService";

// GET /api/analytics/overview - Resumen general
export const GET = createApiHandler(
  {
    action: "obtener_analytics_overview",
    auth: {
      required: true,
      roles: ROLE_GROUPS.STAFF,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
  },
  async ({ logger }) => {
    logger.info({}, "Fetching analytics overview");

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

    return {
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
  }
);
