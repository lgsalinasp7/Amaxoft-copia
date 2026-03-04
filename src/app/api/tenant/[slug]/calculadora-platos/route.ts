/**
 * API Routes: Calculadora de Platos
 *
 * POST /api/tenant/[slug]/calculadora-platos - Calcular plato
 * POST /api/tenant/[slug]/calculadora-platos/guardar - Guardar plato calculado
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { calcularPlatoSchema } from "@/lib/validations/reservas.schemas";
import { CalculadoraService } from "@/modules/reservas/services/calculadora.service";
import { withTenantAccess } from "@/lib/tenant-access";

// POST - Calcular plato (sin guardar)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const tenantAccess = await withTenantAccess(request, { slug });
    if (!tenantAccess.success) {
      return tenantAccess.response!;
    }

    const body = await request.json();

    // Validar datos
    const validatedData = calcularPlatoSchema.parse(body);

    // Transformar datos para compatibilidad con el DTO
    // (Zod genera string literals, el DTO espera el enum)
    const data = {
      nombrePlato: validatedData.nombrePlato,
      descripcion: validatedData.descripcion ?? undefined,
      reservaId: validatedData.reservaId ?? undefined,
      tipoMargen: validatedData.tipoMargen,
      valorMargen: validatedData.valorMargen,
      componentes: validatedData.componentes.map((c) => ({
        tipoComponente: c.tipoComponente,
        nombreProducto: c.nombreProducto,
        costoUnitario: c.costoUnitario,
        cantidad: c.cantidad,
        productoId: c.productoId ?? undefined,
      })),
    };

    logger.info({ slug, nombrePlato: data.nombrePlato }, "Calculando plato");

    // El cálculo se puede hacer sin conexión a BD (solo matemáticas)
    // Usamos el servicio sin prisma para cálculo puro
    const calculadoraService = new CalculadoraService(null as never);
    const resultado = calculadoraService.calcularPlato(
      data as Parameters<typeof calculadoraService.calcularPlato>[0]
    );

    return NextResponse.json({
      success: true,
      data: resultado,
    });
  } catch (error) {
    logger.error({ error }, "Error calculando plato");
    return handleApiError(error);
  }
}
