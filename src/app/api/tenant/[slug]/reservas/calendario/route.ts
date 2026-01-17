/**
 * API Routes: Calendario de Reservas
 *
 * GET /api/tenant/[slug]/reservas/calendario - Obtener reservas para calendario
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { z } from "zod";

const calendarioQuerySchema = z.object({
  fechaInicio: z.coerce.date(),
  fechaFin: z.coerce.date(),
});

// GET - Obtener reservas para el calendario (por rango de fechas)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);

    // Parsear fechas del rango
    const query = calendarioQuerySchema.parse({
      fechaInicio: searchParams.get("fechaInicio"),
      fechaFin: searchParams.get("fechaFin"),
    });

    logger.info({ slug, ...query }, "Obteniendo reservas para calendario");

    // TODO: Obtener prisma client del tenant y buscar reservas
    // const tenantPrisma = await getTenantPrisma(slug);
    // const reservaService = new ReservaService(...);
    // const reservas = await reservaService.obtenerReservasPorRango(query.fechaInicio, query.fechaFin);

    // Mock response for now - Reservas de ejemplo
    const today = new Date();
    const mockReservas = [
      {
        id: "1",
        numero: "RES-000001",
        tipoReserva: "MESA",
        nombreResponsable: "Juan Pérez",
        fecha: today.toISOString().split("T")[0],
        horaInicio: "19:30",
        numeroPersonas: 4,
        estado: "CONFIRMADO",
        motivo: { id: "1", nombre: "Cumpleaños" },
      },
      {
        id: "2",
        numero: "RES-000002",
        tipoReserva: "EVENTO",
        nombreResponsable: "Empresa ABC",
        fecha: today.toISOString().split("T")[0],
        horaInicio: "20:00",
        numeroPersonas: 25,
        estado: "ANTICIPO_PAGADO",
        motivo: { id: "3", nombre: "Cena Empresarial" },
      },
      {
        id: "3",
        numero: "RES-000003",
        tipoReserva: "MESA",
        nombreResponsable: "María Rodriguez",
        fecha: today.toISOString().split("T")[0],
        horaInicio: "13:00",
        numeroPersonas: 2,
        estado: "COTIZADO",
        motivo: null,
      },
    ];

    return NextResponse.json({
      success: true,
      data: mockReservas,
    });
  } catch (error) {
    logger.error({ error }, "Error obteniendo calendario");
    return handleApiError(error);
  }
}
