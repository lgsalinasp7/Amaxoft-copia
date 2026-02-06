import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { z } from "zod";
import { logDataChange } from "@/lib/middleware-modules/audit";
import { RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { createApiHandler } from "@/lib/api-handler";
import { userService } from "@/services/userService";
import { membershipService } from "@/services/membershipService";
import { emailQueue } from "@/lib/email-queue";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";
import { ROLE_GROUPS } from "@/lib/constants/roles";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { createError, ErrorCode } from "@/lib/errors";
import { userListQuerySchema } from "@/lib/validations/common-schemas";

// Esquemas de validación
// Usar userListQuerySchema que ya incluye paginación, búsqueda, filtros de fecha, isActive, role, city, department

const createUserSchema = z.object({
  // Campos existentes
  email: z.email(),
  name: z.string().min(1),
  role: z.nativeEnum(UserRole),
  userType: z.enum(["NATURAL", "JURIDICA"]),
  fullName: z.string().optional(),
  documentType: z.enum(["CEDULA_CIUDADANIA", "CEDULA_EXTRANJERIA", "PASAPORTE", "NIT"]).optional(),
  documentNumber: z.string().optional(),
  taxRegime: z.enum(["SIMPLIFICADO", "COMUN"]).optional(),
  rutNumber: z.string().optional(),
  companyName: z.string().optional(),
  nit: z.string().optional(),
  companyTaxRegime: z
    .enum(["RESPONSABLE_IVA", "NO_RESPONSABLE_IVA", "GRAN_CONTRIBUYENTE"])
    .optional(),
  legalRepresentativeName: z.string().optional(),
  legalRepresentativeDocument: z.string().optional(),
  phone: z.string().min(1),
  address: z.string().min(1),
  city: z.string().min(1),
  department: z.string().min(1),
  profilePhoto: z.url().optional(),
  password: z.string().min(6).optional(), // Opcional: si no se envía, se genera automáticamente
  // Campos nuevos (todos opcionales para retrocompatibilidad)
  membershipId: z.string().optional(), // ID de membresía a asignar (solo para clientes)
  grantDashboardAccess: z.boolean().default(false), // Permitir acceso inmediato al dashboard
  sendCredentialsEmail: z.boolean().default(true), // Enviar email con credenciales
});

// Función para generar contraseña aleatoria segura
function generateRandomPassword(length: number = 12): string {
  const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lowercase = "abcdefghijklmnopqrstuvwxyz";
  const numbers = "0123456789";
  const special = "!@#$%&*";
  const allChars = uppercase + lowercase + numbers + special;

  // Asegurar al menos un carácter de cada tipo
  let password =
    uppercase[Math.floor(Math.random() * uppercase.length)] +
    lowercase[Math.floor(Math.random() * lowercase.length)] +
    numbers[Math.floor(Math.random() * numbers.length)] +
    special[Math.floor(Math.random() * special.length)];

  // Completar el resto con caracteres aleatorios
  for (let i = password.length; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }

  // Mezclar los caracteres
  return password
    .split("")
    .sort(() => Math.random() - 0.5)
    .join("");
}

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Listar usuarios
 *     description: Obtiene una lista paginada de usuarios con filtros opcionales
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [USST, USPR, USPL, ASIN, ASEX, ADM1, ADM2, CEO1, CEO2, CEO3, CEOM]
 *         description: Filtrar por rol de usuario
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filtrar por estado activo
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *         description: Filtrar por ciudad
 *       - in: query
 *         name: department
 *         schema:
 *           type: string
 *         description: Filtrar por departamento
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Buscar por nombre o email
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Elementos por página
 *     responses:
 *       200:
 *         description: Lista de usuarios obtenida exitosamente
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
 *                     users:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/User'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         total:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 *       401:
 *         description: No autorizado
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
export const GET = createApiHandler(
  {
    action: "listar_usuarios",
    auth: {
      required: true,
      roles: ROLE_GROUPS.MANAGEMENT,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.GENERAL,
    querySchema: userListQuerySchema,
  },
  async ({ query: filters }) => {
    // Convertir role de string a UserRole si existe
    const userFilters = {
      ...filters,
      role: filters.role ? (filters.role as UserRole) : undefined,
    };
    const users = await userService.getUsers(userFilters);
    return users;
  }
);

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Crear usuario
 *     description: Crea un nuevo usuario en el sistema
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - name
 *               - role
 *               - userType
 *               - phone
 *               - address
 *               - city
 *               - department
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "usuario@empresa.com"
 *               name:
 *                 type: string
 *                 example: "Juan Pérez"
 *               role:
 *                 type: string
 *                 enum: [USST, USPR, USPL, ASIN, ASEX, ADM1, ADM2, CEO1, CEO2, CEO3, CEOM]
 *                 example: "USST"
 *               userType:
 *                 type: string
 *                 enum: [NATURAL, JURIDICA]
 *                 example: "NATURAL"
 *               fullName:
 *                 type: string
 *                 example: "Juan Carlos Pérez García"
 *               documentType:
 *                 type: string
 *                 enum: [CEDULA_CIUDADANIA, CEDULA_EXTRANJERIA, PASAPORTE, NIT]
 *                 example: "CEDULA_CIUDADANIA"
 *               documentNumber:
 *                 type: string
 *                 example: "12345678"
 *               taxRegime:
 *                 type: string
 *                 enum: [SIMPLIFICADO, COMUN]
 *                 example: "SIMPLIFICADO"
 *               rutNumber:
 *                 type: string
 *                 example: "12345678-9"
 *               companyName:
 *                 type: string
 *                 example: "Empresa S.A.S"
 *               nit:
 *                 type: string
 *                 example: "900123456-7"
 *               companyTaxRegime:
 *                 type: string
 *                 enum: [RESPONSABLE_IVA, NO_RESPONSABLE_IVA, GRAN_CONTRIBUYENTE]
 *                 example: "COMUN"
 *               legalRepresentativeName:
 *                 type: string
 *                 example: "María García"
 *               legalRepresentativeDocument:
 *                 type: string
 *                 example: "87654321"
 *               phone:
 *                 type: string
 *                 example: "+57 300 123 4567"
 *               address:
 *                 type: string
 *                 example: "Calle 123 #45-67"
 *               city:
 *                 type: string
 *                 example: "Cartagena"
 *               department:
 *                 type: string
 *                 example: "Bolívar"
 *               profilePhoto:
 *                 type: string
 *                 format: uri
 *                 example: "https://example.com/photo.jpg"
 *     responses:
 *       201:
 *         description: Usuario creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Datos de entrada inválidos o email ya existe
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
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export const POST = createApiHandler(
  {
    action: "create_user",
    auth: {
      required: true,
      roles: ROLE_GROUPS.MANAGEMENT,
    },
    rateLimit: RateLimitMiddleware.CONFIGS.CREATE,
    bodySchema: createUserSchema,
    csrf: true, // POST requiere CSRF
  },
  async ({ user: authUser, authContext, body: validatedData, request, logger }) => {
    if (!authUser) {
      throw createError.unauthorized("Usuario no autenticado", ErrorCode.UNAUTHORIZED);
    }

    // Verificar que el email no exista
    const emailExists = await userService.emailExists(validatedData.email);
    if (emailExists) {
      throw createError.validation("El email ya está registrado", ErrorCode.EMAIL_EXISTS);
    }

    // Generar contraseña automáticamente si no se proporciona
    let plainPassword: string | undefined;
    let hashedPassword: string | undefined;

    if (!validatedData.password) {
      // Generar contraseña aleatoria de 12 caracteres
      plainPassword = generateRandomPassword(12);
      hashedPassword = await bcrypt.hash(plainPassword, 10);
    } else {
      // Hashear la contraseña proporcionada
      hashedPassword = await bcrypt.hash(validatedData.password, 10);
      plainPassword = validatedData.password; // Guardar para mostrar al admin
    }

    // Crear usuario con contraseña hasheada
    const user = await userService.createUser({
      ...validatedData,
      password: hashedPassword,
    });

    // Log de auditoría
    await logDataChange(request, authContext || null, "User", user.id, "CREATE", null, {
      email: user.email,
      role: user.role,
      customId: user.customId,
    });

    // ========== NUEVAS FUNCIONALIDADES ==========

    // 1. Si se especifica una membresía, asignarla al usuario
    if (validatedData.membershipId) {
      try {
        await membershipService.acquireMembership({
          userId: user.id,
          membershipId: validatedData.membershipId,
          authorizedBy: authUser.id,
          changeReason: "Membresía asignada por administrador al crear usuario",
        });
        logger.info(
          { userId: user.id, membershipId: validatedData.membershipId },
          "Membership assigned"
        );
      } catch (membershipError) {
        logger.error(
          { error: membershipError, userId: user.id, membershipId: validatedData.membershipId },
          "Error al asignar membresía"
        );
        // No falla la creación del usuario, solo loguea el error
      }
    }

    // 2. Si se otorga acceso al dashboard, actualizar hasCompletedPurchase
    if (validatedData.grantDashboardAccess) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          hasCompletedPurchase: true,
          purchaseDate: new Date(),
        },
      });
      logger.info({ userId: user.id }, "Dashboard access granted");
    }

    // 3. Enviar email de credenciales si está habilitado y hay contraseña
    if (validatedData.sendCredentialsEmail && plainPassword) {
      try {
        emailQueue.add("credentials", {
          user: {
            id: user.id,
            name: user.name || validatedData.name,
            email: user.email,
            customId: user.customId,
          },
          tempPassword: plainPassword,
          role: user.role,
          hasDashboardAccess: validatedData.grantDashboardAccess,
          createdByAdmin: authUser.email || "Administrador",
        });
        logger.info({ userId: user.id, email: user.email }, "Credentials email queued");
      } catch (emailError) {
        logger.error(
          { error: emailError, userId: user.id },
          "Error al encolar email de credenciales"
        );
        // No falla la creación del usuario, solo loguea el error
      }
    }

    // ========== FIN NUEVAS FUNCIONALIDADES ==========

    // Preparar respuesta sin contraseña (seguridad)
    // La contraseña solo se envía por email si sendCredentialsEmail está habilitado
    const responseData = {
      ...user,
      passwordSentToEmail: validatedData.sendCredentialsEmail && !!plainPassword,
    };

    // Eliminar password del objeto user si existe
    delete (responseData as any).password;

    // Retornar objeto con metadata para status 201 y mensaje personalizado
    return {
      ...responseData,
      _meta: {
        status: 201,
        message:
          validatedData.sendCredentialsEmail && plainPassword
            ? "Usuario creado exitosamente. Contraseña enviada por email."
            : "Usuario creado exitosamente",
      },
    };
  }
);
