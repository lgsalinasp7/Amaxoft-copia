import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withAuth } from "@/middleware/auth";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { logDataChange } from "@/middleware/audit";
import { accountReceivableService } from "@/services/accountReceivableService";
import { CxCStatus } from "@prisma/client";

// Esquemas de validación
const cxCIdParamsSchema = z.object({
  id: z.string().min(1),
});

const updateCxCSchema = z.object({
  status: z.nativeEnum(CxCStatus).optional(),
  amount: z.number().min(0).optional(),
  dueDate: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  notes: z.string().optional(),
});

/**
 * @swagger
 * /api/accounts-receivable/{id}:
 *   get:
 *     summary: Obtener cuenta por cobrar por ID
 *     description: Obtiene una cuenta por cobrar específica por su ID
 *     tags: [Cuentas por Cobrar]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único de la cuenta por cobrar
 *     responses:
 *       200:
 *         description: Cuenta por cobrar obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/AccountReceivable'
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
 *         description: Cuenta por cobrar no encontrada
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
    const paramsValidation = cxCIdParamsSchema.safeParse(resolvedParams);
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

    // Obtener cuenta por cobrar usando el servicio
    const cxC = await accountReceivableService.getCxCById(id);

    if (!cxC) {
      return NextResponse.json(
        { success: false, error: "Cuenta por cobrar no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: cxC,
    });
  } catch (error) {
    console.error("Error en GET /api/accounts-receivable/[id]:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/accounts-receivable/{id}:
 *   put:
 *     summary: Actualizar cuenta por cobrar
 *     description: Actualiza una cuenta por cobrar existente por su ID
 *     tags: [Cuentas por Cobrar]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único de la cuenta por cobrar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [PENDING, PAID, VERIFIED, CANCELLED]
 *                 description: Estado de la cuenta por cobrar
 *               amount:
 *                 type: number
 *                 minimum: 0
 *                 description: Monto de la cuenta por cobrar
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *                 description: Fecha de vencimiento
 *               notes:
 *                 type: string
 *                 description: Notas adicionales
 *     responses:
 *       200:
 *         description: Cuenta por cobrar actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/AccountReceivable'
 *                 message:
 *                   type: string
 *                   example: Cuenta por cobrar actualizada exitosamente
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
 *         description: Cuenta por cobrar no encontrada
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
    const paramsValidation = cxCIdParamsSchema.safeParse(resolvedParams);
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
    const bodyValidation = updateCxCSchema.safeParse(body);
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

    // Obtener cuenta por cobrar actual para auditoría
    const currentCxC = await accountReceivableService.getCxCById(id);
    if (!currentCxC) {
      return NextResponse.json(
        { success: false, error: "Cuenta por cobrar no encontrada" },
        { status: 404 }
      );
    }

    // Actualizar cuenta por cobrar usando el servicio
    const updatedCxC = await accountReceivableService.updateCxC(id, updateData);

    // Log de auditoría
    await logDataChange(
      request,
      authResult.context!,
      "AccountReceivable",
      id,
      "UPDATE",
      currentCxC,
      updatedCxC
    );

    return NextResponse.json({
      success: true,
      data: updatedCxC,
      message: "Cuenta por cobrar actualizada exitosamente",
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
    console.error("Error en PUT /api/accounts-receivable/[id]:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

/**
 * @swagger
 * /api/accounts-receivable/{id}:
 *   delete:
 *     summary: Eliminar cuenta por cobrar (soft delete)
 *     description: Desactiva una cuenta por cobrar existente por su ID (soft delete)
 *     tags: [Cuentas por Cobrar]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único de la cuenta por cobrar
 *     responses:
 *       200:
 *         description: Cuenta por cobrar desactivada exitosamente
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
 *                   example: Cuenta por cobrar desactivada exitosamente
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
 *         description: Cuenta por cobrar no encontrada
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
    const paramsValidation = cxCIdParamsSchema.safeParse(resolvedParams);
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

    // Obtener cuenta por cobrar actual para auditoría
    const currentCxC = await accountReceivableService.getCxCById(id);
    if (!currentCxC) {
      return NextResponse.json(
        { success: false, error: "Cuenta por cobrar no encontrada" },
        { status: 404 }
      );
    }

    // Eliminar cuenta por cobrar (soft delete)
    await accountReceivableService.deleteCxC(id);

    // Log de auditoría
    await logDataChange(
      request,
      authResult.context!,
      "AccountReceivable",
      id,
      "DELETE",
      currentCxC,
      { status: "CANCELLED", deletedAt: new Date().toISOString() }
    );

    return NextResponse.json({
      success: true,
      message: "Cuenta por cobrar desactivada exitosamente",
    });
  } catch (error) {
    console.error("Error en DELETE /api/accounts-receivable/[id]:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
