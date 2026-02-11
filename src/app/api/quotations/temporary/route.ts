import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";
import { validateBody } from "@/lib/middleware-modules/validation";
import { withRateLimit, RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { quotationService } from "@/services/quotationService";
import { getTemporaryQuotationExpiryDate } from "@/lib/quotation-temporary";
import { logger } from "@/lib/logger";

/**
 * @swagger
 * /api/quotations/temporary:
 *   post:
 *     summary: Crear cotización temporal
 *     description: Crea una cotización temporal para usuarios anónimos. No requiere autenticación.
 *     tags: [Cotizaciones]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [clientEmail, clientPhone]
 *             properties:
 *               membershipId:
 *                 type: string
 *                 nullable: true
 *               contractPlanId:
 *                 type: string
 *                 nullable: true
 *               products:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     productId:
 *                       type: string
 *                     quantity:
 *                       type: integer
 *                     unitPrice:
 *                       type: number
 *               services:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     serviceId:
 *                       type: string
 *                     quantity:
 *                       type: integer
 *                     unitPrice:
 *                       type: number
 *               clientName:
 *                 type: string
 *               clientEmail:
 *                 type: string
 *                 format: email
 *               clientPhone:
 *                 type: string
 *               clientCompany:
 *                 type: string
 *               discountCodeId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Cotización temporal creada exitosamente
 *       400:
 *         description: Datos de validación inválidos
 *       429:
 *         description: Demasiadas solicitudes
 */

// Schema de validación para cotización temporal
const createTemporaryQuotationSchema = z
  .object({
    membershipId: z.string().min(1).nullable().optional(),
    contractPlanId: z.string().min(1).nullable().optional(),
    products: z
      .array(
        z.object({
          productId: z.string().min(1),
          quantity: z.number().min(1),
          unitPrice: z.number().min(0),
        })
      )
      .min(0),
    services: z
      .array(
        z.object({
          serviceId: z.string().min(1),
          quantity: z.number().min(1),
          unitPrice: z.number().min(0),
        })
      )
      .optional(),
    clientName: z.string().min(1).optional(),
    clientEmail: z.email(),
    clientPhone: z.string().min(1),
    clientCompany: z.string().optional(),
    discountCodeId: z.string().optional(),
  })
  .refine(
    (data) => {
      // Si no hay membershipId, debe haber al menos un producto o servicio
      if (!data.membershipId) {
        const hasProducts = data.products.length >= 1;
        const hasServices = (data.services?.length || 0) >= 1;
        return hasProducts || hasServices;
      }
      // Si hay membershipId, contractPlanId es requerido y no puede ser null
      if (data.membershipId && (!data.contractPlanId || data.contractPlanId === null)) {
        return false;
      }
      return true;
    },
    {
      message:
        "Si no hay membresía, se requieren productos o servicios. Si hay membresía, se requiere plan de contrato.",
      path: ["contractPlanId"], // Especificar el campo que falla
    }
  );

/**
 * POST /api/quotations/temporary
 * Crea una cotización temporal sin requerir autenticación
 * La cotización se vincula por email/teléfono y puede ser convertida a real después del registro
 */
export async function POST(request: NextRequest) {
  const requestId = request.headers.get("x-request-id") || "unknown";
  const requestLogger = logger.child({ requestId, action: "create-temporary-quotation" });

  try {
    requestLogger.info({}, "Temporary quotation creation started");

    // Rate limiting (más permisivo para cotizaciones temporales)
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.GENERAL);
    if (!rateLimitResult.success) {
      requestLogger.warn({}, "Rate limit exceeded");
      return rateLimitResult.response!;
    }

    // Validación del body
    const bodyResult = await validateBody(request, createTemporaryQuotationSchema);
    if (!bodyResult.success) {
      requestLogger.warn({}, "Validation failed");
      return bodyResult.response!;
    }

    const data = bodyResult.data!;
    requestLogger.debug(
      {
        email: data.clientEmail,
        phone: data.clientPhone,
        membershipId: data.membershipId,
        contractPlanId: data.contractPlanId,
        productsCount: data.products.length,
        servicesCount: data.services?.length || 0,
      },
      "Temporary quotation data validated"
    );

    // Validación adicional: Si hay membershipId, debe haber contractPlanId
    if (data.membershipId && (!data.contractPlanId || data.contractPlanId === null)) {
      requestLogger.warn(
        { membershipId: data.membershipId, contractPlanId: data.contractPlanId },
        "Contract plan missing for membership"
      );
      return NextResponse.json(
        {
          success: false,
          error: "Se requiere un plan de contrato cuando hay una membresía seleccionada",
          errorCode: "VALIDATION_ERROR",
        },
        { status: 400 }
      );
    }

    // Crear cotización temporal (sin userId)
    const quotationData = {
      userId: null, // Cotización temporal
      membershipId: data.membershipId || null,
      contractPlanId: data.contractPlanId || null,
      products: data.products,
      services: data.services || [],
      clientName: data.clientName || data.clientEmail.split("@")[0], // Usar parte del email si no hay nombre
      clientEmail: data.clientEmail,
      clientPhone: data.clientPhone,
      clientCompany: data.clientCompany || "",
      discountCodeId: data.discountCodeId,
      temporaryEmail: data.clientEmail,
      temporaryPhone: data.clientPhone,
    };

    const quotation = await quotationService.createQuotation(quotationData);
    requestLogger.info(
      { quotationId: quotation.id, email: data.clientEmail },
      "Temporary quotation created"
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          quotation,
          message: "Cotización temporal creada exitosamente",
          expiresAt: getTemporaryQuotationExpiryDate().toISOString(),
          note: "Esta cotización es válida por 30 días. Regístrate para convertirla en permanente.",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    requestLogger.error(
      {
        error: error instanceof Error ? error.message : String(error),
      },
      "Temporary quotation creation failed"
    );
    return handleApiError(error);
  }
}
