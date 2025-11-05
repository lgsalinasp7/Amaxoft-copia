import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import jwt from 'jsonwebtoken';

/**
 * @swagger
 * /api/auth/confirm:
 *   get:
 *     summary: Confirmar cuenta de usuario
 *     description: Confirma la cuenta de un usuario usando el token de confirmación
 *     tags: [Autenticación]
 *     parameters:
 *       - in: query
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Token de confirmación
 *     responses:
 *       200:
 *         description: Cuenta confirmada exitosamente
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
 *                   example: "Cuenta confirmada exitosamente"
 *       400:
 *         description: Token inválido o expirado
 *       404:
 *         description: Usuario no encontrado
 *       500:
 *         description: Error interno del servidor
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Token de confirmación requerido' },
        { status: 400 }
      );
    }

    // Verificar y decodificar el token
    const jwtSecret = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || 'fallback-secret-key';
    let decoded: any;
    
    try {
      decoded = jwt.verify(token, jwtSecret);
    } catch (jwtError) {
      return NextResponse.json(
        { success: false, error: 'Token inválido o expirado' },
        { status: 400 }
      );
    }

    const { userId, email } = decoded;

    // Buscar el usuario
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    // Verificar que el email coincida
    if (user.email !== email) {
      return NextResponse.json(
        { success: false, error: 'Token no válido para este usuario' },
        { status: 400 }
      );
    }

    // Verificar si ya está confirmado
    if (user.isActive) {
      return NextResponse.json({
        success: true,
        message: 'Cuenta ya confirmada',
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            customId: user.customId,
            isActive: user.isActive
          }
        }
      });
    }

    // Activar la cuenta
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        isActive: true,
        emailVerified: new Date()
      }
    });

    // Crear audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'EMAIL_CONFIRMED',
        entityType: 'User',
        entityId: user.id,
        newValue: { 
          isActive: true,
          emailVerified: true,
          emailVerifiedAt: new Date()
        },
        ipAddress: request.headers.get('x-forwarded-for') || '127.0.0.1',
        userAgent: request.headers.get('user-agent') || 'API',
        timestamp: new Date()
      }
    });

    console.log(`✅ [EMAIL_CONFIRM] Cuenta confirmada para ${user.email}`);

    return NextResponse.json({
      success: true,
      message: 'Cuenta confirmada exitosamente',
      data: {
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          name: updatedUser.name,
          customId: updatedUser.customId,
          isActive: updatedUser.isActive,
          emailVerified: updatedUser.emailVerified
        }
      }
    });

  } catch (error) {
    console.error('Error en GET /api/auth/confirm:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
