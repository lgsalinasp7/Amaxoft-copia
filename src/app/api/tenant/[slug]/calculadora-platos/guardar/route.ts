/**
 * API Routes: Guardar Plato Calculado
 *
 * POST /api/tenant/[slug]/calculadora-platos/guardar - Guardar plato y opcionalmente al menú
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { calcularPlatoSchema, guardarPlatoMenuSchema } from "@/lib/validations/reservas.schemas";
import { z } from "zod";
import { withTenantAccess } from "@/lib/tenant-access";

const guardarPlatoSchema = calcularPlatoSchema.extend({
  guardarEnMenu: z.boolean().default(false),
  nombreMenu: z.string().min(2).optional(),
  descripcionMenu: z.string().optional(),
});

// POST - Guardar plato calculado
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
    const data = guardarPlatoSchema.parse(body);

    logger.info(
      { slug, nombrePlato: data.nombrePlato, guardarEnMenu: data.guardarEnMenu },
      "Guardando plato calculado"
    );

    // TODO: Obtener prisma client del tenant y guardar
    // const tenantPrisma = await getTenantPrisma(slug);
    // const calculadoraService = new CalculadoraService(tenantPrisma);
    // const plato = await calculadoraService.calcularYGuardarPlato(data);
    //
    // if (data.guardarEnMenu && data.nombreMenu) {
    //   await calculadoraService.guardarPlatoEnMenu(plato.id, data.nombreMenu, data.descripcionMenu);
    // }

    // Mock response for now
    return NextResponse.json(
      {
        success: true,
        data: {
          id: "mock-plato-id",
          nombrePlato: data.nombrePlato,
          costoTotal: 67000, // Mock
          precioVentaSugerido: 87100, // Mock
          guardadoEnMenu: data.guardarEnMenu,
          createdAt: new Date(),
        },
        message: data.guardarEnMenu
          ? "Plato guardado y añadido al menú de eventos"
          : "Plato guardado exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error({ error }, "Error guardando plato");
    return handleApiError(error);
  }
}
