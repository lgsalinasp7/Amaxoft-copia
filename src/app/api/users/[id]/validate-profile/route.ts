import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/middleware/auth";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const validateProfileSchema = z.object({
  validated: z.boolean(),
  rejectionReason: z.string().optional(),
});

/**
 * @swagger
 * /api/users/{id}/validate-profile:
 *   post:
 *     summary: Validar o rechazar perfil de usuario
 *     description: Permite a un administrador o asesor validar o rechazar el perfil de facturación de un usuario.
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - validated
 *             properties:
 *               validated:
 *                 type: boolean
 *                 description: true para validar, false para rechazar
 *               rejectionReason:
 *                 type: string
 *                 description: Motivo del rechazo (requerido si validated es false)
 *     responses:
 *       200:
 *         description: Perfil validado/rechazado exitosamente
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: No tienes permisos para validar perfiles
 *       404:
 *         description: Usuario o perfil no encontrado
 *       500:
 *         description: Error interno del servidor
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await withAuth(request, {
      requiredRoles: ["ASIN", "ASEX", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const validator = authResult.context!.user;
    const resolvedParams = await params;
    const userId = resolvedParams.id;

    const body = await request.json();
    const validatedData = validateProfileSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
          details: validatedData.error.issues,
        },
        { status: 400 }
      );
    }

    const { validated, rejectionReason } = validatedData.data;

    // Validar que si se rechaza, se proporcione un motivo
    if (!validated && !rejectionReason) {
      return NextResponse.json(
        {
          success: false,
          error: "Debe proporcionar un motivo de rechazo",
        },
        { status: 400 }
      );
    }

    // Verificar que el usuario existe y tiene perfil
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    if (!user.profile) {
      return NextResponse.json(
        { success: false, error: "El usuario no tiene un perfil para validar" },
        { status: 404 }
      );
    }

    // Actualizar el perfil con la validación
    const updatedProfile = await prisma.profile.update({
      where: { userId: userId },
      data: {
        profileValidated: validated,
        profileValidatedBy: validated ? validator.id : null,
        profileValidatedAt: validated ? new Date() : null,
        profileRejectionReason: validated ? null : rejectionReason,
      },
    });

    return NextResponse.json({
      success: true,
      message: validated
        ? "Perfil validado exitosamente"
        : "Perfil rechazado exitosamente",
      data: {
        profileId: updatedProfile.id,
        profileValidated: updatedProfile.profileValidated,
        profileValidatedBy: updatedProfile.profileValidatedBy,
        profileValidatedAt: updatedProfile.profileValidatedAt,
        profileRejectionReason: updatedProfile.profileRejectionReason,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

