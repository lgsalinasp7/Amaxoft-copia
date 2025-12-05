import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { prisma } from "@/lib/prisma";
import { userService } from "@/services/userService";
import { EmailService } from "@/services/emailService";
import { logger } from "@/lib/logger";
import { handleApiError } from "@/lib/error-handler";
import bcrypt from "bcryptjs";
import { UserType, DocumentType, TaxRegime, CompanyTaxRegime, UserRole } from "@prisma/client";
import { generateAuthToken, generateConfirmationToken } from "@/lib/jwt-utils";
import { setAuthCookie, getCookieExpirationDate } from "@/lib/auth-cookies";
import { createRegisterAuditLog } from "@/lib/audit-helpers";
import { validateUserRegistrationResponse } from "@/lib/user-validation";
import { createUserResponse, createTokenPayload } from "@/lib/user-transformers";
import { linkTemporaryQuotationsToUser } from "@/lib/quotation-temporary";
import { quotationService } from "@/services/quotationService";

// Schema de validación para registro simplificado (rápido)
const quickRegisterSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  email: z.string().email("Email inválido"),
  phone: z.string().min(1, "El teléfono es requerido"),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").optional(),
  confirmPassword: z.string().optional(),
  // Consentimientos legales (Ley 1581/2012 - OBLIGATORIOS)
  acceptDataPolicy: z.boolean().refine((val) => val === true, {
    message: "Debes aceptar la Política de Tratamiento de Datos Personales",
  }),
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: "Debes aceptar los Términos y Condiciones",
  }),
  acceptMarketing: z.boolean().optional(),
});

// Schema de validación para registro completo (tradicional)
const fullRegisterSchema = z
  .object({
    email: z.string().email("Email inválido"),
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
    confirmPassword: z.string(),
    userType: z.nativeEnum(UserType),

    // Datos comunes
    phone: z.string().min(1, "El teléfono es requerido"),
    address: z.string().min(1, "La dirección es requerida"),
    city: z.string().min(1, "La ciudad es requerida"),
    department: z.string().min(1, "El departamento es requerido"),

    // Datos persona natural (opcionales, validados en lógica)
    fullName: z.string().optional(),
    documentType: z.nativeEnum(DocumentType).optional(),
    documentNumber: z.string().optional(),
    taxRegime: z.nativeEnum(TaxRegime).optional(),
    rutNumber: z.string().optional(),

    // Datos persona jurídica (opcionales, validados en lógica)
    companyName: z.string().optional(),
    nit: z.string().optional(),
    companyTaxRegime: z.nativeEnum(CompanyTaxRegime).optional(),
    legalRepresentativeName: z.string().optional(),
    legalRepresentativeDocument: z.string().optional(),

    // Consentimientos legales (Ley 1581/2012 - OBLIGATORIOS)
    acceptDataPolicy: z.boolean().refine((val) => val === true, {
      message: "Debes aceptar la Política de Tratamiento de Datos Personales",
    }),
    acceptTerms: z.boolean().refine((val) => val === true, {
      message: "Debes aceptar los Términos y Condiciones",
    }),
    acceptMarketing: z.boolean().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Registrar nuevo usuario
 *     description: Crea una nueva cuenta de usuario en el sistema
 *     tags: [Autenticación]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - confirmPassword
 *               - userType
 *               - phone
 *               - address
 *               - city
 *               - department
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "nuevo@empresa.com"
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 example: "password123"
 *               confirmPassword:
 *                 type: string
 *                 example: "password123"
 *               userType:
 *                 type: string
 *                 enum: [NATURAL, JURIDICA]
 *               phone:
 *                 type: string
 *                 example: "+57 300 123 4567"
 *               address:
 *                 type: string
 *                 example: "Calle 123 #45-67"
 *               city:
 *                 type: string
 *                 example: "Bogotá"
 *               department:
 *                 type: string
 *                 example: "Cundinamarca"
 *               fullName:
 *                 type: string
 *                 example: "Juan Pérez"
 *               documentType:
 *                 type: string
 *                 enum: [CEDULA_CIUDADANIA, CEDULA_EXTRANJERIA, PASAPORTE, NIT]
 *               documentNumber:
 *                 type: string
 *                 example: "1234567890"
 *               companyName:
 *                 type: string
 *                 example: "Empresa S.A.S."
 *               nit:
 *                 type: string
 *                 example: "900123456-7"
 *     responses:
 *       201:
 *         description: Usuario registrado exitosamente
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
 *                     user:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         email:
 *                           type: string
 *                         name:
 *                           type: string
 *                         role:
 *                           type: string
 *                         customId:
 *                           type: string
 *                     accessToken:
 *                       type: string
 *                     expires:
 *                       type: string
 *       400:
 *         description: Datos de entrada inválidos
 *       409:
 *         description: El usuario ya existe
 *       500:
 *         description: Error interno del servidor
 */
export async function POST(request: NextRequest) {
  const requestId = request.headers.get("x-request-id") || "unknown";
  const requestLogger = logger.child({ requestId, action: "register" });

  try {
    requestLogger.info({}, "Registration process started");

    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.AUTH);
    if (!rateLimitResult.success) {
      requestLogger.warn({}, "Rate limit exceeded");
      return rateLimitResult.response!;
    }

    // Parsear datos
    const body = await request.json();

    // Detectar tipo de registro: simplificado o completo
    const isQuickRegister =
      !body.userType && !body.address && !body.city && !body.department && body.email && body.phone;

    let data: any;

    if (isQuickRegister) {
      // Registro rápido (simplificado)
      const quickValidation = quickRegisterSchema.safeParse(body);
      if (!quickValidation.success) {
        requestLogger.warn(
          { issues: quickValidation.error.issues },
          "Quick registration validation failed"
        );
        return NextResponse.json(
          {
            success: false,
            error: "Datos de entrada inválidos",
            details: quickValidation.error.issues,
          },
          { status: 400 }
        );
      }
      data = quickValidation.data;
      requestLogger.debug({ email: data.email }, "Quick registration validated");
    } else {
      // Registro completo (tradicional)
      const fullValidation = fullRegisterSchema.safeParse(body);
      if (!fullValidation.success) {
        requestLogger.warn(
          { issues: fullValidation.error.issues },
          "Full registration validation failed"
        );
        return NextResponse.json(
          {
            success: false,
            error: "Datos de entrada inválidos",
            details: fullValidation.error.issues,
          },
          { status: 400 }
        );
      }
      data = fullValidation.data;
      requestLogger.debug(
        { email: data.email, userType: data.userType },
        "Full registration validated"
      );

      // Validar campos específicos según tipo de usuario usando helper
      const validationResponse = validateUserRegistrationResponse(data);
      if (validationResponse) {
        return validationResponse;
      }
    }

    // Verificar si el email ya existe
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      requestLogger.warn({ email: data.email }, "Email already registered");

      // Si es registro rápido, intentar vincular cotizaciones temporales al usuario existente
      if (isQuickRegister) {
        // Verificar si hay cotizaciones temporales para vincular
        const temporaryQuotations = await prisma.quotation.findMany({
          where: {
            userId: null,
            OR: [{ temporaryEmail: data.email }, { temporaryPhone: data.phone }],
          },
          select: { id: true },
        });

        requestLogger.debug(
          {
            userId: existingUser.id,
            email: data.email,
            phone: data.phone,
            temporaryQuotationsCount: temporaryQuotations.length,
          },
          "Checking for temporary quotations to link"
        );

        // Intentar vincular cotizaciones temporales
        const linkedCount = await linkTemporaryQuotationsToUser(
          existingUser.id,
          data.email,
          data.phone
        );

        // Verificar si el usuario ya tiene cotizaciones vinculadas
        const existingQuotationsCount = await prisma.quotation.count({
          where: {
            userId: existingUser.id,
            status: "OPEN",
          },
        });

        requestLogger.debug(
          {
            userId: existingUser.id,
            linkedCount,
            existingQuotationsCount,
          },
          "Quotation linking results"
        );

        // Si se vincularon cotizaciones O el usuario ya tiene cotizaciones, autenticarlo
        if (linkedCount > 0 || existingQuotationsCount > 0) {
          // Recargar usuario para obtener el rol actualizado (puede haber cambiado)
          const updatedUser = await prisma.user.findUnique({
            where: { id: existingUser.id },
          });

          if (updatedUser) {
            const tokenPayload = createTokenPayload(updatedUser);
            const token = generateAuthToken(tokenPayload);
            const cookieExpires = getCookieExpirationDate();

            const response = NextResponse.json(
              {
                success: true,
                data: {
                  user: createUserResponse({
                    id: updatedUser.id,
                    email: updatedUser.email,
                    name: updatedUser.name ?? null,
                    role: updatedUser.role,
                    customId: updatedUser.customId,
                    currentMembershipId: updatedUser.currentMembershipId ?? null,
                    companyName: updatedUser.companyName ?? null,
                    profilePhoto: updatedUser.profilePhoto ?? null,
                    hasCompletedPurchase: updatedUser.hasCompletedPurchase ?? false,
                    purchaseDate: updatedUser.purchaseDate ?? null,
                    membershipId: updatedUser.membershipId ?? null,
                    isActive: updatedUser.isActive,
                    createdAt: updatedUser.createdAt,
                  }),
                  expires: cookieExpires.toISOString(),
                },
                message:
                  linkedCount > 0
                    ? "Las cotizaciones se han vinculado a tu cuenta existente."
                    : "Bienvenido de nuevo. Tu cuenta está lista.",
                linkedQuotations: linkedCount,
                existingQuotations: existingQuotationsCount,
              },
              { status: 200 }
            );

            // Establecer cookie HttpOnly usando helper
            setAuthCookie(response, token);
            response.headers.set("x-request-id", requestId);

            requestLogger.info(
              {
                userId: updatedUser.id,
                email: updatedUser.email,
                linkedCount,
                existingQuotationsCount,
                role: updatedUser.role,
              },
              "Existing user authenticated"
            );

            return response;
          }
        }
      }

      // Si no se vincularon cotizaciones y no es registro rápido, retornar error con opciones
      requestLogger.warn(
        {
          userId: existingUser.id,
          email: data.email,
          isQuickRegister,
        },
        "No quotations to link, returning 409 with options"
      );

      return NextResponse.json(
        {
          success: false,
          error: "Este email ya está registrado.",
          errorCode: "EMAIL_EXISTS",
          existingUser: true,
          hasPassword: !!existingUser.password, // Indica si el usuario tiene contraseña configurada
          options: {
            login: true, // Opción de iniciar sesión disponible
            recoverPassword: !!existingUser.password, // Solo si tiene contraseña puede recuperarla
          },
          message:
            "Este email ya está registrado. Puedes iniciar sesión o recuperar tu contraseña si la olvidaste.",
        },
        { status: 409 }
      );
    }

    // Hash de la contraseña (si se proporciona)
    const hashedPassword = data.password ? await bcrypt.hash(data.password, 12) : null;
    requestLogger.debug({}, "Password processed");

    // Preparar datos para crear usuario
    const userData: any = {
      email: data.email,
      phone: data.phone,
      password: hashedPassword,
      role: UserRole.USST, // Por defecto Usuario Estándar
      // Consentimientos legales (Ley 1581/2012)
      acceptedDataPolicy: data.acceptDataPolicy,
      acceptedTerms: data.acceptTerms,
      acceptedMarketing: data.acceptMarketing || false,
      dataConsentDate: new Date(),
      termsConsentDate: new Date(),
    };

    if (isQuickRegister) {
      // Registro rápido: solo datos mínimos
      userData.userType = UserType.NATURAL; // Por defecto, se puede cambiar después
      userData.name = data.name; // Nombres y apellidos del usuario
      userData.address = "";
      userData.city = "";
      userData.department = "";
    } else {
      // Registro completo: todos los datos
      userData.name = data.userType === UserType.NATURAL ? data.fullName : data.companyName;
      userData.userType = data.userType;
      userData.address = data.address;
      userData.city = data.city;
      userData.department = data.department;
      // Persona Natural
      userData.fullName = data.fullName;
      userData.documentType = data.documentType;
      userData.documentNumber = data.documentNumber;
      userData.taxRegime = data.taxRegime;
      userData.rutNumber = data.rutNumber;
      // Persona Jurídica
      userData.companyName = data.companyName;
      userData.nit = data.nit;
      userData.companyTaxRegime = data.companyTaxRegime;
      userData.legalRepresentativeName = data.legalRepresentativeName;
      userData.legalRepresentativeDocument = data.legalRepresentativeDocument;
    }

    // Crear usuario
    let newUser = await userService.createUser(userData);
    requestLogger.info(
      { userId: newUser.id, customId: newUser.customId, isQuickRegister },
      "User created"
    );

    // Vincular cotizaciones temporales si es registro rápido
    // Esto también actualiza el rol del usuario basándose en la membresía de la cotización
    if (isQuickRegister) {
      try {
        const linkedCount = await linkTemporaryQuotationsToUser(newUser.id, data.email, data.phone);
        if (linkedCount > 0) {
          requestLogger.info(
            { userId: newUser.id, linkedCount },
            "Temporary quotations linked to user"
          );

          // Recargar usuario para obtener el rol actualizado (puede haber cambiado)
          const updatedUser = await prisma.user.findUnique({
            where: { id: newUser.id },
          });
          if (updatedUser) {
            newUser = {
              ...newUser,
              role: updatedUser.role,
              customId: updatedUser.customId,
            };
            requestLogger.info(
              { userId: newUser.id, newRole: updatedUser.role, newCustomId: updatedUser.customId },
              "User role updated based on quotation membership"
            );
          }

          // Obtener la cotización más reciente para enviar email de bienvenida
          try {
            const userQuotations = await prisma.quotation.findMany({
              where: { userId: newUser.id },
              orderBy: { createdAt: "desc" },
              take: 1,
              select: { id: true },
            });

            if (userQuotations.length > 0) {
              const latestQuotation = await quotationService.getQuotationById(userQuotations[0].id);
              if (latestQuotation) {
                // Enviar email de bienvenida con cotización (no bloquear registro si falla)
                EmailService.sendWelcomeWithQuotation(
                  {
                    id: newUser.id,
                    name: newUser.name || "Usuario",
                    email: newUser.email,
                    customId: newUser.customId,
                  },
                  latestQuotation
                ).catch((emailError) => {
                  requestLogger.warn(
                    {
                      userId: newUser.id,
                      email: newUser.email,
                      quotationId: latestQuotation.id,
                      error: emailError instanceof Error ? emailError.message : String(emailError),
                    },
                    "Error sending welcome email with quotation (non-blocking)"
                  );
                });
                requestLogger.debug(
                  { userId: newUser.id, quotationId: latestQuotation.id },
                  "Welcome email with quotation queued"
                );
              }
            }
          } catch (quotationError) {
            requestLogger.warn(
              {
                error:
                  quotationError instanceof Error ? quotationError.message : String(quotationError),
                userId: newUser.id,
              },
              "Error fetching quotation for welcome email (non-blocking)"
            );
            // No fallar el registro si no se puede obtener la cotización
          }
        }
      } catch (linkError) {
        requestLogger.error(
          {
            error: linkError instanceof Error ? linkError.message : String(linkError),
            userId: newUser.id,
            email: data.email,
          },
          "Error linking temporary quotations to user"
        );
        // No fallar el registro completo, pero registrar el error
        // El usuario ya está creado, solo no se vincularon las cotizaciones
      }
    }

    // Generar token JWT usando helper (con rol actualizado si corresponde)
    const tokenPayload = createTokenPayload(newUser);
    const token = generateAuthToken(tokenPayload);
    requestLogger.debug({ userId: newUser.id }, "Token generated");

    // Registrar en audit log usando helper
    await createRegisterAuditLog(
      newUser.id,
      newUser.email,
      newUser.role,
      newUser.customId,
      request
    );
    requestLogger.debug({ userId: newUser.id }, "Audit log created");

    // Enviar email de confirmación
    try {
      const confirmationToken = generateConfirmationToken(newUser.id, newUser.email);

      await EmailService.sendAccountConfirmation(
        {
          id: newUser.id,
          name: newUser.name || "Usuario",
          email: newUser.email,
          customId: newUser.customId,
        },
        confirmationToken
      );
      requestLogger.debug({ userId: newUser.id, email: newUser.email }, "Confirmation email sent");
    } catch (emailError) {
      requestLogger.warn(
        {
          userId: newUser.id,
          email: newUser.email,
          error: emailError instanceof Error ? emailError.message : String(emailError),
        },
        "Error sending confirmation email"
      );
      // No fallar el registro si el email falla
    }

    // Crear respuesta con cookie HttpOnly
    const cookieExpires = getCookieExpirationDate();
    const response = NextResponse.json(
      {
        success: true,
        data: {
          user: createUserResponse({
            id: newUser.id,
            email: newUser.email,
            name: newUser.name ?? null,
            role: newUser.role,
            customId: newUser.customId,
            currentMembershipId: newUser.currentMembershipId ?? null,
            companyName: newUser.companyName ?? null,
            profilePhoto: newUser.profilePhoto ?? null,
            hasCompletedPurchase: newUser.hasCompletedPurchase ?? false,
            purchaseDate: newUser.purchaseDate ?? null,
            membershipId: newUser.membershipId ?? null,
            isActive: newUser.isActive,
            createdAt: newUser.createdAt,
          }),
          // No enviar token en el body por seguridad (solo en cookie HttpOnly)
          expires: cookieExpires.toISOString(),
        },
        message: "Usuario registrado exitosamente",
      },
      { status: 201 }
    );

    // Establecer cookie HttpOnly usando helper
    setAuthCookie(response, token);
    response.headers.set("x-request-id", requestId);

    const ipAddress = request.headers.get("x-forwarded-for") || "127.0.0.1";
    requestLogger.info(
      {
        userId: newUser.id,
        email: newUser.email,
        role: newUser.role,
        ip: ipAddress,
      },
      "Registration completed successfully"
    );

    return response;
  } catch (error) {
    requestLogger.error(
      {
        error: error instanceof Error ? error.message : String(error),
      },
      "Registration failed"
    );
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Datos de entrada inválidos", details: error.issues },
        { status: 400 }
      );
    }
    return handleApiError(error);
  }
}
