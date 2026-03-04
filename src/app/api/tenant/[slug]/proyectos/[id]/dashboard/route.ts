/**
 * API de Dashboard del Proyecto
 *
 * GET - Obtiene todos los datos del dashboard del proyecto
 *       Adapta la respuesta según el modo de gestión (Sencillo/Scrum)
 *
 * Usa la base de datos de Neon del tenant (tenant-schema.prisma)
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { getOrCreateConnection } from "@/infrastructure/database/tenant-connection";
import { withTenantAccess } from "@/lib/tenant-access";

// GET - Obtener datos del dashboard
export async function GET(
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

    if (!tenant.connectionUrl) {
      return NextResponse.json(
        { error: "Tenant no aprovisionado. Base de datos no configurada." },
        { status: 503 }
      );
    }

    // Conectar a la BD del tenant
    const tenantPrisma = await getOrCreateConnection(slug, tenant.connectionUrl);

    // Buscar el proyecto en la BD
    const proyectoDb = await (tenantPrisma as any).proyecto.findUnique({
      where: { id: proyectoId },
    });

    if (!proyectoDb) {
      return NextResponse.json({ error: "Proyecto no encontrado" }, { status: 404 });
    }

    // Formatear proyecto
    const proyecto = {
      id: proyectoDb.id,
      codigo: proyectoDb.codigo,
      nombre: proyectoDb.nombre,
      descripcion: proyectoDb.descripcion,
      metodoGestion: proyectoDb.metodoGestion,
      estado: proyectoDb.estado,
      prioridad: proyectoDb.prioridad,
      fechaInicio: proyectoDb.fechaInicio?.toISOString().split("T")[0],
      fechaFinEstimada: proyectoDb.fechaFinEstimada?.toISOString().split("T")[0],
      porcentajeAvance: proyectoDb.porcentajeAvance || 0,
      presupuestoEstimado: proyectoDb.presupuestoEstimado || 0,
      costoReal: proyectoDb.costoReal || 0,
      clienteNombre: proyectoDb.clienteNombre,
    };

    const metodoGestion = proyecto.metodoGestion;

    // Calcular días restantes
    let diasRestantes = 0;
    if (proyecto.fechaFinEstimada) {
      const fechaFin = new Date(proyecto.fechaFinEstimada);
      const hoy = new Date();
      diasRestantes = Math.max(
        0,
        Math.ceil((fechaFin.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24))
      );
    }

    // Estadísticas generales (iniciales para proyecto nuevo)
    const estadisticas = {
      tareasCompletadas: 0,
      tareasTotal: 0,
      horasRegistradas: 0,
      horasEstimadas: proyecto.presupuestoEstimado
        ? Math.round(proyecto.presupuestoEstimado / 50)
        : 0, // Estimación basada en presupuesto
      presupuestoUsado: proyecto.costoReal || 0,
      diasRestantes,
      porcentajeCompletado: proyecto.porcentajeAvance || 0,
    };

    // Datos específicos según modo - consultas reales a la BD del tenant
    let datosEspecificos: any = {};
    const isScrum = tenant.appType === "adm-proyectos" || metodoGestion === "SCRUM";

    if (isScrum) {
      try {
        // Sprint actual (EN_PROGRESO)
        const sprintActual = await (tenantPrisma as any).sprint.findFirst({
          where: { proyectoId, estado: "EN_PROGRESO" },
          include: {
            _count: { select: { sprintBacklogItems: true } },
          },
        });

        // Sprints completados (para velocidad)
        const sprintsCompletados = await (tenantPrisma as any).sprint.findMany({
          where: { proyectoId, estado: "COMPLETADO" },
          orderBy: { numero: "desc" },
          take: 5,
          select: { numero: true, nombre: true, velocidadReal: true },
        });

        // Backlog métricas
        const backlogItems = await (tenantPrisma as any).productBacklogItem.findMany({
          where: { proyectoId },
          select: { estado: true, storyPoints: true },
        });

        // Equipo
        const equipos = await (tenantPrisma as any).equipoProyecto.findMany({
          where: { proyectoId },
          include: { _count: { select: { miembros: true } } },
        });

        const totalMiembros = equipos.reduce(
          (sum: number, e: any) => sum + (e._count?.miembros || 0),
          0
        );

        // Formatear sprint actual
        let formattedSprintActual = null;
        if (sprintActual) {
          const diasRestantesSprint = sprintActual.fechaFin
            ? Math.max(
                0,
                Math.ceil(
                  (new Date(sprintActual.fechaFin).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                )
              )
            : 0;

          formattedSprintActual = {
            id: sprintActual.id,
            numero: sprintActual.numero,
            nombre: sprintActual.nombre,
            objetivo: sprintActual.objetivo,
            estado: sprintActual.estado,
            fechaInicio: sprintActual.fechaInicio?.toISOString().split("T")[0],
            fechaFin: sprintActual.fechaFin?.toISOString().split("T")[0],
            diasRestantes: diasRestantesSprint,
            metricas: {
              itemsTotales: sprintActual._count?.sprintBacklogItems || 0,
            },
          };
        }

        // Calcular velocidad promedio
        const velocidadPromedio =
          sprintsCompletados.length > 0
            ? sprintsCompletados.reduce((sum: number, s: any) => sum + (s.velocidadReal || 0), 0) /
              sprintsCompletados.length
            : null;

        datosEspecificos = {
          sprintActual: formattedSprintActual,
          velocidad: {
            promedio: velocidadPromedio,
            ultimosSprints: sprintsCompletados.map((s: any) => ({
              numero: s.numero,
              nombre: s.nombre,
              velocidad: s.velocidadReal,
            })),
          },
          backlog: {
            totalItems: backlogItems.length,
            itemsListos: backlogItems.filter((i: any) => i.estado === "LISTO").length,
            itemsEnSprint: backlogItems.filter((i: any) => i.estado === "EN_SPRINT").length,
            storyPointsTotales: backlogItems.reduce(
              (sum: number, i: any) => sum + (i.storyPoints || 0),
              0
            ),
            storyPointsCompletados: backlogItems
              .filter((i: any) => i.estado === "COMPLETADO")
              .reduce((sum: number, i: any) => sum + (i.storyPoints || 0), 0),
          },
          equipo: {
            totalMiembros,
            totalEquipos: equipos.length,
          },
        };
      } catch (scrumError) {
        logger.warn(
          { error: scrumError instanceof Error ? scrumError.message : String(scrumError) },
          "Error querying Scrum data for dashboard"
        );
        datosEspecificos = { scrumDataAvailable: false };
      }
    } else {
      // Modo SENCILLO - buscar actividades y órdenes
      try {
        const actividades = await (tenantPrisma as any).actividad.findMany({
          where: {
            ordenTrabajo: { proyectoOrdenTrabajo: { some: { proyectoId: proyectoId } } },
          },
          select: { estado: true },
        });

        datosEspecificos = {
          tareas: {
            total: actividades.length,
            completadas: actividades.filter((a: any) => a.estado === "COMPLETADA").length,
            enProgreso: actividades.filter((a: any) => a.estado === "EN_PROGRESO").length,
            pendientes: actividades.filter((a: any) => a.estado === "PENDIENTE").length,
          },
        };
      } catch {
        datosEspecificos = {
          tareas: { total: 0, completadas: 0, enProgreso: 0, pendientes: 0 },
        };
      }
    }

    // Actividad reciente - vacía hasta que se implemente log de actividad
    const actividadReciente: any[] = [];

    // Alertas y recomendaciones
    const alertas: { tipo: string; mensaje: string }[] = [];

    // Si es un proyecto nuevo sin tareas
    if (estadisticas.tareasTotal === 0) {
      alertas.push({
        tipo: "info",
        mensaje:
          metodoGestion === "SCRUM"
            ? "Proyecto recién creado. Comienza agregando items al Product Backlog."
            : "Proyecto recién creado. Comienza agregando tareas desde la pestaña 'Tareas'.",
      });
    }

    if (metodoGestion === "SCRUM") {
      // Verificar si el sprint va atrasado
      const sprintPorcentaje = datosEspecificos.sprintActual?.metricas?.porcentajeCompletado || 0;
      if (sprintPorcentaje < 50 && datosEspecificos.sprintActual?.diasRestantes < 5) {
        alertas.push({
          tipo: "advertencia",
          mensaje: "El sprint actual podría no completarse a tiempo. Considere ajustar el alcance.",
        });
      }
    }

    // Si el proyecto va atrasado en general
    if (
      (proyecto.porcentajeAvance || 0) < 30 &&
      estadisticas.diasRestantes < 150 &&
      estadisticas.diasRestantes > 0
    ) {
      alertas.push({
        tipo: "advertencia",
        mensaje: "El proyecto muestra bajo avance. Revise el cronograma.",
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        proyecto,
        estadisticas,
        ...datosEspecificos,
        actividadReciente,
        alertas,
      },
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo dashboard del proyecto"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
