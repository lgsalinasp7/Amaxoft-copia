/**
 * API Routes: Motivos de Reserva
 *
 * GET /api/tenant/[slug]/motivos - Listar motivos
 * POST /api/tenant/[slug]/motivos - Crear motivo
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { createMotivoReservaSchema } from "@/lib/validations/reservas.schemas";

// GET - Listar motivos de reserva
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);
    const soloActivos = searchParams.get("activos") !== "false";

    logger.info({ slug, soloActivos }, "Listando motivos de reserva");

    // TODO: Obtener prisma client del tenant y listar motivos
    // const tenantPrisma = await getTenantPrisma(slug);
    // const motivoService = new MotivoReservaService(new MotivoReservaRepository(tenantPrisma));
    // const motivos = await motivoService.listarMotivos(soloActivos);

    // Mock response for now - Motivos predeterminados
    const motivosPredeterminados = [
      {
        id: "1",
        nombre: "Cumpleaños",
        descripcion: "Celebración de cumpleaños",
        activo: true,
        orden: 1,
      },
      {
        id: "2",
        nombre: "Aniversario",
        descripcion: "Celebración de aniversario",
        activo: true,
        orden: 2,
      },
      {
        id: "3",
        nombre: "Cena Empresarial",
        descripcion: "Reunión o cena de empresa",
        activo: true,
        orden: 3,
      },
      {
        id: "4",
        nombre: "Evento Privado",
        descripcion: "Evento privado o familiar",
        activo: true,
        orden: 4,
      },
      {
        id: "5",
        nombre: "Reunión de Negocios",
        descripcion: "Reunión de trabajo o negocios",
        activo: true,
        orden: 5,
      },
      {
        id: "6",
        nombre: "Graduación",
        descripcion: "Celebración de graduación",
        activo: true,
        orden: 6,
      },
      { id: "7", nombre: "Otro", descripcion: "Otro motivo", activo: true, orden: 99 },
    ];

    return NextResponse.json({
      success: true,
      data: motivosPredeterminados,
    });
  } catch (error) {
    logger.error({ error }, "Error listando motivos");
    return handleApiError(error);
  }
}

// POST - Crear motivo
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body = await request.json();

    // Validar datos
    const data = createMotivoReservaSchema.parse(body);

    logger.info({ slug, data }, "Creando motivo de reserva");

    // TODO: Obtener prisma client del tenant y crear motivo
    // const tenantPrisma = await getTenantPrisma(slug);
    // const motivoService = new MotivoReservaService(new MotivoReservaRepository(tenantPrisma));
    // const motivo = await motivoService.crearMotivo(data);

    // Mock response for now
    return NextResponse.json(
      {
        success: true,
        data: {
          id: "mock-motivo-id",
          ...data,
          activo: true,
          createdAt: new Date(),
        },
        message: "Motivo creado exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error({ error }, "Error creando motivo");
    return handleApiError(error);
  }
}
