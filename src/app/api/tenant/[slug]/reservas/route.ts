/**
 * API Routes: Reservas
 *
 * GET /api/tenant/[slug]/reservas - Listar reservas
 * POST /api/tenant/[slug]/reservas - Crear reserva
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logApiStart, logApiSuccess, logApiError } from "@/lib/api-logger";
import { createReservaSchema, filterReservasSchema } from "@/lib/validations/reservas.schemas";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import {
  ReservaRepository,
  NovedadRepository,
  EvidenciaRepository,
} from "@/modules/reservas/repository";
import { ReservaService } from "@/modules/reservas/services/reserva.service";
import { TipoReserva, EstadoReserva } from "@/modules/reservas/types";
import { AuthMiddleware } from "@/lib/middleware-modules/auth";
import { withTenantAccess } from "@/lib/tenant-access";

/**
 * @swagger
 * /api/tenant/{slug}/reservas:
 *   get:
 *     summary: Listar reservas
 *     tags: [Tenant - Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lista de reservas
 */
// GET - Listar reservas con filtros y paginación
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const startTime = Date.now();
  const { slug } = await params;

  const tenantAccess = await withTenantAccess(request, { slug });
  if (!tenantAccess.success) {
    return tenantAccess.response!;
  }

  const context = logApiStart(request, "listar_reservas", {
    params: { slug },
    query: Object.fromEntries(new URL(request.url).searchParams),
  });

  try {
    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    if (!tenant.connectionUrl) {
      return NextResponse.json(
        { error: "Tenant no aprovisionado. Base de datos no configurada." },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);

    // Parsear filtros desde query params
    const parsedFilters = filterReservasSchema.parse({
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

    // Convertir tipos del schema a enums
    const filters = {
      ...parsedFilters,
      tipoReserva: parsedFilters.tipoReserva as TipoReserva | undefined,
      estado: parsedFilters.estado as EstadoReserva | undefined,
    };

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicios
    const reservaRepo = new ReservaRepository(tenantPrisma as never);
    const novedadRepo = new NovedadRepository(tenantPrisma as never);
    const evidenciaRepo = new EvidenciaRepository(tenantPrisma as never);
    const reservaService = new ReservaService(reservaRepo, novedadRepo, evidenciaRepo);

    // Listar reservas
    const result = await reservaService.listarReservas(filters);
    const duration = Date.now() - startTime;

    logApiSuccess(context, "listar_reservas", {
      duration,
      recordCount: result.data?.length || 0,
      metadata: { filters, tenantId: tenant.id },
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    logApiError(context, "listar_reservas", { error });
    return handleApiError(error, context);
  }
}

/**
 * @swagger
 * /api/tenant/{slug}/reservas:
 *   post:
 *     summary: Crear reserva
 *     tags: [Tenant - Reservas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Reserva creada exitosamente
 */
// POST - Crear nueva reserva
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const startTime = Date.now();
  const { slug } = await params;

  const tenantAccess = await withTenantAccess(request, { slug });
  if (!tenantAccess.success) {
    return tenantAccess.response!;
  }

  const body = await request.json();

  const context = logApiStart(request, "crear_reserva", {
    params: { slug },
    body, // Será sanitizado automáticamente
  });

  try {
    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    if (!tenant.connectionUrl) {
      return NextResponse.json(
        { error: "Tenant no aprovisionado. Base de datos no configurada." },
        { status: 503 }
      );
    }

    // Validar datos
    const parsed = createReservaSchema.parse(body);
    // Convertir tipos del schema a enums y null a undefined
    const data = {
      ...parsed,
      tipoReserva: parsed.tipoReserva as TipoReserva,
      emailResponsable: parsed.emailResponsable === null ? undefined : parsed.emailResponsable,
      nitEmpresa: parsed.nitEmpresa === null ? undefined : parsed.nitEmpresa,
      nombreEmpresa: parsed.nombreEmpresa === null ? undefined : parsed.nombreEmpresa,
      horaFin: parsed.horaFin === null ? undefined : parsed.horaFin,
      motivoId: parsed.motivoId === null ? undefined : parsed.motivoId,
      decoracion: parsed.decoracion === null ? undefined : parsed.decoracion,
      terceroDecoracion: parsed.terceroDecoracion === null ? undefined : parsed.terceroDecoracion,
      notasCliente: parsed.notasCliente === null ? undefined : parsed.notasCliente,
      notasInternas: parsed.notasInternas === null ? undefined : parsed.notasInternas,
      menuEventoId: parsed.menuEventoId === null ? undefined : parsed.menuEventoId,
      agenteComercialId: parsed.agenteComercialId === null ? undefined : parsed.agenteComercialId,
    };

    // Obtener usuario de sesión desde JWT
    const authContext = await AuthMiddleware.getInstance().authenticate(request);
    const usuarioId = authContext?.user?.id;

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicios
    const reservaRepo = new ReservaRepository(tenantPrisma as never);
    const novedadRepo = new NovedadRepository(tenantPrisma as never);
    const evidenciaRepo = new EvidenciaRepository(tenantPrisma as never);
    const reservaService = new ReservaService(reservaRepo, novedadRepo, evidenciaRepo);

    // Crear reserva
    const reserva = await reservaService.crearReserva(data, usuarioId);
    const duration = Date.now() - startTime;

    logApiSuccess(context, "crear_reserva", {
      duration,
      resultId: reserva.id,
      metadata: {
        tipoReserva: reserva.tipoReserva,
        estado: reserva.estado,
        tenantId: tenant.id,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: reserva,
        message: "Reserva creada exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logApiError(context, "crear_reserva", { error });
    return handleApiError(error, context);
  }
}
