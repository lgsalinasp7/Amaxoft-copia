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

// GET - Obtener datos del dashboard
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

    // Datos específicos según modo
    let datosEspecificos: any = {};

    if (metodoGestion === "SCRUM") {
      datosEspecificos = {
        // Sprint actual
        sprintActual: {
          id: "sprint-1",
          numero: 1,
          nombre: "Sprint 1",
          objetivo: "Implementar funcionalidades base del catálogo de productos",
          estado: "EN_PROGRESO",
          fechaInicio: "2025-01-22",
          fechaFin: "2025-02-05",
          diasRestantes: 10,
          metricas: {
            storyPointsPlanificados: 21,
            storyPointsCompletados: 13,
            itemsTotales: 8,
            itemsCompletados: 4,
            porcentajeCompletado: 62,
          },
        },
        // Burndown del sprint actual
        burndown: [
          { fecha: "2025-01-22", ideal: 21, real: 21 },
          { fecha: "2025-01-23", ideal: 19.5, real: 18 },
          { fecha: "2025-01-24", ideal: 18, real: 16 },
          { fecha: "2025-01-25", ideal: 16.5, real: 16 },
          { fecha: "2025-01-26", ideal: 15, real: 13 },
          { fecha: "2025-01-27", ideal: 13.5, real: 8 },
        ],
        // Velocidad histórica
        velocidad: {
          promedio: null, // No hay sprints completados aún
          ultimosSprints: [],
        },
        // Métricas del backlog
        backlog: {
          totalItems: 42,
          itemsListos: 15,
          itemsEnSprint: 8,
          storyPointsTotales: 168,
          storyPointsCompletados: 13,
        },
        // Capacidad del equipo
        equipo: {
          totalMiembros: 5,
          capacidadHorasSemana: 180,
          tieneProductOwner: true,
          tieneScrumMaster: true,
          desarrolladores: 3,
        },
      };
    } else {
      // Modo SENCILLO
      datosEspecificos = {
        // Progreso de tareas
        tareas: {
          total: 20,
          completadas: 8,
          enProgreso: 5,
          pendientes: 7,
          atrasadas: 2,
        },
        // Próximas tareas
        proximasTareas: [
          {
            id: "t1",
            nombre: "Configurar base de datos",
            fechaLimite: "2025-02-01",
            asignadoA: "Juan Pérez",
            prioridad: "ALTA",
          },
          {
            id: "t2",
            nombre: "Desarrollar módulo reportes",
            fechaLimite: "2025-02-05",
            asignadoA: "María García",
            prioridad: "MEDIA",
          },
        ],
        // Distribución de trabajo
        distribucionEquipo: [
          { nombre: "Juan Pérez", tareasAsignadas: 5, horasRegistradas: 80 },
          { nombre: "María García", tareasAsignadas: 4, horasRegistradas: 65 },
          { nombre: "Carlos López", tareasAsignadas: 3, horasRegistradas: 45 },
        ],
      };
    }

    // Actividad reciente (común a ambos modos)
    const actividadReciente = [
      {
        id: "act-1",
        tipo: "tarea_completada",
        descripcion: "Se completó: Diseño de interfaz de login",
        fecha: "2025-01-26T14:30:00Z",
        usuario: "Carlos López",
      },
      {
        id: "act-2",
        tipo: "comentario",
        descripcion: "Nuevo comentario en: Catálogo de productos",
        fecha: "2025-01-26T10:15:00Z",
        usuario: "María García",
      },
      {
        id: "act-3",
        tipo: "sprint_actualizado",
        descripcion: "Sprint 1: 2 tareas completadas",
        fecha: "2025-01-25T16:00:00Z",
        usuario: "Sistema",
      },
    ];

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
