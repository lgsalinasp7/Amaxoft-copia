import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PinService } from "@/services/pinService";
import {
  validateRequiredDocuments,
  validateNaturalPersonProfile,
  validateJuridicalPersonProfile,
  ProfileData,
} from "@/lib/profile-validation";
import { UserType } from "@prisma/client";
import { logger } from "@/lib/logger";
import { ROLE_GROUPS } from "@/lib/constants/roles";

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
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authResult = await withAuth(request, {
      requiredRoles: ROLE_GROUPS.STAFF,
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
      return NextResponse.json({ success: false, error: "Usuario no encontrado" }, { status: 404 });
    }

    if (!user.profile) {
      return NextResponse.json(
        { success: false, error: "El usuario no tiene un perfil para validar" },
        { status: 404 }
      );
    }

    // Si es un asesor (no admin), verificar que tenga asignada alguna cotización de este usuario
    const isAdvisorRole = ROLE_GROUPS.ALL_ADVISORS.includes(validator.role);
    const isAdminRole = ROLE_GROUPS.MANAGEMENT.includes(validator.role);

    if (isAdvisorRole && !isAdminRole) {
      // Obtener el advisor del usuario que está validando
      const validatorAdvisor = await prisma.advisor.findUnique({
        where: { userId: validator.id },
      });

      if (!validatorAdvisor) {
        return NextResponse.json(
          { success: false, error: "No se encontró tu perfil de asesor" },
          { status: 403 }
        );
      }

      // Verificar que el asesor tenga asignada alguna cotización de este cliente
      const hasAssignment = await prisma.advisorQuotation.findFirst({
        where: {
          advisorId: validatorAdvisor.id,
          quotation: {
            userId: userId,
          },
        },
      });

      if (!hasAssignment) {
        return NextResponse.json(
          {
            success: false,
            error: "Solo puedes validar perfiles de clientes cuyas cotizaciones tengas asignadas",
          },
          { status: 403 }
        );
      }
    }

    // Si se está validando, verificar que todos los documentos requeridos estén presentes
    // E TAMBIÉN que todos los campos obligatorios del perfil estén completos
    if (validated) {
      // 1. Validar Campos del Perfil
      const profileData: ProfileData = {
        userType: user.profile.userType as UserType,
        email: user.profile.email,
        phone: user.profile.phone,
        address: user.profile.address,
        city: user.profile.cityLegacy,
        department: user.profile.departmentLegacy,
        country: user.profile.countryLegacy,
        cityId: user.profile.cityId,
        stateId: user.profile.stateId,
        countryId: user.profile.countryId,
        firstName: user.profile.firstName,
        lastName: user.profile.lastName,
        fullName: user.profile.fullName,
        documentType: user.profile.documentType,
        documentNumber: user.profile.documentNumber,
        taxRegime: user.profile.taxRegime,
        rutNumber: user.profile.rutNumber,
        companyName: user.profile.companyName,
        nit: user.profile.nit,
        nitDv: user.profile.nitDv,
        companyTaxRegime: user.profile.companyTaxRegime,
        legalRepresentativeName: user.profile.legalRepresentativeName,
        legalRepresentativeDocument: user.profile.legalRepresentativeDocument,
        legalRepresentativeSuplenteName: user.profile.legalRepresentativeSuplenteName,
        legalRepresentativeSuplenteDocument: user.profile.legalRepresentativeSuplenteDocument,
        photoLogo: user.profile.photoLogo,
      };

      let profileFieldsValidation;
      if (profileData.userType === UserType.NATURAL) {
        profileFieldsValidation = validateNaturalPersonProfile(profileData);
      } else {
        profileFieldsValidation = validateJuridicalPersonProfile(profileData);
      }

      if (!profileFieldsValidation.isValid) {
        return NextResponse.json(
          {
            success: false,
            error: "El perfil tiene campos obligatorios incompletos",
            details: {
              missingFields: profileFieldsValidation.missingFields,
            },
          },
          { status: 400 }
        );
      }

      // 2. Validar Documentos
      const userDocuments = await prisma.userDocument.findMany({
        where: { userId: userId },
        select: {
          documentType: true,
          fileName: true,
          fileUrl: true,
        },
      });

      const documentsValidation = validateRequiredDocuments(
        userDocuments.map((doc) => ({
          documentType: doc.documentType,
          fileName: doc.fileName,
          fileUrl: doc.fileUrl,
        })),
        user.profile.userType as UserType
      );

      if (!documentsValidation.isValid) {
        return NextResponse.json(
          {
            success: false,
            error: "Faltan documentos requeridos para validar el perfil",
            details: {
              missingDocuments: documentsValidation.missingDocuments,
            },
          },
          { status: 400 }
        );
      }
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

    // Registrar evento de validación/rechazo en historial de cotizaciones asociadas
    const userQuotations = await prisma.quotation.findMany({
      where: { userId: userId },
      select: { id: true, status: true },
    });

    for (const quotation of userQuotations) {
      const eventType = validated ? "[PROFILE_VALIDATED]" : "[PROFILE_REJECTED]";
      const eventMessage = validated
        ? "El perfil tributario del cliente ha sido aprobado"
        : `El perfil tributario del cliente ha sido rechazado. Motivo: ${rejectionReason}`;

      await prisma.quotationStatusHistory.create({
        data: {
          quotationId: quotation.id,
          status: quotation.status,
          changedBy: validator.id,
          reason: `${eventType} ${eventMessage}`,
        },
      });
    }

    // Si el perfil fue validado, generar PIN automáticamente para las cotizaciones pendientes
    let pinsGenerated = 0;
    if (validated) {
      try {
        // Buscar cotizaciones del usuario que estén en estado válido para generar PIN
        const quotations = await prisma.quotation.findMany({
          where: {
            userId: userId,
            status: {
              in: ["ASSIGNED", "PENDING_AUTHORIZATION"],
            },
          },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                customId: true,
              },
            },
          },
        });

        // Generar PIN para cada cotización válida
        // Nota: PinService.createPin ya envía el email automáticamente
        for (const quotation of quotations) {
          try {
            await PinService.createPin(quotation.id, validator.id);
            pinsGenerated++;
            logger.info(
              {
                quotationId: quotation.id,
                consecutiveNumber: quotation.consecutiveNumber,
                userId,
                validatorId: validator.id,
              },
              "PIN auto-generated and email sent after profile validation"
            );
          } catch (pinError) {
            logger.error(
              {
                quotationId: quotation.id,
                error: pinError instanceof Error ? pinError.message : String(pinError),
              },
              "Error generating PIN after profile validation"
            );
            // Continuar con las demás cotizaciones aunque una falle
          }
        }
      } catch (error) {
        logger.error(
          {
            userId,
            error: error instanceof Error ? error.message : String(error),
          },
          "Error processing quotations after profile validation"
        );
        // No fallar la validación si hay error al generar PINs
      }
    }

    return NextResponse.json({
      success: true,
      message: validated
        ? `Perfil validado exitosamente. ${pinsGenerated > 0 ? `Se generaron ${pinsGenerated} PIN(s) automáticamente y se enviaron por email al usuario.` : ""}`
        : "Perfil rechazado exitosamente",
      data: {
        profileId: updatedProfile.id,
        profileValidated: updatedProfile.profileValidated,
        profileValidatedBy: updatedProfile.profileValidatedBy,
        profileValidatedAt: updatedProfile.profileValidatedAt,
        profileRejectionReason: updatedProfile.profileRejectionReason,
        pinsGenerated,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
