/**
 * API Routes: Carga Histórica Manual
 *
 * POST /api/tenant/[slug]/carga-historica/manual - Registrar reserva histórica manualmente
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { createReservaHistoricaSchema } from "@/lib/validations/reservas.schemas";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { ReservaHistoricaRepository } from "@/modules/reservas/repository";
import { ReservaHistoricaService } from "@/modules/reservas/services/reserva.service";
import { EstadoFinalHistorico, TipoReserva, OrigenCargaHistorica } from "@/modules/reservas/types";
import { withTenantAccess } from "@/lib/tenant-access";

// POST - Registrar reserva histórica manualmente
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

    const body = await request.json();

    // Validar datos
    const parsed = createReservaHistoricaSchema.parse(body);
    // Convertir tipos y null a undefined
    const data = {
      ...parsed,
      tipoReserva: parsed.tipoReserva as TipoReserva,
      estadoFinal: parsed.estadoFinal as EstadoFinalHistorico,
      emailResponsable: parsed.emailResponsable === null ? undefined : parsed.emailResponsable,
      nitEmpresa: parsed.nitEmpresa === null ? undefined : parsed.nitEmpresa,
      nombreEmpresa: parsed.nombreEmpresa === null ? undefined : parsed.nombreEmpresa,
      motivoId: parsed.motivoId === null ? undefined : parsed.motivoId,
      motivoTexto: parsed.motivoTexto === null ? undefined : parsed.motivoTexto,
      decoracion: parsed.decoracion === null ? undefined : parsed.decoracion,
      comentarios: parsed.comentarios === null ? undefined : parsed.comentarios,
      origenCarga: OrigenCargaHistorica.MANUAL,
    };

    logger.info({ slug, data }, "Registrando reserva histórica manual");

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicio
    const reservaHistoricaRepo = new ReservaHistoricaRepository(tenantPrisma as never);
    const reservaHistoricaService = new ReservaHistoricaService(reservaHistoricaRepo);

    // TODO: Obtener usuario de sesión
    // const session = await getServerSession();
    // const usuarioId = session?.user?.id;

    // Registrar reserva histórica
    const reservaHistorica = await reservaHistoricaService.registrarHistorica(
      data,
      undefined // TODO: pasar usuarioId
    );

    return NextResponse.json(
      {
        success: true,
        data: reservaHistorica,
        message: "Reserva histórica registrada exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error({ error }, "Error registrando reserva histórica");
    return handleApiError(error);
  }
}
