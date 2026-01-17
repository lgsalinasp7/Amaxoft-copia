/**
 * API Routes: Reservas
 *
 * GET /api/tenant/[slug]/reservas - Listar reservas
 * POST /api/tenant/[slug]/reservas - Crear reserva
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { createReservaSchema, filterReservasSchema } from "@/lib/validations/reservas.schemas";

// GET - Listar reservas con filtros y paginación
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);

    // Parsear filtros desde query params
    const filters = filterReservasSchema.parse({
      tipoReserva: searchParams.get("tipoReserva") || undefined,
      estado: searchParams.get("estado") || undefined,
      motivoId: searchParams.get("motivoId") || undefined,
      fechaInicio: searchParams.get("fechaInicio") || undefined,
      fechaFin: searchParams.get("fechaFin") || undefined,
      agenteComercialId: searchParams.get("agenteComercialId") || undefined,
      search: searchParams.get("search") || undefined,
      page: searchParams.get("page") || 1,
      pageSize: searchParams.get("pageSize") || 20,
    });

    logger.info({ slug, filters }, "Listando reservas del tenant");

    // TODO: Obtener prisma client del tenant y ejecutar query
    // const tenantPrisma = await getTenantPrisma(slug);
    // const reservaService = new ReservaService(...);
    // const result = await reservaService.listarReservas(filters);

    // Mock response for now
    return NextResponse.json({
      success: true,
      data: {
        data: [],
        total: 0,
        page: filters.page,
        pageSize: filters.pageSize,
        totalPages: 0,
      },
    });
  } catch (error) {
    logger.error({ error }, "Error listando reservas");
    return handleApiError(error);
  }
}

// POST - Crear nueva reserva
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body = await request.json();

    // Validar datos
    const data = createReservaSchema.parse(body);

    logger.info({ slug, data }, "Creando nueva reserva");

    // TODO: Obtener usuario de sesión
    // const session = await getServerSession();
    // const usuarioId = session?.user?.id;

    // TODO: Obtener prisma client del tenant y crear reserva
    // const tenantPrisma = await getTenantPrisma(slug);
    // const reservaService = new ReservaService(...);
    // const reserva = await reservaService.crearReserva(data, usuarioId);

    // Mock response for now
    return NextResponse.json(
      {
        success: true,
        data: {
          id: "mock-id",
          numero: "RES-000001",
          ...data,
          estado: "COTIZADO",
          createdAt: new Date(),
        },
        message: "Reserva creada exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error({ error }, "Error creando reserva");
    return handleApiError(error);
  }
}
