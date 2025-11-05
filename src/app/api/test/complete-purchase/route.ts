import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * Endpoint de prueba para simular la finalización de compra
 * Solo para desarrollo - NO usar en producción
 */
export async function POST(request: NextRequest) {
  console.log('🧪 [TEST-COMPLETE-PURCHASE] Simulando finalización de compra');
  
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email requerido' },
        { status: 400 }
      );
    }

    // Buscar usuario por email
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    // Actualizar estado de compra
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        hasCompletedPurchase: true,
        purchaseDate: new Date(),
        membershipId: 'BASICO',
        currentMembershipId: 'BASICO'
      }
    });

    console.log(`✅ [TEST-COMPLETE-PURCHASE] Compra completada para ${email}`);

    return NextResponse.json({
      success: true,
      message: 'Compra simulada exitosamente',
      data: {
        hasCompletedPurchase: true,
        purchaseDate: updatedUser.purchaseDate,
        membershipId: updatedUser.membershipId
      }
    });

  } catch (error) {
    console.error('❌ [TEST-COMPLETE-PURCHASE] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
