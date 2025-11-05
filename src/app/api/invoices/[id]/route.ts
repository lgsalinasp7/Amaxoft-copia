import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/middleware/auth";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { logDataChange } from "@/middleware/audit";
import { invoiceService } from "@/services/invoiceService";
import { InvoiceStatus } from "@prisma/client";

// Esquemas de validación
const invoiceIdParamsSchema = z.object({
  id: z.string().min(1),
});

const updateInvoiceSchema = z.object({
  status: z.nativeEnum(InvoiceStatus).optional(),
  notes: z.string().optional(),
  customer: z
    .object({
      identificationType: z.string().optional(),
      identificationNumber: z.string().optional(),
      name: z.string().optional(),
      email: z.string().email().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      department: z.string().optional(),
      phone: z.string().optional(),
    })
    .optional(),
});

/**
 * @swagger
 * /api/invoices/{id}:
 *   get:
 *     summary: Obtener factura por ID
 *     description: Obtiene una factura electrónica específica por su ID
 *     tags: [Facturas Electrónicas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único de la factura
 *     responses:
 *       200:
 *         description: Factura obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/ElectronicInvoice'
 *       400:
 *         description: Parámetros inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Factura no encontrada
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

    // Obtener parámetros
    const resolvedParams = await params;

    // Validación de parámetros
    const paramsValidation = invoiceIdParamsSchema.safeParse(resolvedParams);
    if (!paramsValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Parámetros inválidos",
          details: paramsValidation.error.issues,
        },
        { status: 400 }
      );
    }

    const { id } = paramsValidation.data;

    // Obtener factura usando el servicio
    const invoice = await invoiceService.getInvoiceById(id);

    if (!invoice) {
      return NextResponse.json({ success: false, error: "Factura no encontrada" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    console.error("Error en GET /api/invoices/[id]:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/invoices/{id}:
 *   put:
 *     summary: Actualizar factura
 *     description: Actualiza una factura electrónica existente por su ID
 *     tags: [Facturas Electrónicas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único de la factura
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [DRAFT, APPROVED, REJECTED, PENDING_DIAN, CANCELLED]
 *                 description: Estado de la factura
 *               notes:
 *                 type: string
 *                 description: Notas adicionales
 *               customer:
 *                 type: object
 *                 properties:
 *                   identificationType:
 *                     type: string
 *                     description: Tipo de identificación
 *                   identificationNumber:
 *                     type: string
 *                     description: Número de identificación
 *                   name:
 *                     type: string
 *                     description: Nombre del cliente
 *                   email:
 *                     type: string
 *                     format: email
 *                     description: Email del cliente
 *                   address:
 *                     type: string
 *                     description: Dirección del cliente
 *                   city:
 *                     type: string
 *                     description: Ciudad del cliente
 *                   department:
 *                     type: string
 *                     description: Departamento del cliente
 *                   phone:
 *                     type: string
 *                     description: Teléfono del cliente
 *     responses:
 *       200:
 *         description: Factura actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/ElectronicInvoice'
 *                 message:
 *                   type: string
 *                   example: Factura actualizada exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Factura no encontrada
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
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.CRITICAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Obtener parámetros
    const resolvedParams = await params;

    // Validación de parámetros
    const paramsValidation = invoiceIdParamsSchema.safeParse(resolvedParams);
    if (!paramsValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Parámetros inválidos",
          details: paramsValidation.error.issues,
        },
        { status: 400 }
      );
    }

    // Validación del body
    const body = await request.json();
    const bodyValidation = updateInvoiceSchema.safeParse(body);
    if (!bodyValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
          details: bodyValidation.error.issues,
        },
        { status: 400 }
      );
    }

    const { id } = paramsValidation.data;
    const updateData = bodyValidation.data;

    // Obtener factura actual para auditoría
    const currentInvoice = await invoiceService.getInvoiceById(id);
    if (!currentInvoice) {
      return NextResponse.json({ success: false, error: "Factura no encontrada" }, { status: 404 });
    }

    // Actualizar factura usando el servicio
    const updatedInvoice = await invoiceService.updateInvoice(id, updateData);

    // Log de auditoría
    await logDataChange(
      request,
      authResult.context!,
      "ElectronicInvoice",
      id,
      "UPDATE",
      currentInvoice,
      updatedInvoice
    );

    return NextResponse.json({
      success: true,
      data: updatedInvoice,
      message: "Factura actualizada exitosamente",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
          details: error.issues,
        },
        { status: 400 }
      );
    }
    console.error("Error en PUT /api/invoices/[id]:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/invoices/{id}:
 *   delete:
 *     summary: Eliminar factura (soft delete)
 *     description: Desactiva una factura electrónica existente por su ID (soft delete)
 *     tags: [Facturas Electrónicas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único de la factura
 *     responses:
 *       200:
 *         description: Factura desactivada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Factura desactivada exitosamente
 *       400:
 *         description: Parámetros inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Factura no encontrada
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
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.CRITICAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ["ADM1", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Obtener parámetros
    const resolvedParams = await params;

    // Validación de parámetros
    const paramsValidation = invoiceIdParamsSchema.safeParse(resolvedParams);
    if (!paramsValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Parámetros inválidos",
          details: paramsValidation.error.issues,
        },
        { status: 400 }
      );
    }

    const { id } = paramsValidation.data;

    // Obtener factura actual para auditoría
    const currentInvoice = await invoiceService.getInvoiceById(id);
    if (!currentInvoice) {
      return NextResponse.json({ success: false, error: "Factura no encontrada" }, { status: 404 });
    }

    // Eliminar factura (soft delete)
    await invoiceService.deleteInvoice(id);

    // Log de auditoría
    await logDataChange(
      request,
      authResult.context!,
      "ElectronicInvoice",
      id,
      "DELETE",
      currentInvoice,
      { status: "CANCELLED", deletedAt: new Date().toISOString() }
    );

    return NextResponse.json({
      success: true,
      message: "Factura desactivada exitosamente",
    });
  } catch (error) {
    console.error("Error en DELETE /api/invoices/[id]:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
