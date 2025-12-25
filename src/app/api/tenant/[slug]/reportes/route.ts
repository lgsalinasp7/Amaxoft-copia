/**
 * API de Reportes del Tenant
 *
 * GET - Obtiene reportes según el tipo especificado
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

// Verificar que el tenant existe y está activo
async function getTenant(slug: string) {
  const tenant = await prisma.tenant.findUnique({
    where: { slug },
    select: {
      id: true,
      status: true,
      connectionUrl: true,
    },
  });

  if (!tenant || tenant.status !== "ACTIVE") {
    return null;
  }

  return tenant;
}

// GET - Obtener reportes
export async function GET(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { slug } = await params;
    const tenant = await getTenant(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    // Obtener parámetros
    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get("tipo") || "general";
    const periodo = searchParams.get("periodo") || "mes";

    // TODO: Cuando se conecte a la BD del tenant, usar ReportesService real
    // Por ahora, retornamos datos mock basados en el tipo de reporte

    let reporte;

    switch (tipo) {
      case "progreso":
        reporte = {
          tipo: "progreso",
          periodo,
          datos: {
            totalOrdenes: 24,
            ordenesPorEstado: [
              { estado: "PENDIENTE", cantidad: 5, porcentaje: 21, color: "#6B7280" },
              { estado: "EN_PROGRESO", cantidad: 12, porcentaje: 50, color: "#3B82F6" },
              { estado: "PAUSADA", cantidad: 2, porcentaje: 8, color: "#F59E0B" },
              { estado: "COMPLETADA", cantidad: 4, porcentaje: 17, color: "#10B981" },
              { estado: "CANCELADA", cantidad: 1, porcentaje: 4, color: "#EF4444" },
            ],
            progresoPromedio: 58,
            ordenesAtrasadas: 3,
            ordenesCriticas: 4,
            ordenesCompletadasMes: 4,
            metricas: {
              tiempoPromedioComplecion: 18,
              tasaCumplimiento: 82,
              costoPromedio: 32500000,
            },
          },
        };
        break;

      case "carga":
        reporte = {
          tipo: "carga",
          periodo,
          datos: {
            recursosHumanos: [
              {
                id: "u1",
                nombre: "Juan Pérez",
                cargo: "Desarrollador Senior",
                horasAsignadas: 35,
                horasTrabajadas: 32,
                horasDisponibles: 5,
                porcentajeOcupacion: 88,
                ordenesAsignadas: 4,
                actividadesEnProgreso: 3,
                actividadesCompletadas: 8,
                eficiencia: 109,
              },
              {
                id: "u2",
                nombre: "María García",
                cargo: "Analista de Sistemas",
                horasAsignadas: 42,
                horasTrabajadas: 40,
                horasDisponibles: 0,
                porcentajeOcupacion: 105,
                ordenesAsignadas: 5,
                actividadesEnProgreso: 4,
                actividadesCompletadas: 12,
                eficiencia: 105,
              },
              {
                id: "u3",
                nombre: "Carlos López",
                cargo: "Desarrollador Junior",
                horasAsignadas: 28,
                horasTrabajadas: 30,
                horasDisponibles: 12,
                porcentajeOcupacion: 70,
                ordenesAsignadas: 3,
                actividadesEnProgreso: 2,
                actividadesCompletadas: 5,
                eficiencia: 93,
              },
            ],
            promedioCargaEquipo: 86,
            recursoMasOcupado: "María García",
            recursoMenosOcupado: "Carlos López",
            alertaSobrecarga: [{ recursoId: "u2", nombre: "María García", porcentaje: 105 }],
          },
        };
        break;

      case "costos":
        reporte = {
          tipo: "costos",
          periodo,
          datos: {
            totalPresupuestado: 250000000,
            totalGastado: 232500000,
            diferenciaTotalTotal: -17500000,
            porcentajeEjecucion: 93,
            ordenesSobrePresupuesto: 3,
            ordenesBajoPresupuesto: 8,
            distribucionPorCategoria: [
              { categoria: "Mano de Obra", monto: 139500000, porcentaje: 60 },
              { categoria: "Materiales", monto: 58125000, porcentaje: 25 },
              { categoria: "Licencias", monto: 23250000, porcentaje: 10 },
              { categoria: "Otros", monto: 11625000, porcentaje: 5 },
            ],
          },
        };
        break;

      case "atrasadas":
        reporte = {
          tipo: "atrasadas",
          periodo,
          datos: {
            ordenes: [
              {
                id: "1",
                numero: "OT-2025-000005",
                nombre: "Actualización módulo de pagos",
                diasAtraso: 8,
                porcentajeAvance: 72,
                responsable: "Juan Pérez",
                prioridad: "ALTA",
                actividadesPendientes: 3,
              },
              {
                id: "2",
                numero: "OT-2025-000008",
                nombre: "Integración API externa",
                diasAtraso: 5,
                porcentajeAvance: 85,
                responsable: "María García",
                prioridad: "MEDIA",
                actividadesPendientes: 2,
              },
              {
                id: "3",
                numero: "OT-2025-000012",
                nombre: "Documentación técnica",
                diasAtraso: 3,
                porcentajeAvance: 60,
                responsable: "Carlos López",
                prioridad: "BAJA",
                actividadesPendientes: 4,
              },
            ],
            totalAtrasadas: 3,
            promedioDiasAtraso: 5,
            impactoEstimado: 8000000,
            ordenMasAtrasada: "OT-2025-000005",
          },
        };
        break;

      default:
        // Reporte general (resumen de todos)
        reporte = {
          tipo: "general",
          periodo,
          datos: {
            ordenes: {
              total: 24,
              enProgreso: 12,
              completadas: 4,
              atrasadas: 3,
              progresoPromedio: 58,
            },
            costos: {
              presupuestado: 250000000,
              ejecutado: 232500000,
              diferencia: -17500000,
            },
            equipo: {
              total: 4,
              cargaPromedio: 86,
              sobrecargados: 1,
            },
            alertas: {
              total: 3,
              criticas: 0,
              altas: 1,
              medias: 2,
            },
          },
        };
    }

    return NextResponse.json({
      success: true,
      ...reporte,
      generadoEn: new Date().toISOString(),
    });
  } catch (error) {
    logger.error({ error: error instanceof Error ? error.message : String(error) }, "Error generando reporte");
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
