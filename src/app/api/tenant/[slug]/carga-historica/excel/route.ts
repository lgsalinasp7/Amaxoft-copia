/**
 * API Routes: Carga Histórica desde Excel
 *
 * POST /api/tenant/[slug]/carga-historica/excel - Importar reservas históricas desde Excel
 */

import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/error-handler";
import { logger } from "@/infrastructure/logging";
import { importacionExcelSchema, excelRowSchema } from "@/lib/validations/reservas.schemas";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { ReservaHistoricaRepository } from "@/modules/reservas/repository";
import { ReservaHistoricaService } from "@/modules/reservas/services/reserva.service";
import { EstadoFinalHistorico, TipoReserva, OrigenCargaHistorica } from "@/modules/reservas/types";
import { randomUUID } from "crypto";
import { withTenantAccess } from "@/lib/tenant-access";

// POST - Importar reservas históricas desde Excel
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

    // Validar datos del Excel procesado
    const parsed = importacionExcelSchema.parse(body);

    logger.info(
      { slug, nombreArchivo: parsed.nombreArchivo, totalRegistros: parsed.registros.length },
      "Importando reservas históricas desde Excel"
    );

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Crear servicio
    const reservaHistoricaRepo = new ReservaHistoricaRepository(tenantPrisma as never);
    const reservaHistoricaService = new ReservaHistoricaService(reservaHistoricaRepo);

    // Crear registro de importación
    const importacionId = randomUUID();
    await (tenantPrisma as any).importacionHistorica.create({
      data: {
        id: importacionId,
        nombreArchivo: parsed.nombreArchivo,
        totalRegistros: parsed.registros.length,
        registrosExitosos: 0,
        registrosFallidos: 0,
        estado: "PROCESANDO",
        cargadoPorId: undefined, // TODO: pasar usuarioId cuando tengamos sesión
      },
    });

    // Procesar cada registro y buscar motivos por nombre
    const reservasHistoricas: Array<{
      tipoReserva: TipoReserva;
      nombreResponsable: string;
      telefonoResponsable: string;
      emailResponsable?: string;
      nitEmpresa?: string;
      nombreEmpresa?: string;
      fecha: Date;
      hora: string;
      numeroPersonas: number;
      motivoId?: string;
      motivoTexto?: string;
      estadoFinal: EstadoFinalHistorico;
      musicaEnVivo: boolean;
      dj: boolean;
      decoracion?: string;
      comentarios?: string;
      origenCarga: OrigenCargaHistorica;
      importacionId: string;
    }> = [];

    let registrosExitosos = 0;
    let registrosFallidos = 0;
    const errores: Array<{ fila: number; campo: string; mensaje: string; valor?: string }> = [];

    // Obtener todos los motivos para buscar por nombre
    const motivos = await (tenantPrisma as any).motivoReserva.findMany({
      where: { activo: true },
    });

    for (let i = 0; i < parsed.registros.length; i++) {
      const row = parsed.registros[i];
      try {
        // Validar fila
        const rowValidado = excelRowSchema.parse(row);

        // Buscar motivo por nombre
        let motivoId: string | undefined;
        const motivoEncontrado = motivos.find(
          (m: { nombre: string }) =>
            m.nombre.toLowerCase().trim() === rowValidado.motivo.toLowerCase().trim()
        );
        if (motivoEncontrado) {
          motivoId = motivoEncontrado.id;
        }

        // Convertir fecha
        let fecha: Date;
        if (typeof rowValidado.fecha === "string") {
          fecha = new Date(rowValidado.fecha);
        } else {
          fecha = rowValidado.fecha;
        }

        reservasHistoricas.push({
          tipoReserva: rowValidado.tipoReserva as TipoReserva,
          nombreResponsable: rowValidado.nombreResponsable,
          telefonoResponsable: rowValidado.celular,
          emailResponsable: rowValidado.email || undefined,
          nitEmpresa: rowValidado.empresaNit || undefined,
          nombreEmpresa: rowValidado.empresaNombre || undefined,
          fecha,
          hora: rowValidado.hora,
          numeroPersonas: rowValidado.numeroPersonas,
          motivoId,
          motivoTexto: motivoId ? undefined : rowValidado.motivo,
          estadoFinal: rowValidado.estadoFinal as EstadoFinalHistorico,
          musicaEnVivo: rowValidado.musicaEnVivo || false,
          dj: rowValidado.dj || false,
          decoracion: rowValidado.decoracion || undefined,
          comentarios: rowValidado.comentarios || undefined,
          origenCarga: OrigenCargaHistorica.EXCEL,
          importacionId,
        });

        registrosExitosos++;
      } catch (error) {
        registrosFallidos++;
        errores.push({
          fila: i + 2, // +2 porque la fila 1 es el header y el índice empieza en 0
          campo: "general",
          mensaje: error instanceof Error ? error.message : "Error desconocido",
          valor: JSON.stringify(row),
        });
      }
    }

    // Crear reservas históricas en batch
    let registrosCreados = 0;
    if (reservasHistoricas.length > 0) {
      registrosCreados = await reservaHistoricaRepo.createMany(
        reservasHistoricas,
        importacionId,
        undefined // TODO: pasar usuarioId
      );
    }

    // Actualizar registro de importación
    await (tenantPrisma as any).importacionHistorica.update({
      where: { id: importacionId },
      data: {
        registrosExitosos,
        registrosFallidos,
        registrosCreados,
        estado: registrosFallidos === 0 ? "COMPLETADO" : "COMPLETADO_CON_ERRORES",
        erroresJson: errores.length > 0 ? JSON.stringify(errores) : null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          importacionId,
          totalRegistros: parsed.registros.length,
          registrosExitosos,
          registrosFallidos,
          registrosCreados,
          errores: errores.slice(0, 50), // Limitar a 50 errores
        },
        message: `Importación completada: ${registrosExitosos} exitosos, ${registrosFallidos} fallidos`,
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error({ error }, "Error importando reservas históricas desde Excel");
    return handleApiError(error);
  }
}
