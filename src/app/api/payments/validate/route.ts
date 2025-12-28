import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { logger } from "@/lib/logger";
import { handleApiError } from "@/lib/error-handler";
import { prisma } from "@/lib/prisma";
import {
  trackPaymentValidated,
  trackMembershipActivated,
  trackTenantCreated,
  trackDashboardAccessGranted,
} from "@/lib/conversion-tracking";

/**
 * @swagger
 * /api/payments/validate:
 *   post:
 *     summary: Validar pago y habilitar acceso al dashboard (solo asesores/admins)
 *     description: Valida un pago recibido, actualiza el estado de la cotizacion a PAID y habilita el acceso al dashboard del cliente
 *     tags: [Pagos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quotationId
 *             properties:
 *               quotationId:
 *                 type: string
 *                 example: "cm123456789"
 *     responses:
 *       200:
 *         description: Pago validado exitosamente
 *       400:
 *         description: La cotizacion no esta en estado para validacion
 *       401:
 *         description: No autorizado
 *       403:
 *         description: No tienes permisos para validar pagos
 *       404:
 *         description: Cotizacion no encontrada
 *       500:
 *         description: Error interno del servidor
 */
export async function POST(request: NextRequest) {
  logger.info({}, "Payment validation process started");

  try {
    // Autenticacion y autorizacion - solo asesores y admins
    const authResult = await withAuth(request, {
      requiredRoles: ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const { user: validator } = authResult.context!;
    const body = await request.json();
    const { quotationId } = body;

    if (!quotationId) {
      return NextResponse.json(
        { success: false, error: "ID de cotizacion requerido" },
        { status: 400 }
      );
    }

    logger.debug(
      { validatorId: validator.id, validatorEmail: validator.email, quotationId },
      "Processing payment validation"
    );

    // Buscar la cotizacion con todos sus datos
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        membership: true,
        quotationItems: {
          include: {
            product: true,
          },
        },
        user: true,
      },
    });

    if (!quotation) {
      return NextResponse.json(
        { success: false, error: "Cotizacion no encontrada" },
        { status: 404 }
      );
    }

    // Verificar que la cotizacion esta en estado PAYMENT_VALIDATING
    if (quotation.status !== "PAYMENT_VALIDATING") {
      return NextResponse.json(
        {
          success: false,
          error: `La cotizacion no esta pendiente de validacion. Estado actual: ${quotation.status}`,
        },
        { status: 400 }
      );
    }

    // Verificar que la cotizacion tiene un usuario asociado
    if (!quotation.userId) {
      return NextResponse.json(
        { success: false, error: "La cotizacion no tiene un usuario asociado" },
        { status: 400 }
      );
    }

    // Verificar si contiene producto ADM (para crear tenant)
    const admProduct = quotation.quotationItems.find(
      (item) => item.product?.sku?.startsWith("ADM")
    );

    let tenantCreated = false;

    // Iniciar transaccion para actualizar todo
    await prisma.$transaction(async (tx) => {
      // 1. Actualizar estado de la cotizacion a PAID
      await tx.quotation.update({
        where: { id: quotationId },
        data: {
          status: "PAID",
        },
      });

      // 2. Actualizar el usuario: habilitar acceso al dashboard
      await tx.user.update({
        where: { id: quotation.userId! },
        data: {
          hasCompletedPurchase: true,
          purchaseDate: new Date(),
          ...(quotation.membershipId && {
            membershipId: quotation.membershipId,
            currentMembershipId: quotation.membershipId,
          }),
        },
      });

      // 3. Crear historial de membresia si hay membresia
      if (quotation.membershipId && quotation.membership) {
        await tx.membershipHistory.create({
          data: {
            userId: quotation.userId!,
            membershipId: quotation.membershipId,
            startDate: new Date(),
            endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 año
            price: quotation.membership.price,
            status: "ACTIVE",
            authorizedBy: validator.id,
            changeReason: `Pago validado por ${validator.email}`,
          },
        });
      }

      // 4. Si contiene producto ADM, crear tenant
      if (admProduct) {
        // Generar slug a partir del nombre del cliente
        const slug = quotation.clientName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
          .substring(0, 50);

        // Verificar que el slug no exista
        const existingTenant = await tx.tenant.findUnique({
          where: { slug },
        });

        const finalSlug = existingTenant
          ? `${slug}-${Date.now().toString(36)}`
          : slug;

        await tx.tenant.create({
          data: {
            name: quotation.clientName || quotation.clientCompany || "Empresa",
            slug: finalSlug,
            branchName: `tenant_${finalSlug}_${Date.now().toString(36)}`, // Nombre unico para el branch
            status: "PENDING", // El aprovisionamiento se hace manualmente desde /dashboard/empresas
            plan: "PRO",
            userId: quotation.userId!,
            quotationId: quotationId,
            email: quotation.clientEmail || "",
          },
        });

        tenantCreated = true;

        logger.info(
          { quotationId, tenantSlug: finalSlug, userId: quotation.userId },
          "Tenant created for ADM product"
        );
      }

      // 5. Registrar en historial de estado
      await tx.quotationStatusHistory.create({
        data: {
          quotationId,
          status: "PAID",
          changedBy: validator.id,
          reason: `Pago validado por asesor ${validator.email}`,
        },
      });
    });

    logger.info(
      {
        validatorId: validator.id,
        quotationId,
        userId: quotation.userId,
        tenantCreated,
      },
      "Payment validated successfully"
    );

    // Tracking de conversiones
    const productSkus = quotation.quotationItems
      .filter((item) => item.product?.sku)
      .map((item) => item.product!.sku);

    // Track: Pago validado
    trackPaymentValidated({
      userId: quotation.userId!,
      userEmail: quotation.clientEmail,
      quotationId,
      quotationNumber: quotation.consecutiveNumber,
      amount: quotation.grandTotal?.toNumber() || 0,
      validatorId: validator.id,
      validatorEmail: validator.email,
      membershipId: quotation.membershipId || undefined,
      membershipName: quotation.membership?.name,
      productSkus,
    });

    // Track: Membresia activada (si aplica)
    if (quotation.membershipId && quotation.membership) {
      trackMembershipActivated({
        userId: quotation.userId!,
        userEmail: quotation.clientEmail,
        membershipId: quotation.membershipId,
        membershipName: quotation.membership.name,
        quotationId,
        amount: quotation.membership.price.toNumber(),
      });
    }

    // Track: Tenant creado (si aplica)
    if (tenantCreated && admProduct) {
      trackTenantCreated({
        userId: quotation.userId!,
        userEmail: quotation.clientEmail,
        tenantId: quotationId, // Usamos quotationId como referencia temporal
        tenantSlug: quotation.clientName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .substring(0, 50),
        quotationId,
        productSku: admProduct.product?.sku,
      });
    }

    // Track: Acceso al dashboard habilitado
    trackDashboardAccessGranted({
      userId: quotation.userId!,
      userEmail: quotation.clientEmail,
      quotationId,
    });

    // TODO: Enviar email de confirmacion al cliente
    // Por ahora solo logueamos (se implementara cuando se resuelva el problema del dominio de Resend)
    logger.info(
      { clientEmail: quotation.clientEmail },
      "Email de confirmacion pendiente de implementacion"
    );

    return NextResponse.json({
      success: true,
      message: tenantCreated
        ? "Pago validado exitosamente. Tenant creado para el cliente."
        : "Pago validado exitosamente. El cliente ahora tiene acceso al dashboard.",
      data: {
        quotationId,
        status: "PAID",
        userId: quotation.userId,
        hasCompletedPurchase: true,
        tenantCreated,
      },
    });
  } catch (error) {
    logger.error({ error }, "Error validating payment");
    return handleApiError(error);
  }
}

