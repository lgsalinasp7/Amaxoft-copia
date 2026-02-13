import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";
import { PinService } from "@/services/pinService";
import { prisma } from "@/lib/prisma";
import {
  validateNaturalPersonProfile,
  validateJuridicalPersonProfile,
  validateRequiredDocuments,
  ProfileData,
} from "@/lib/profile-validation";
import { UserType } from "@prisma/client";
import { logger } from "@/lib/logger";
import { UserRole } from "@/types/auth-extended";

const quotationIdParamsSchema = z.object({
  id: z.string().min(1),
});

/**
 * @swagger
 * /api/quotations/{id}/pin/generate:
 *   post:
 *     summary: Generar PIN de autorización
 *     description: Genera un PIN de 6 dígitos para autorizar una cotización
 *     tags: [Cotizaciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la cotización
 *     responses:
 *       200:
 *         description: PIN generado exitosamente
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
 *                     quotationId:
 *                       type: string
 *                       example: "quot_123"
 *                     pin:
 *                       type: string
 *                       example: "123456"
 *                     expiresAt:
 *                       type: string
 *                       format: date-time
 *                     expiresInMinutes:
 *                       type: integer
 *                       example: 15
 *                     maxAttempts:
 *                       type: integer
 *                       example: 3
 *                 message:
 *                   type: string
 *                   example: "PIN generado exitosamente. Válido por 15 minutos"
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: No autorizado
 *       403:
 *         description: No tienes permisos para generar PINs
 *       404:
 *         description: Cotización no encontrada
 *       409:
 *         description: La cotización no está en estado válido para generar PIN
 *       500:
 *         description: Error interno del servidor
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Autenticación y autorización
    // Permitir tanto administradores como asesores para generar PINs
    const allowedRoles: UserRole[] = [
      "ASIN",
      "ASEX",
      "ADM1",
      "ADM2",
      "CEO1",
      "CEO2",
      "CEO3",
      "CEOM",
    ];
    const authResult = await withAuth(request, {
      requiredRoles: allowedRoles,
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;

    // Verificación adicional de seguridad (aunque ya se verificó en withAuth)
    if (!allowedRoles.includes(user.role)) {
      return NextResponse.json(
        { success: false, error: "No tienes permisos para generar PINs" },
        { status: 403 }
      );
    }

    // Obtener parámetros
    const resolvedParams = await params;

    // Validación de parámetros
    const paramsValidation = quotationIdParamsSchema.safeParse(resolvedParams);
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

    const { id: quotationId } = paramsValidation.data;

    // Obtener cotización con usuario y perfil (incluyendo relaciones de ubicación)
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        user: {
          include: {
            profile: {
              include: {
                cityRelation: true,
                state: true,
                country: true,
              },
            },
            documents: {
              select: {
                documentType: true,
                fileName: true,
                fileUrl: true,
              },
            },
          },
        },
      },
    });

    if (!quotation) {
      return NextResponse.json(
        { success: false, error: "Cotización no encontrada" },
        { status: 404 }
      );
    }

    if (!quotation.user) {
      return NextResponse.json(
        { success: false, error: "La cotización no tiene un usuario asociado" },
        { status: 400 }
      );
    }

    // Validar que el perfil esté completo
    if (!quotation.user.profileCompleted || !quotation.user.profile) {
      return NextResponse.json(
        {
          success: false,
          error:
            "El perfil del usuario no está completo. Debe completar todos los datos de facturación antes de generar el PIN.",
          code: "PROFILE_INCOMPLETE",
        },
        { status: 400 }
      );
    }

    const profile = quotation.user.profile;

    // Obtener nombres de ubicación desde relaciones si los campos legacy están null
    // Esto asegura que siempre tengamos los nombres para validación
    let cityName = profile.cityLegacy;
    let departmentName = profile.departmentLegacy;
    let countryName = profile.countryLegacy || "Colombia";

    if (!cityName && profile.cityId) {
      const city = await prisma.city.findUnique({
        where: { id: profile.cityId },
        select: { nameEs: true, name: true },
      });
      if (city) {
        cityName = city.nameEs || city.name || null;
      }
    }

    if (!departmentName && profile.stateId) {
      const state = await prisma.state.findUnique({
        where: { id: profile.stateId },
        select: { nameEs: true, name: true },
      });
      if (state) {
        departmentName = state.nameEs || state.name || null;
      }
    }

    if (!countryName && profile.countryId) {
      const country = await prisma.country.findUnique({
        where: { id: profile.countryId },
        select: { nameEs: true, name: true },
      });
      if (country) {
        countryName = country.nameEs || country.name || "Colombia";
      }
    }

    // Log detallado del estado del perfil antes de validar
    logger.info(
      {
        quotationId,
        userId: quotation.user.id,
        userType: profile.userType,
        locationData: {
          cityLegacy: profile.cityLegacy,
          cityId: profile.cityId,
          cityName,
          departmentLegacy: profile.departmentLegacy,
          stateId: profile.stateId,
          departmentName,
          countryLegacy: profile.countryLegacy,
          countryId: profile.countryId,
          countryName,
        },
      },
      "Estado del perfil antes de validar para generar PIN"
    );

    // Mapear profile de Prisma a ProfileData
    // Usar nombres obtenidos desde relaciones si los campos legacy están null
    const profileData: ProfileData = {
      userType: profile.userType,
      email: profile.email,
      phone: profile.phone,
      address: profile.address,
      // Campos legacy (llenados desde relaciones si estaban null)
      city: cityName,
      department: departmentName,
      country: countryName,
      // IDs de relaciones (para validación alternativa)
      cityId: profile.cityId || null,
      stateId: profile.stateId || null,
      countryId: profile.countryId || null,
      firstName: profile.firstName,
      lastName: profile.lastName,
      fullName: profile.fullName,
      documentType: profile.documentType,
      documentNumber: profile.documentNumber,
      taxRegime: profile.taxRegime,
      rutNumber: profile.rutNumber,
      companyName: profile.companyName,
      nit: profile.nit,
      nitDv: profile.nitDv,
      companyTaxRegime: profile.companyTaxRegime,
      legalRepresentativeName: profile.legalRepresentativeName,
      legalRepresentativeDocument: profile.legalRepresentativeDocument,
      legalRepresentativeSuplenteName: profile.legalRepresentativeSuplenteName,
      legalRepresentativeSuplenteDocument: profile.legalRepresentativeSuplenteDocument,
      businessDevelopmentArea: null, // Ya no se usa como string, ahora es relación
      ciiuCodes: null, // Ya no se usa como string, ahora es relación
      obligationCodes: null, // Ya no se usa como string, ahora es relación
      photoLogo: profile.photoLogo,
    };

    // Validar campos del perfil según tipo de usuario
    let profileValidation;
    if (profileData.userType === UserType.NATURAL) {
      profileValidation = validateNaturalPersonProfile(profileData);
    } else {
      profileValidation = validateJuridicalPersonProfile(profileData);
    }

    if (!profileValidation.isValid) {
      const errorMsg = `El perfil tiene campos incompletos: ${profileValidation.missingFields.join(", ")}`;
      logger.warn(
        {
          quotationId,
          userId: quotation.user.id,
          userType: profileData.userType,
          missingFields: profileValidation.missingFields,
          profileData: {
            city: profileData.city,
            cityId: profileData.cityId,
            department: profileData.department,
            stateId: profileData.stateId,
            country: profileData.country,
            countryId: profileData.countryId,
          },
        },
        errorMsg
      );

      return NextResponse.json(
        {
          success: false,
          error: errorMsg,
          code: "PROFILE_FIELDS_INCOMPLETE",
          details: {
            missingFields: profileValidation.missingFields,
          },
        },
        { status: 400 }
      );
    }

    // Validar documentos requeridos
    const documents = quotation.user.documents.map((doc) => ({
      documentType: doc.documentType,
      fileName: doc.fileName,
      fileUrl: doc.fileUrl,
    }));

    const documentsValidation = validateRequiredDocuments(documents, profile.userType);

    if (!documentsValidation.isValid) {
      const errorMsg = `Faltan documentos requeridos: ${documentsValidation.missingDocuments.join(", ")}`;
      logger.warn(
        {
          quotationId,
          userId: quotation.user.id,
          userType: profile.userType,
          missingDocuments: documentsValidation.missingDocuments,
          uploadedDocuments: documents.map((d) => d.documentType),
        },
        errorMsg
      );

      return NextResponse.json(
        {
          success: false,
          error: errorMsg,
          code: "DOCUMENTS_INCOMPLETE",
          details: {
            missingDocuments: documentsValidation.missingDocuments,
          },
        },
        { status: 400 }
      );
    }

    // Validar que el perfil haya sido validado por un admin/asesor
    if (!profile.profileValidated) {
      return NextResponse.json(
        {
          success: false,
          error:
            "El perfil debe ser validado por un administrador o asesor antes de generar el PIN.",
          code: "PROFILE_NOT_VALIDATED",
        },
        { status: 400 }
      );
    }

    // Generar PIN
    const pinData = await PinService.createPin(quotationId, user.id);

    // Calcular minutos restantes
    const now = new Date();
    const expiresInMinutes = Math.ceil((pinData.expiresAt.getTime() - now.getTime()) / (1000 * 60));

    return NextResponse.json({
      success: true,
      data: {
        quotationId: pinData.quotationId,
        pin: pinData.pin,
        expiresAt: pinData.expiresAt,
        expiresInMinutes,
        maxAttempts: pinData.maxAttempts,
      },
      message: "PIN generado exitosamente. Válido por 15 minutos",
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "Cotización no encontrada") {
        return NextResponse.json({ success: false, error: error.message }, { status: 404 });
      }
      if (error.message === "La cotización no está en estado válido para generar PIN") {
        return NextResponse.json({ success: false, error: error.message }, { status: 409 });
      }
    }

    return handleApiError(error);
  }
}
