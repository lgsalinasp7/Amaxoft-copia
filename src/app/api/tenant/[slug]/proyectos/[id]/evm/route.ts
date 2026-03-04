/**
 * API de Valor Ganado (EVM) del Proyecto
 *
 * GET  - Obtiene los datos de EVM del proyecto
 * POST - Registra nuevos valores de EVM
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { withTenantAccess } from "@/lib/tenant-access";

// Schema para registrar EVM
const createEVMSchema = z.object({
  fecha: z.string(),
  pv: z.number().min(0, "Planned Value debe ser >= 0"),
  ev: z.number().min(0, "Earned Value debe ser >= 0"),
  ac: z.number().min(0, "Actual Cost debe ser >= 0"),
  porcentajeCompletado: z.number().min(0).max(100).optional(),
  notas: z.string().optional(),
});

// GET - Obtener datos EVM
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id: proyectoId } = await params;
    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    // TODO: Conectar a la BD del tenant y obtener datos EVM reales

    // Datos del proyecto
    const proyecto = {
      id: proyectoId,
      nombre: "App Móvil Ventas",
      presupuestoEstimado: 100000, // BAC
      fechaInicio: "2025-01-15",
      fechaFinEstimada: "2025-06-30",
    };

    // Valores actuales
    const bac = proyecto.presupuestoEstimado;
    const pv = 40000; // Valor planificado a la fecha
    const ev = 35000; // Valor ganado a la fecha
    const ac = 38000; // Costo real a la fecha

    // Calcular métricas EVM
    const sv = ev - pv; // Schedule Variance
    const cv = ev - ac; // Cost Variance
    const spi = pv > 0 ? ev / pv : 1; // Schedule Performance Index
    const cpi = ac > 0 ? ev / ac : 1; // Cost Performance Index
    const eac = cpi !== 0 ? bac / cpi : bac; // Estimate At Completion
    const etc = eac - ac; // Estimate To Complete
    const vac = bac - eac; // Variance At Completion
    const tcpi = bac - ac !== 0 ? (bac - ev) / (bac - ac) : 0; // To Complete Performance Index

    // Interpretaciones
    const interpretaciones = {
      cronograma: spi > 1.05 ? "ADELANTADO" : spi >= 0.95 ? "A_TIEMPO" : "ATRASADO",
      costo: cpi > 1.05 ? "BAJO_PRESUPUESTO" : cpi >= 0.95 ? "EN_PRESUPUESTO" : "SOBRE_PRESUPUESTO",
      salud:
        spi >= 1 && cpi >= 1
          ? "EXCELENTE"
          : spi >= 0.9 && cpi >= 0.9
            ? "BUENO"
            : spi >= 0.8 && cpi >= 0.8
              ? "REGULAR"
              : "CRITICO",
    };

    // Recomendaciones
    const recomendaciones: string[] = [];
    if (spi < 0.9) {
      recomendaciones.push(
        "El proyecto está significativamente atrasado. Considere agregar recursos o reducir alcance."
      );
    }
    if (cpi < 0.9) {
      recomendaciones.push(
        "Los costos están por encima del presupuesto. Revise la eficiencia y los gastos."
      );
    }
    if (spi > 1.1 && cpi > 1.1) {
      recomendaciones.push(
        "Excelente desempeño. Documente las mejores prácticas para futuros proyectos."
      );
    }

    // Histórico (datos de ejemplo)
    const historico = [
      { fecha: "2025-01-22", pv: 10000, ev: 8000, ac: 9000, spi: 0.8, cpi: 0.89 },
      { fecha: "2025-01-29", pv: 20000, ev: 18000, ac: 19000, spi: 0.9, cpi: 0.95 },
      { fecha: "2025-02-05", pv: 30000, ev: 28000, ac: 30000, spi: 0.93, cpi: 0.93 },
      { fecha: "2025-02-12", pv: 40000, ev: 35000, ac: 38000, spi: 0.88, cpi: 0.92 },
    ];

    // Tendencia
    const tendencia = {
      spiTendencia: spi > (historico[historico.length - 2]?.spi || 0) ? "MEJORANDO" : "EMPEORANDO",
      cpiTendencia: cpi > (historico[historico.length - 2]?.cpi || 0) ? "MEJORANDO" : "EMPEORANDO",
      proyeccionFechaFin:
        spi !== 0
          ? calcularFechaProyectada(proyecto.fechaInicio, proyecto.fechaFinEstimada, spi)
          : proyecto.fechaFinEstimada,
      proyeccionCostoFinal: eac,
    };

    return NextResponse.json({
      success: true,
      data: {
        proyecto: {
          id: proyecto.id,
          nombre: proyecto.nombre,
          bac,
          fechaInicio: proyecto.fechaInicio,
          fechaFinEstimada: proyecto.fechaFinEstimada,
        },
        actual: {
          fecha: new Date().toISOString().split("T")[0],
          pv,
          ev,
          ac,
          sv,
          cv,
          spi: Math.round(spi * 100) / 100,
          cpi: Math.round(cpi * 100) / 100,
          eac: Math.round(eac),
          etc: Math.round(etc),
          vac: Math.round(vac),
          tcpi: Math.round(tcpi * 100) / 100,
          porcentajeCompletado: Math.round((ev / bac) * 100),
        },
        interpretaciones,
        recomendaciones,
        historico,
        tendencia,
      },
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo datos EVM"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// POST - Registrar valores EVM
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id: proyectoId } = await params;
    const tenantAccess = await withTenantAccess(request, { slug });
    if (!tenantAccess.success) {
      return tenantAccess.response!;
    }

    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    const body = await request.json();
    const validatedData = createEVMSchema.parse(body);

    // Calcular métricas derivadas
    const { pv, ev, ac } = validatedData;
    const sv = ev - pv;
    const cv = ev - ac;
    const spi = pv !== 0 ? ev / pv : 1;
    const cpi = ac !== 0 ? ev / ac : 1;

    // TODO: Conectar a la BD del tenant y guardar registro
    const nuevoRegistro = {
      id: `evm-${Date.now()}`,
      ...validatedData,
      sv,
      cv,
      spi: Math.round(spi * 100) / 100,
      cpi: Math.round(cpi * 100) / 100,
      proyectoId,
      createdAt: new Date().toISOString(),
    };

    logger.info({ evmId: nuevoRegistro.id, proyectoId, slug }, "Registro EVM creado exitosamente");

    return NextResponse.json(
      {
        success: true,
        data: nuevoRegistro,
        message: "Valores de EVM registrados exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Datos inválidos", details: error.issues },
        { status: 400 }
      );
    }

    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error registrando EVM"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// Función auxiliar para calcular fecha proyectada
function calcularFechaProyectada(
  fechaInicio: string,
  fechaFinEstimada: string,
  spi: number
): string {
  const inicio = new Date(fechaInicio);
  const finEstimado = new Date(fechaFinEstimada);
  const duracionOriginal = finEstimado.getTime() - inicio.getTime();
  const duracionProyectada = duracionOriginal / spi;
  const fechaProyectada = new Date(inicio.getTime() + duracionProyectada);
  return fechaProyectada.toISOString().split("T")[0];
}
