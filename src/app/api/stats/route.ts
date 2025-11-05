import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/middleware/auth";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { userService } from "@/services/userService";
import { quotationService } from "@/services/quotationService";
import { paymentService } from "@/services/paymentService";
import { invoiceService } from "@/services/invoiceService";
import { accountReceivableService } from "@/services/accountReceivableService";
import { advisorService } from "@/services/advisorService";
import { projectService } from "@/services/projectService";
import { notificationService } from "@/services/notificationService";
import { PinService } from "@/services/pinService";

/**
 * @swagger
 * /api/stats:
 *   get:
 *     summary: Obtener estadísticas generales del sistema
 *     description: Retorna estadísticas completas del sistema incluyendo usuarios, cotizaciones, pagos, facturas, cuentas por cobrar, asesores, proyectos, notificaciones y PINs
 *     tags: [Estadísticas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estadísticas obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     users:
 *                       type: object
 *                       properties:
 *                         totalUsers:
 *                           type: integer
 *                           example: 150
 *                         activeUsers:
 *                           type: integer
 *                           example: 120
 *                         newUsersThisMonth:
 *                           type: integer
 *                           example: 15
 *                     quotations:
 *                       type: object
 *                       properties:
 *                         totalQuotations:
 *                           type: integer
 *                           example: 500
 *                         pendingQuotations:
 *                           type: integer
 *                           example: 25
 *                         approvedQuotations:
 *                           type: integer
 *                           example: 400
 *                     payments:
 *                       type: object
 *                       properties:
 *                         totalPayments:
 *                           type: integer
 *                           example: 300
 *                         totalAmount:
 *                           type: number
 *                           example: 1500000.50
 *                         pendingPayments:
 *                           type: integer
 *                           example: 10
 *                     invoices:
 *                       type: object
 *                       properties:
 *                         totalInvoices:
 *                           type: integer
 *                           example: 250
 *                         totalAmount:
 *                           type: number
 *                           example: 2000000.75
 *                     accountsReceivable:
 *                       type: object
 *                       properties:
 *                         totalCxCs:
 *                           type: integer
 *                           example: 50
 *                         totalAmount:
 *                           type: number
 *                           example: 500000.25
 *                         overdueAmount:
 *                           type: number
 *                           example: 100000.00
 *                     advisors:
 *                       type: object
 *                       properties:
 *                         totalAdvisors:
 *                           type: integer
 *                           example: 20
 *                         activeAdvisors:
 *                           type: integer
 *                           example: 18
 *                     projects:
 *                       type: object
 *                       properties:
 *                         totalProjects:
 *                           type: integer
 *                           example: 100
 *                         activeProjects:
 *                           type: integer
 *                           example: 30
 *                     notifications:
 *                       type: object
 *                       properties:
 *                         totalNotifications:
 *                           type: integer
 *                           example: 1000
 *                         unreadNotifications:
 *                           type: integer
 *                           example: 50
 *                     pins:
 *                       type: object
 *                       properties:
 *                         totalPINs:
 *                           type: integer
 *                           example: 200
 *                         activePINs:
 *                           type: integer
 *                           example: 150
 *                     summary:
 *                       type: object
 *                       properties:
 *                         totalUsers:
 *                           type: integer
 *                           example: 150
 *                         totalQuotations:
 *                           type: integer
 *                           example: 500
 *                         totalPayments:
 *                           type: integer
 *                           example: 300
 *                         totalInvoices:
 *                           type: integer
 *                           example: 250
 *                         totalCxCs:
 *                           type: integer
 *                           example: 50
 *                         totalAdvisors:
 *                           type: integer
 *                           example: 20
 *                         totalProjects:
 *                           type: integer
 *                           example: 100
 *                         totalNotifications:
 *                           type: integer
 *                           example: 1000
 *                         totalPINs:
 *                           type: integer
 *                           example: 200
 *                         totalRevenue:
 *                           type: number
 *                           example: 1500000.50
 *                         pendingCxCs:
 *                           type: number
 *                           example: 400000.25
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Acceso denegado - Se requieren roles de asesor o administrador
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       429:
 *         description: Demasiadas solicitudes - Rate limit excedido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.REPORTS);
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

    // Obtener todas las estadísticas en paralelo
    const [
      userStats,
      quotationStats,
      paymentStats,
      invoiceStats,
      cxCStats,
      advisorStats,
      projectStats,
      notificationStats,
      pinStats,
    ] = await Promise.all([
      userService.getUserStats(),
      quotationService.getQuotationStats(),
      paymentService.getPaymentStats(),
      invoiceService.getInvoiceStats(),
      accountReceivableService.getCxCStats(),
      advisorService.getAdvisorStats(),
      projectService.getProjectStats(),
      notificationService.getNotificationStats(),
      PinService.getPinStatus(""),
    ]);

    const stats = {
      users: userStats,
      quotations: quotationStats,
      payments: paymentStats,
      invoices: invoiceStats,
      accountsReceivable: cxCStats,
      advisors: advisorStats,
      projects: projectStats,
      notifications: notificationStats,
      pins: pinStats,
      summary: {
        totalUsers: userStats.totalUsers,
        totalQuotations: quotationStats.totalQuotations,
        totalPayments: paymentStats.totalPayments,
        totalInvoices: invoiceStats.totalInvoices,
        totalCxCs: cxCStats.totalCxCs,
        totalAdvisors: advisorStats.totalAdvisors,
        totalProjects: projectStats.totalProjects,
        totalNotifications: notificationStats.totalNotifications,
        totalPINs: 0,
        totalRevenue: paymentStats.totalAmount,
        pendingCxCs: cxCStats.totalAmount - cxCStats.overdueAmount,
      },
    };

    return NextResponse.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("Error en GET /api/stats:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
