/**
 * API Routes: Reserva Individual
 *
 * GET /api/tenant/[slug]/reservas/[id] - Obtener reserva
 * PATCH /api/tenant/[slug]/reservas/[id] - Actualizar reserva
 * DELETE /api/tenant/[slug]/reservas/[id] - Eliminar reserva
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logApiStart, logApiSuccess, logApiError } from "@/lib/api-logger";
import { updateReservaSchema } from "@/lib/validations/reservas.schemas";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import {
  ReservaRepository,
  NovedadRepository,
  EvidenciaRepository,
} from "@/modules/reservas/repository";
import { ReservaService } from "@/modules/reservas/services/reserva.service";
import { TipoReserva } from "@/modules/reservas/types";
import { AuthMiddleware } from "@/lib/middleware-modules/auth";
import { withTenantAccess } from "@/lib/tenant-access";

/**
 * Helper para crear instancias de servicios de reserva
 */
async function createReservaServices(slug: string, connectionUrl: string) {
  const tenantPrisma = await getOrCreateConnection(slug, connectionUrl);
  const reservaRepo = new ReservaRepository(tenantPrisma as never);
  const novedadRepo = new NovedadRepository(tenantPrisma as never);
  const evidenciaRepo = new EvidenciaRepository(tenantPrisma as never);
  const reservaService = new ReservaService(reservaRepo, novedadRepo, evidenciaRepo);
  return reservaService;
}

/**
 * Helper para extraer userId del token JWT (opcional, no bloquea)
 */
async function extractUserId(request: NextRequest): Promise<string | undefined> {
  try {
    const authContext = await AuthMiddleware.getInstance().authenticate(request);
    return authContext?.user?.id;
  } catch {
    return undefined;
  }
}

// GET - Obtener reserva por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  const startTime = Date.now();
  const { slug, id } = await params;

  const tenantAccess = await withTenantAccess(request, { slug });
  if (!tenantAccess.success) {
    return tenantAccess.response!;
  }

  const context = logApiStart(request, "obtener_reserva", {
    params: { slug, id },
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

    const reservaService = await createReservaServices(slug, tenant.connectionUrl);
    const reserva = await reservaService.obtenerReserva(id);

    if (!reserva) {
      return NextResponse.json({ error: "Reserva no encontrada" }, { status: 404 });
    }

    const duration = Date.now() - startTime;
    logApiSuccess(context, "obtener_reserva", {
      duration,
      resultId: id,
    });

    return NextResponse.json({
      success: true,
      data: reserva,
    });
  } catch (error) {
    logApiError(context, "obtener_reserva", { error });
    return handleApiError(error, context);
  }
}

// PATCH - Actualizar reserva
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  const startTime = Date.now();
  const { slug, id } = await params;
  const tenantAccess = await withTenantAccess(request, { slug });
  if (!tenantAccess.success) {
    return tenantAccess.response!;
  }

  const body = await request.json();

  const context = logApiStart(request, "actualizar_reserva", {
    params: { slug, id },
    body,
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
    const parsed = updateReservaSchema.parse(body);
    // Convertir tipos y null a undefined
    const data: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (value !== null && value !== undefined) {
        data[key] = key === "tipoReserva" ? (value as TipoReserva) : value;
      }
    }

    const reservaService = await createReservaServices(slug, tenant.connectionUrl);
    const reserva = await reservaService.actualizarReserva(id, data);

    const duration = Date.now() - startTime;
    logApiSuccess(context, "actualizar_reserva", {
      duration,
      resultId: id,
    });

    return NextResponse.json({
      success: true,
      data: reserva,
      message: "Reserva actualizada exitosamente",
    });
  } catch (error) {
    logApiError(context, "actualizar_reserva", { error });
    return handleApiError(error, context);
  }
}

// DELETE - Eliminar reserva
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  const startTime = Date.now();
  const { slug, id } = await params;
  const tenantAccess = await withTenantAccess(request, { slug });
  if (!tenantAccess.success) {
    return tenantAccess.response!;
  }

  const context = logApiStart(request, "eliminar_reserva", {
    params: { slug, id },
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

    const reservaService = await createReservaServices(slug, tenant.connectionUrl);
    await reservaService.eliminarReserva(id);

    const duration = Date.now() - startTime;
    logApiSuccess(context, "eliminar_reserva", {
      duration,
      resultId: id,
    });

    return NextResponse.json({
      success: true,
      message: "Reserva eliminada exitosamente",
    });
  } catch (error) {
    logApiError(context, "eliminar_reserva", { error });
    return handleApiError(error, context);
  }
}
