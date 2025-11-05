import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withRateLimit, RateLimitMiddleware } from '@/middleware/rate-limit';
import { prisma } from '@/lib/prisma';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Iniciar sesión
 *     description: Autentica un usuario y retorna un token JWT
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
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "usuario@empresa.com"
 *               password:
 *                 type: string
 *                 example: "password123"
 *     responses:
 *       200:
 *         description: Login exitoso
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
 *                           example: "user123"
 *                         email:
 *                           type: string
 *                           example: "usuario@empresa.com"
 *                         name:
 *                           type: string
 *                           example: "Juan Pérez"
 *                         role:
 *                           type: string
 *                           enum: [USST, USPR, USPL, ASIN, ASEX, ADM1, ADM2, CEO1, CEO2, CEO3, CEOM]
 *                           example: "USST"
 *                         customId:
 *                           type: string
 *                           example: "USR001"
 *                     accessToken:
 *                       type: string
 *                       example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                     expires:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-02-14T19:20:40.368Z"
 *       400:
 *         description: Datos de entrada inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Credenciales inválidas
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
export async function POST(request: NextRequest) {
  console.log('🔐 [LOGIN] Inicio del proceso de login');
  try {
    // Rate limiting
    console.log('🔐 [LOGIN] Verificando rate limit...');
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.AUTH);
    if (!rateLimitResult.success) {
      console.log('❌ [LOGIN] Rate limit excedido');
      return rateLimitResult.response!;
    }
    console.log('✅ [LOGIN] Rate limit OK');

    console.log('🔐 [LOGIN] Parseando body...');
    const body = await request.json();
    const { email, password } = loginSchema.parse(body);
    console.log('✅ [LOGIN] Body parseado:', email);

    // Buscar usuario en la base de datos
    console.log('🔐 [LOGIN] Buscando usuario en BD...');
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        profile: true,
        advisor: true
      }
    });
    console.log('✅ [LOGIN] Usuario encontrado:', user ? user.email : 'NO ENCONTRADO');

    if (!user || !user.isActive) {
      console.log('❌ [LOGIN] Usuario no encontrado o inactivo');
      return NextResponse.json(
        { success: false, error: 'Credenciales inválidas' },
        { status: 401 }
      );
    }

    // Verificar contraseña hasheada
    console.log('🔐 [LOGIN] Verificando contraseña...');
    if (!user.password) {
      // Para usuarios sin password (migración), usar password temporal
      const isValidPassword = password === 'password123';
      if (!isValidPassword) {
        return NextResponse.json(
          { success: false, error: 'Credenciales inválidas' },
          { status: 401 }
        );
      }
    } else {
      // Verificar con bcrypt
      const isValidPassword = await bcrypt.compare(password, user.password);
      console.log('✅ [LOGIN] Contraseña válida:', isValidPassword);

      if (!isValidPassword) {
        return NextResponse.json(
          { success: false, error: 'Credenciales inválidas' },
          { status: 401 }
        );
      }
    }

    // Generar token JWT real
    console.log('🔐 [LOGIN] Generando token JWT...');
    const jwtSecret = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || 'fallback-secret-key';
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      customId: user.customId,
      currentMembershipId: user.currentMembershipId,
      companyName: user.companyName,
      hasCompletedPurchase: user.hasCompletedPurchase || false,
      purchaseDate: user.purchaseDate,
      membershipId: user.membershipId,
      iat: Math.floor(Date.now() / 1000)
    };
    
    const token = jwt.sign(tokenPayload, jwtSecret, {
      algorithm: 'HS256',
      expiresIn: '30d'
    });
    console.log('✅ [LOGIN] Token generado');

    // Registrar login en auditoría
    console.log('🔐 [LOGIN] Creando audit log...');
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'LOGIN',
        entityType: 'User',
        entityId: user.id,
        newValue: { email: user.email, role: user.role },
        ipAddress: request.headers.get('x-forwarded-for') || '127.0.0.1',
        userAgent: request.headers.get('user-agent') || 'API',
        timestamp: new Date()
      }
    });
    console.log('✅ [LOGIN] Audit log creado');

    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          customId: user.customId,
          currentMembershipId: user.currentMembershipId,
          companyName: user.companyName,
          profilePhoto: user.profilePhoto,
          hasCompletedPurchase: user.hasCompletedPurchase || false,
          purchaseDate: user.purchaseDate,
          membershipId: user.membershipId
        },
        accessToken: token,
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      }
    });

  } catch (error) {
    console.error('Error en POST /api/auth/login:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Datos de entrada inválidos', details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
