import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { withRateLimit, RateLimitMiddleware } from "@/middleware/rate-limit";
import { prisma } from "@/lib/prisma";
import { userService } from "@/services/userService";
import { EmailService } from "@/services/emailService";
import { logger } from "@/lib/logger";
import { handleApiError } from "@/lib/error-handler";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserType, DocumentType, TaxRegime, CompanyTaxRegime, UserRole } from "@prisma/client";

// Schema de validación para registro
const registerSchema = z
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

    // Parsear y validar datos
    const body = await request.json();

    const validationResult = registerSchema.safeParse(body);
    if (!validationResult.success) {
      requestLogger.warn({ issues: validationResult.error.issues }, "Validation failed");
      return NextResponse.json(
        {
          success: false,
          error: "Datos de entrada inválidos",
          details: validationResult.error.issues,
        },
        { status: 400 }
      );
    }

    const data = validationResult.data;
    requestLogger.debug({ email: data.email, userType: data.userType }, "Data validated");

    // Validar campos específicos según tipo de usuario
    if (data.userType === UserType.NATURAL) {
      if (!data.fullName || !data.documentNumber) {
        return NextResponse.json(
          {
            success: false,
            error: "Para persona natural se requiere nombre completo y número de documento",
          },
          { status: 400 }
        );
      }
    } else if (data.userType === UserType.JURIDICA) {
      if (!data.companyName || !data.nit || !data.legalRepresentativeName) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Para persona jurídica se requiere razón social, NIT y datos del representante legal",
          },
          { status: 400 }
        );
      }
    }

    // Verificar si el email ya existe
    const emailExists = await userService.emailExists(data.email);
    if (emailExists) {
      requestLogger.warn({ email: data.email }, "Email already registered");
      return NextResponse.json(
        { success: false, error: "Este email ya está registrado" },
        { status: 409 }
      );
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(data.password, 12);
    requestLogger.debug({}, "Password hashed");

    // Crear usuario (por defecto todos son USST - Usuario Estándar)
    const newUser = await userService.createUser({
      email: data.email,
      name: data.userType === UserType.NATURAL ? data.fullName : data.companyName,
      password: hashedPassword,
      role: UserRole.USST, // Por defecto Usuario Estándar
      userType: data.userType,
      phone: data.phone,
      address: data.address,
      city: data.city,
      department: data.department,
      // Persona Natural
      fullName: data.fullName,
      documentType: data.documentType,
      documentNumber: data.documentNumber,
      taxRegime: data.taxRegime,
      rutNumber: data.rutNumber,
      // Persona Jurídica
      companyName: data.companyName,
      nit: data.nit,
      companyTaxRegime: data.companyTaxRegime,
      legalRepresentativeName: data.legalRepresentativeName,
      legalRepresentativeDocument: data.legalRepresentativeDocument,
      // Consentimientos legales (Ley 1581/2012)
      acceptedDataPolicy: data.acceptDataPolicy,
      acceptedTerms: data.acceptTerms,
      acceptedMarketing: data.acceptMarketing || false,
      dataConsentDate: new Date(),
      termsConsentDate: new Date(),
    });
    requestLogger.info({ userId: newUser.id, customId: newUser.customId }, "User created");

    // Generar token JWT
    const jwtSecret =
      process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || "fallback-secret-key";
    const tokenPayload = {
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
      customId: newUser.customId,
      iat: Math.floor(Date.now() / 1000),
    };

    const token = jwt.sign(tokenPayload, jwtSecret, {
      algorithm: "HS256",
      expiresIn: "30d",
    });
    requestLogger.debug({ userId: newUser.id }, "Token generated");

    // Registrar en audit log
    const ipAddress = request.headers.get("x-forwarded-for") || "127.0.0.1";
    await prisma.auditLog.create({
      data: {
        userId: newUser.id,
        action: "REGISTER",
        entityType: "User",
        entityId: newUser.id,
        newValue: {
          email: newUser.email,
          role: newUser.role,
          customId: newUser.customId,
        },
        ipAddress,
        userAgent: request.headers.get("user-agent") || "API",
        timestamp: new Date(),
      },
    });
    requestLogger.debug({ userId: newUser.id }, "Audit log created");

    // Enviar email de confirmación
    try {
      const confirmationToken = jwt.sign({ userId: newUser.id, email: newUser.email }, jwtSecret, {
        expiresIn: "24h",
      });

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

    // Configurar cookie HttpOnly con el token JWT
    const cookieExpires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 días
    const isProduction = process.env.NODE_ENV === "production";
    const cookieOptions = [
      `accessToken=${token}`,
      `Path=/`,
      `Max-Age=${30 * 24 * 60 * 60}`, // 30 días en segundos
      `HttpOnly`, // No accesible desde JavaScript
      `SameSite=Strict`, // Protección CSRF
      isProduction ? `Secure` : "", // Solo HTTPS en producción
    ]
      .filter(Boolean)
      .join("; ");

    // Crear respuesta con cookie HttpOnly
    const response = NextResponse.json(
      {
        success: true,
        data: {
          user: {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
            role: newUser.role,
            customId: newUser.customId,
            companyName: newUser.companyName,
            profilePhoto: newUser.profilePhoto,
            hasCompletedPurchase: newUser.hasCompletedPurchase || false,
            purchaseDate: newUser.purchaseDate,
            membershipId: newUser.membershipId,
          },
          // No enviar token en el body por seguridad (solo en cookie HttpOnly)
          expires: cookieExpires.toISOString(),
        },
        message: "Usuario registrado exitosamente",
      },
      { status: 201 }
    );

    // Establecer cookie HttpOnly
    response.headers.set("Set-Cookie", cookieOptions);
    response.headers.set("x-request-id", requestId);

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
