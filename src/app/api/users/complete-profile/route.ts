import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/middleware-modules/auth";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { calculateNitDv } from "@/lib/nit-validator";
import { UserType, DocumentType, TaxRegime, CompanyTaxRegime } from "@prisma/client";
import bcrypt from "bcryptjs";
import { completeProfileSchema } from "@/lib/validations/profile-schemas";

// El schema ahora se importa desde profile-schemas.ts

/**
 * @swagger
 * /api/users/complete-profile:
 *   post:
 *     summary: Completar perfil de usuario
 *     description: Guarda o actualiza los datos completos del perfil del usuario para facturación
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userType:
 *                 type: string
 *                 enum: [NATURAL, JURIDICAL]
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *               cellphone:
 *                 type: string
 *               address:
 *                 type: string
 *               city:
 *                 type: string
 *               department:
 *                 type: string
 *               country:
 *                 type: string
 *                 default: "Colombia"
 *     responses:
 *       200:
 *         description: Perfil completado exitosamente
 *       400:
 *         description: Datos inválidos o incompletos
 *       401:
 *         description: No autorizado
 *       500:
 *         description: Error interno del servidor
 */
export async function POST(request: NextRequest) {
  try {
    const authResult = await withAuth(request);
    if (!authResult.success) {
      return authResult.response!;
    }

    const user = authResult.context!.user;
    const body = await request.json();

    // Validar datos
    const validation = completeProfileSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos inválidos",
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Obtener cotización para acceder a clientEmail
    let quotation = null;
    if (data.quotationId) {
      quotation = await prisma.quotation.findUnique({
        where: { id: data.quotationId },
        select: { id: true, clientEmail: true, userId: true },
      });

      if (!quotation) {
        return NextResponse.json(
          {
            success: false,
            error: "Cotización no encontrada",
          },
          { status: 404 }
        );
      }
    }

    // Determinar email final para User según las opciones
    let finalAuthEmail: string;
    if (data.userType === UserType.NATURAL) {
      // Persona Natural siempre usa el email de la cotización
      finalAuthEmail = quotation?.clientEmail || data.email;
    } else if (data.userType === UserType.JURIDICA) {
      // Persona Jurídica puede usar el mismo o crear uno nuevo
      if (data.useQuotationEmail === true) {
        finalAuthEmail = quotation?.clientEmail || data.email;
      } else {
        finalAuthEmail = data.authEmail!; // Ya validado en el schema
      }
    } else {
      finalAuthEmail = data.email;
    }

    // Verificar si User existe con el email determinado
    const existingUserWithEmail = await prisma.user.findUnique({
      where: { email: finalAuthEmail },
      select: { id: true },
    });

    let targetUserId = user.id;

    // Si el email es diferente al del usuario actual y ya existe otro usuario con ese email
    if (existingUserWithEmail && existingUserWithEmail.id !== user.id) {
      return NextResponse.json(
        {
          success: false,
          error: "Este email ya está registrado por otro usuario",
        },
        { status: 400 }
      );
    }

    // Si es nuevo usuario (email no existe) y se proporcionó password
    if (!existingUserWithEmail && data.password) {
      // Crear nuevo User con el email y password
      const hashedPassword = await bcrypt.hash(data.password, 12);
      const newUser = await prisma.user.create({
        data: {
          email: finalAuthEmail,
          password: hashedPassword,
          name:
            data.userType === UserType.NATURAL
              ? data.fullName ||
                `${data.firstName} ${data.lastName}`.trim() ||
                finalAuthEmail.split("@")[0]
              : data.companyName || finalAuthEmail.split("@")[0],
          role: "USST",
          customId: `USST-${Date.now()}`,
          profileCompleted: false,
        },
      });
      targetUserId = newUser.id;
    } else if (existingUserWithEmail && existingUserWithEmail.id === user.id) {
      // Usuario actual - actualizar email si cambió
      if (user.email !== finalAuthEmail) {
        await prisma.user.update({
          where: { id: user.id },
          data: { email: finalAuthEmail },
        });
      }
    } else if (!existingUserWithEmail && !data.password) {
      // Email nuevo pero sin password - error
      return NextResponse.json(
        {
          success: false,
          error: "Debes proporcionar una contraseña para el nuevo email",
        },
        { status: 400 }
      );
    }

    // Calcular dígito verificador del NIT si es persona jurídica
    let nitDv: string | undefined;
    if (data.userType === UserType.JURIDICA && data.nit) {
      try {
        nitDv = calculateNitDv(data.nit);
      } catch (error) {
        return NextResponse.json(
          {
            success: false,
            error: "NIT inválido",
            details:
              error instanceof Error ? error.message : "Error al calcular dígito verificador",
          },
          { status: 400 }
        );
      }
    }

    // Crear o actualizar perfil (usar targetUserId que puede ser el usuario actual o uno nuevo)
    const profile = await prisma.profile.upsert({
      where: { userId: targetUserId },
      create: {
        userId: targetUserId,
        userType: data.userType,
        email: data.email,
        phone: data.phone,
        address: data.address,
        // Ubicación - IDs de relaciones
        countryId: data.countryId,
        stateId: data.stateId,
        cityId: data.cityId,
        // Campos legacy para compatibilidad temporal
        cityLegacy: data.city,
        departmentLegacy: data.department,
        countryLegacy: data.country || "Colombia",
        firstName: data.firstName,
        lastName: data.lastName,
        fullName:
          data.fullName ||
          (data.firstName && data.lastName ? `${data.firstName} ${data.lastName}` : undefined),
        documentType: data.documentType,
        documentNumber: data.documentNumber,
        taxRegime: data.taxRegime,
        rutNumber: data.rutNumber,
        companyName: data.companyName,
        nit: data.nit,
        nitDv,
        companyTaxRegime: data.companyTaxRegime,
        legalRepresentativeName: data.legalRepresentativeName,
        legalRepresentativeDocument: data.legalRepresentativeDocument,
        legalRepresentativePhone: data.legalRepresentativePhone,
        legalRepresentativeEmail: data.legalRepresentativeEmail,
        legalRepresentativeSuplenteName: data.legalRepresentativeSuplenteName,
        legalRepresentativeSuplenteDocument: data.legalRepresentativeSuplenteDocument,
        businessDevelopmentAreaId: data.businessDevelopmentAreaId,
        ciiuCode1Id: data.ciiuCode1Id,
        ciiuCode2Id: data.ciiuCode2Id,
        photoLogo: data.photoLogo,
        profileValidated: false, // Debe ser validado por admin/asesor
      },
      update: {
        userType: data.userType,
        email: data.email,
        phone: data.phone,
        address: data.address,
        // Ubicación - IDs de relaciones
        countryId: data.countryId,
        stateId: data.stateId,
        cityId: data.cityId,
        // Campos legacy para compatibilidad temporal
        cityLegacy: data.city,
        departmentLegacy: data.department,
        countryLegacy: data.country || "Colombia",
        firstName: data.firstName,
        lastName: data.lastName,
        fullName:
          data.fullName ||
          (data.firstName && data.lastName ? `${data.firstName} ${data.lastName}` : undefined),
        documentType: data.documentType,
        documentNumber: data.documentNumber,
        taxRegime: data.taxRegime,
        rutNumber: data.rutNumber,
        companyName: data.companyName,
        nit: data.nit,
        nitDv,
        companyTaxRegime: data.companyTaxRegime,
        legalRepresentativeName: data.legalRepresentativeName,
        legalRepresentativeDocument: data.legalRepresentativeDocument,
        legalRepresentativePhone: data.legalRepresentativePhone,
        legalRepresentativeEmail: data.legalRepresentativeEmail,
        legalRepresentativeSuplenteName: data.legalRepresentativeSuplenteName,
        legalRepresentativeSuplenteDocument: data.legalRepresentativeSuplenteDocument,
        businessDevelopmentAreaId: data.businessDevelopmentAreaId,
        ciiuCode1Id: data.ciiuCode1Id,
        ciiuCode2Id: data.ciiuCode2Id,
        photoLogo: data.photoLogo,
        profileValidated: false, // Resetear validación si se actualiza
      },
    });

    // Manejar relación many-to-many con taxObligations
    if (data.obligationIds && data.obligationIds.length > 0) {
      await prisma.profile.update({
        where: { userId: targetUserId },
        data: {
          taxObligations: {
            set: data.obligationIds.map((id) => ({ id })),
          },
        },
      });
    } else {
      // Si no se proporcionan obligaciones, limpiar las existentes
      await prisma.profile.update({
        where: { userId: targetUserId },
        data: {
          taxObligations: {
            set: [],
          },
        },
      });
    }

    // Actualizar flag de perfil completado en User (pero aún no validado)
    await prisma.user.update({
      where: { id: targetUserId },
      data: {
        profileCompleted: true, // El usuario completó el formulario, pero necesita validación
      },
    });

    // Vincular userId a Quotation si se proporcionó quotationId
    if (quotation && quotation.id) {
      await prisma.quotation.update({
        where: { id: quotation.id },
        data: {
          userId: targetUserId,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message:
        "Perfil guardado exitosamente. Será revisado por un asesor o administrador antes de poder generar PINs. Recibirás un email con el PIN una vez que tu perfil sea aprobado.",
      data: {
        profileId: profile.id,
        profileValidated: profile.profileValidated,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
