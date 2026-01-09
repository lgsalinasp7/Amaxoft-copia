/**
 * API de Dashboard del Proyecto
 *
 * GET - Obtiene todos los datos del dashboard del proyecto
 *       Adapta la respuesta según el modo de gestión (Sencillo/Scrum)
 */

import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";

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

    // TODO: Conectar a la BD del tenant y obtener datos reales
    // Simular un proyecto modo SCRUM para el ejemplo
    const metodoGestion = "SCRUM"; // Se obtendría del proyecto real

    // Datos base del proyecto
    const proyecto = {
      id: proyectoId,
      codigo: "PRY-000002",
      nombre: "App Móvil Ventas",
      descripcion: "Desarrollo de aplicación móvil para fuerza de ventas",
      metodoGestion,
      estado: "EN_PROGRESO",
      prioridad: "ALTA",
      fechaInicio: "2025-01-15",
      fechaFinEstimada: "2025-06-30",
      porcentajeAvance: 35,
      presupuestoEstimado: 100000,
      costoReal: 35000,
      clienteNombre: "Distribuidora XYZ",
    };

    // Estadísticas generales
    const estadisticas = {
      tareasCompletadas: 15,
      tareasTotal: 42,
      horasRegistradas: 320,
      horasEstimadas: 840,
      presupuestoUsado: 35000,
      diasRestantes: 165,
      porcentajeCompletado: Math.round((15 / 42) * 100),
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
    const alertas = [];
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
    if (proyecto.porcentajeAvance < 30 && estadisticas.diasRestantes < 150) {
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
