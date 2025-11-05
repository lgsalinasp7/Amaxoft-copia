import { NextRequest, NextResponse } from 'next/server';
import { paymentService } from '@/services/paymentService';

// POST /api/webhooks/mercado-pago - Webhook de MercadoPago
export async function POST(request: NextRequest) {
  try {
    const webhookData = await request.json();

    // Verificar que el webhook sea de MercadoPago
    if (!webhookData.type || !webhookData.data) {
      return NextResponse.json(
        { success: false, error: 'Formato de webhook inválido' },
        { status: 400 }
      );
    }

    // Procesar webhook
    await paymentService.processWebhook(webhookData);

    return NextResponse.json({
      success: true,
      message: 'Webhook procesado exitosamente'
    });

  } catch (error) {
    console.error('Error procesando webhook de MercadoPago:', error);
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
