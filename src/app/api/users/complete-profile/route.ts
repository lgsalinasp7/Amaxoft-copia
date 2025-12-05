import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/middleware/auth";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { calculateNitDv } from "@/lib/nit-validator";
import { UserType, DocumentType, TaxRegime, CompanyTaxRegime } from "@prisma/client";

const completeProfileSchema = z
  .object({
    userType: z.nativeEnum(UserType),
    // Campos comunes
    email: z.string().email(),
    phone: z.string().min(1),
    cellphone: z.string().optional(),
    address: z.string().min(1),
    city: z.string().min(1),
    department: z.string().min(1),
    country: z.string().default("Colombia"),
    // Persona Natural
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    fullName: z.string().optional(),
    documentType: z.nativeEnum(DocumentType).optional(),
    documentNumber: z.string().optional(),
    taxRegime: z.nativeEnum(TaxRegime).optional(),
    rutNumber: z.string().optional(),
    // Persona Jurídica
    companyName: z.string().optional(),
    nit: z.string().optional(),
    companyTaxRegime: z.nativeEnum(CompanyTaxRegime).optional(),
    legalRepresentativeName: z.string().optional(),
    legalRepresentativeDocument: z.string().optional(),
    legalRepresentativeSuplenteName: z.string().optional(),
    legalRepresentativeSuplenteDocument: z.string().optional(),
    // Datos adicionales
    businessDevelopmentArea: z.string().optional(),
    ciiuCodes: z.string().optional(),
    obligationCodes: z.string().optional(),
    photoLogo: z.string().url().optional(),
  })
  .refine(
    (data) => {
      if (data.userType === UserType.NATURAL) {
        return !!(data.firstName || data.fullName) && !!(data.lastName || data.fullName);
      }
      return true;
    },
    {
      message: "Para persona natural se requieren nombres y apellidos",
      path: ["firstName"],
    }
  )
  .refine(
    (data) => {
      if (data.userType === UserType.NATURAL) {
        return !!data.documentType && !!data.documentNumber && !!data.taxRegime;
      }
      return true;
    },
    {
      message: "Para persona natural se requieren tipo de documento, número y régimen tributario",
      path: ["documentType"],
    }
  )
  .refine(
    (data) => {
      if (data.userType === UserType.JURIDICAL) {
        return !!data.companyName && !!data.nit && !!data.companyTaxRegime;
      }
      return true;
    },
    {
      message: "Para persona jurídica se requieren razón social, NIT y régimen tributario",
      path: ["companyName"],
    }
  )
  .refine(
    (data) => {
      if (data.userType === UserType.JURIDICAL) {
        return !!data.legalRepresentativeName && !!data.legalRepresentativeDocument;
      }
      return true;
    },
    {
      message: "Para persona jurídica se requiere representante legal principal",
      path: ["legalRepresentativeName"],
    }
  );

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

    // Calcular dígito verificador del NIT si es persona jurídica
    let nitDv: string | undefined;
    if (data.userType === UserType.JURIDICAL && data.nit) {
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

    // Crear o actualizar perfil
    const profile = await prisma.profile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        userType: data.userType,
        email: data.email,
        phone: data.phone,
        cellphone: data.cellphone,
        address: data.address,
        city: data.city,
        department: data.department,
        country: data.country || "Colombia",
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
        legalRepresentativeSuplenteName: data.legalRepresentativeSuplenteName,
        legalRepresentativeSuplenteDocument: data.legalRepresentativeSuplenteDocument,
        businessDevelopmentArea: data.businessDevelopmentArea,
        ciiuCodes: data.ciiuCodes,
        obligationCodes: data.obligationCodes,
        photoLogo: data.photoLogo,
        profileValidated: false, // Debe ser validado por admin/asesor
      },
      update: {
        userType: data.userType,
        email: data.email,
        phone: data.phone,
        cellphone: data.cellphone,
        address: data.address,
        city: data.city,
        department: data.department,
        country: data.country || "Colombia",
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
        legalRepresentativeSuplenteName: data.legalRepresentativeSuplenteName,
        legalRepresentativeSuplenteDocument: data.legalRepresentativeSuplenteDocument,
        businessDevelopmentArea: data.businessDevelopmentArea,
        ciiuCodes: data.ciiuCodes,
        obligationCodes: data.obligationCodes,
        photoLogo: data.photoLogo,
        profileValidated: false, // Resetear validación si se actualiza
      },
    });

    // Actualizar flag de perfil completado en User (pero aún no validado)
    await prisma.user.update({
      where: { id: user.id },
      data: {
        profileCompleted: true, // El usuario completó el formulario, pero necesita validación
      },
    });

    return NextResponse.json({
      success: true,
      message:
        "Perfil guardado exitosamente. Será revisado por un administrador antes de poder generar PINs.",
      data: {
        profileId: profile.id,
        profileValidated: profile.profileValidated,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
