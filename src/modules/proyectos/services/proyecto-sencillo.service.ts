/**
 * Service para Proyectos en Modo Sencillo
 *
 * Este servicio implementa la lógica simplificada para usuarios
 * sin experiencia en gestión de proyectos.
 *
 * Características:
 * - Flujo lineal e intuitivo
 * - Terminología simple (sin jerga de Scrum)
 * - Reutiliza estructura de OrdenTrabajo existente
 * - Sugerencias automáticas y validaciones simples
 */

import { ProyectoRepository } from "../repository/proyecto.repository";
import type {
  Proyecto,
  CreateProyectoDTO,
  ProyectoDashboardData,
  ActividadReciente,
  ProximaActividad,
} from "../types";

type TenantPrismaClient = any;

export class ProyectoSencilloService {
  private proyectoRepository: ProyectoRepository;
  private prisma: TenantPrismaClient;

  constructor(prismaClient: TenantPrismaClient) {
    this.prisma = prismaClient;
    this.proyectoRepository = new ProyectoRepository(prismaClient);
  }

  // ============================================
  // CREACIÓN GUIADA
  // ============================================

  /**
   * Crear proyecto en modo sencillo
   * También crea una OrdenTrabajo asociada para compatibilidad
   */
  async crearProyecto(data: CreateProyectoDTO): Promise<Proyecto> {
    // 1. Crear el proyecto
    const proyecto = await this.proyectoRepository.create({
      ...data,
      metodoGestion: "SENCILLO" as any,
    });

    // 2. Crear OrdenTrabajo asociada para compatibilidad con sistema existente
    await this.crearOrdenTrabajoAsociada(proyecto);

    return proyecto;
  }

  /**
   * Crear OrdenTrabajo asociada al proyecto (para compatibilidad)
   */
  private async crearOrdenTrabajoAsociada(proyecto: Proyecto): Promise<void> {
    // Generar número de orden
    const config = await this.prisma.configuracion.findFirst();
    const prefijo = config?.prefijoOrdenes || "OT";
    const siguienteNumero = config?.siguienteNumero || 1;
    const numero = `${prefijo}-${siguienteNumero.toString().padStart(6, "0")}`;

    // Crear OrdenTrabajo
    const ordenTrabajo = await this.prisma.ordenTrabajo.create({
      data: {
        numero,
        nombre: proyecto.nombre,
        descripcion: proyecto.descripcion,
        fechaInicio: proyecto.fechaInicio || new Date(),
        fechaFinEstimada:
          proyecto.fechaFinEstimada || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        presupuestoEstimado: proyecto.presupuestoEstimado,
        estado: "PENDIENTE",
        prioridad: proyecto.prioridad,
        clienteNombre: proyecto.clienteNombre,
        proyectoNombre: proyecto.nombre,
      },
    });

    // Crear relación
    await this.prisma.ordenTrabajoProyecto.create({
      data: {
        ordenTrabajoId: ordenTrabajo.id,
      },
    });

    // Vincular proyecto con la orden
    await this.prisma.proyecto.update({
      where: { id: proyecto.id },
      data: { ordenTrabajoId: ordenTrabajo.id },
    });

    // Actualizar configuración con siguiente número
    if (config) {
      await this.prisma.configuracion.update({
        where: { id: config.id },
        data: { siguienteNumero: siguienteNumero + 1 },
      });
    }
  }

  // ============================================
  // DASHBOARD SIMPLIFICADO
  // ============================================

  /**
   * Obtener datos del dashboard en modo sencillo
   */
  async getDashboard(proyectoId: string): Promise<ProyectoDashboardData | null> {
    const proyecto = await this.proyectoRepository.findByIdWithRelations(proyectoId);
    if (!proyecto) return null;

    // Obtener orden de trabajo asociada si existe
    const ordenTrabajo = proyecto.ordenTrabajoId
      ? await this.prisma.ordenTrabajo.findUnique({
          where: { id: proyecto.ordenTrabajoId },
          include: {
            actividades: {
              orderBy: { orden: "asc" },
            },
            _count: {
              select: { actividades: true },
            },
          },
        })
      : null;

    // Calcular estadísticas
    const actividades = ordenTrabajo?.actividades || [];
    const tareasTotal = actividades.length;
    const tareasCompletadas = actividades.filter((a: any) => a.estado === "COMPLETADA").length;

    const horasEstimadas = actividades.reduce(
      (sum: number, a: any) => sum + (Number(a.horasEstimadas) || 0),
      0
    );
    const horasRegistradas = actividades.reduce(
      (sum: number, a: any) => sum + (Number(a.horasReales) || 0),
      0
    );

    // Calcular días restantes
    const fechaFin = proyecto.fechaFinEstimada ? new Date(proyecto.fechaFinEstimada) : null;
    const diasRestantes = fechaFin
      ? Math.max(0, Math.ceil((fechaFin.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
      : 0;

    // Actividad reciente (últimas tareas actualizadas)
    const actividadReciente: ActividadReciente[] = actividades
      .sort((a: any, b: any) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5)
      .map((a: any) => ({
        id: a.id,
        tipo: "tarea",
        descripcion: `${a.estado === "COMPLETADA" ? "Completada" : "Actualizada"}: ${a.nombre}`,
        fecha: a.updatedAt,
      }));

    // Próximas actividades (tareas pendientes más próximas)
    const proximasActividades: ProximaActividad[] = actividades
      .filter((a: any) => a.estado !== "COMPLETADA" && a.fechaFinEstimada)
      .sort(
        (a: any, b: any) =>
          new Date(a.fechaFinEstimada).getTime() - new Date(b.fechaFinEstimada).getTime()
      )
      .slice(0, 5)
      .map((a: any) => ({
        id: a.id,
        nombre: a.nombre,
        fechaLimite: a.fechaFinEstimada,
        asignadoA: a.asignadoAId,
        prioridad: "MEDIA",
      }));

    return {
      proyecto,
      estadisticas: {
        tareasCompletadas,
        tareasTotal,
        horasRegistradas,
        horasEstimadas,
        presupuestoUsado: Number(proyecto.costoReal) || 0,
        diasRestantes,
      },
      actividadReciente,
      proximasActividades,
    };
  }

  // ============================================
  // GESTIÓN DE TAREAS SIMPLIFICADA
  // ============================================

  /**
   * Agregar tarea al proyecto (crea Actividad en OrdenTrabajo)
   */
  async agregarTarea(
    proyectoId: string,
    data: {
      nombre: string;
      descripcion?: string;
      fechaFinEstimada?: Date;
      horasEstimadas?: number;
      asignadoAId?: string;
    }
  ): Promise<any> {
    const proyecto = await this.prisma.proyecto.findUnique({
      where: { id: proyectoId },
    });

    if (!proyecto?.ordenTrabajoId) {
      throw new Error("Proyecto no tiene orden de trabajo asociada");
    }

    // Obtener siguiente orden
    const ultimaActividad = await this.prisma.actividad.findFirst({
      where: { ordenTrabajoId: proyecto.ordenTrabajoId },
      orderBy: { orden: "desc" },
    });

    const orden = (ultimaActividad?.orden ?? -1) + 1;

    return this.prisma.actividad.create({
      data: {
        ordenTrabajoId: proyecto.ordenTrabajoId,
        nombre: data.nombre,
        descripcion: data.descripcion,
        orden,
        fechaFinEstimada: data.fechaFinEstimada,
        horasEstimadas: data.horasEstimadas,
        asignadoAId: data.asignadoAId,
        estado: "PENDIENTE",
      },
    });
  }

  /**
   * Marcar tarea como completada
   */
  async completarTarea(actividadId: string): Promise<any> {
    const actividad = await this.prisma.actividad.update({
      where: { id: actividadId },
      data: {
        estado: "COMPLETADA",
        fechaFinReal: new Date(),
        porcentaje: 100,
      },
    });

    // Recalcular progreso del proyecto
    await this.actualizarProgresoProyecto(actividad.ordenTrabajoId);

    return actividad;
  }

  /**
   * Obtener tareas del proyecto
   */
  async obtenerTareas(proyectoId: string): Promise<any[]> {
    const proyecto = await this.prisma.proyecto.findUnique({
      where: { id: proyectoId },
    });

    if (!proyecto?.ordenTrabajoId) {
      return [];
    }

    return this.prisma.actividad.findMany({
      where: { ordenTrabajoId: proyecto.ordenTrabajoId },
      orderBy: { orden: "asc" },
      include: {
        asignadoA: {
          select: {
            id: true,
            nombre: true,
            email: true,
          },
        },
      },
    });
  }

  // ============================================
  // PROGRESO
  // ============================================

  /**
   * Calcular progreso del proyecto basado en tareas completadas
   */
  async calcularProgreso(proyectoId: string): Promise<number> {
    const proyecto = await this.prisma.proyecto.findUnique({
      where: { id: proyectoId },
    });

    if (!proyecto?.ordenTrabajoId) {
      return 0;
    }

    const actividades = await this.prisma.actividad.findMany({
      where: { ordenTrabajoId: proyecto.ordenTrabajoId },
      select: { estado: true },
    });

    if (actividades.length === 0) return 0;

    const completadas = actividades.filter((a: any) => a.estado === "COMPLETADA").length;
    const porcentaje = Math.round((completadas / actividades.length) * 100);

    // Actualizar progreso en proyecto
    await this.proyectoRepository.actualizarProgreso(proyectoId, porcentaje);

    return porcentaje;
  }

  /**
   * Actualizar progreso del proyecto desde OrdenTrabajo
   */
  private async actualizarProgresoProyecto(ordenTrabajoId: string): Promise<void> {
    const relacion = await this.prisma.ordenTrabajoProyecto.findUnique({
      where: { ordenTrabajoId },
      include: { proyecto: true },
    });

    if (relacion?.proyecto) {
      await this.calcularProgreso(relacion.proyecto.id);
    }
  }

  // ============================================
  // SUGERENCIAS AUTOMÁTICAS
  // ============================================

  /**
   * Obtener plantillas sugeridas para el proyecto
   */
  async obtenerPlantillasSugeridas(categoria?: string): Promise<any[]> {
    const where: any = { activo: true };
    if (categoria) {
      where.categoria = categoria;
    }

    return this.prisma.plantilla.findMany({
      where,
      take: 5,
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Aplicar plantilla a proyecto
   */
  async aplicarPlantilla(proyectoId: string, plantillaId: string): Promise<void> {
    const proyecto = await this.prisma.proyecto.findUnique({
      where: { id: proyectoId },
    });

    if (!proyecto?.ordenTrabajoId) {
      throw new Error("Proyecto no tiene orden de trabajo asociada");
    }

    const plantilla = await this.prisma.plantilla.findUnique({
      where: { id: plantillaId },
    });

    if (!plantilla?.actividadesTemplate) {
      throw new Error("Plantilla no tiene actividades definidas");
    }

    // Parsear actividades de la plantilla
    let actividades: any[];
    try {
      actividades = JSON.parse(plantilla.actividadesTemplate);
    } catch {
      throw new Error("Error al parsear plantilla de actividades");
    }

    // Crear actividades
    for (let i = 0; i < actividades.length; i++) {
      const act = actividades[i];
      await this.prisma.actividad.create({
        data: {
          ordenTrabajoId: proyecto.ordenTrabajoId,
          nombre: act.nombre,
          descripcion: act.descripcion,
          orden: i,
          horasEstimadas: act.horasEstimadas,
          tipoDependencia: act.tipoDependencia || "NINGUNA",
          estado: "PENDIENTE",
        },
      });
    }

    // Vincular plantilla con orden de trabajo
    await this.prisma.ordenTrabajo.update({
      where: { id: proyecto.ordenTrabajoId },
      data: { plantillaId },
    });
  }

  /**
   * Obtener sugerencias de tareas basadas en el nombre del proyecto
   */
  getSugerenciasTareas(nombreProyecto: string): string[] {
    const sugerencias: string[] = [];
    const nombreLower = nombreProyecto.toLowerCase();

    // Sugerencias genéricas
    sugerencias.push("Definir objetivos y alcance");
    sugerencias.push("Identificar recursos necesarios");
    sugerencias.push("Establecer cronograma inicial");

    // Sugerencias por tipo de proyecto
    if (
      nombreLower.includes("web") ||
      nombreLower.includes("sitio") ||
      nombreLower.includes("página")
    ) {
      sugerencias.push("Diseñar mockups de interfaz");
      sugerencias.push("Desarrollar frontend");
      sugerencias.push("Configurar hosting");
      sugerencias.push("Pruebas de funcionamiento");
    }

    if (
      nombreLower.includes("app") ||
      nombreLower.includes("aplicación") ||
      nombreLower.includes("móvil")
    ) {
      sugerencias.push("Definir requisitos funcionales");
      sugerencias.push("Diseñar experiencia de usuario");
      sugerencias.push("Desarrollo de funcionalidades");
      sugerencias.push("Pruebas en dispositivos");
    }

    if (nombreLower.includes("migra") || nombreLower.includes("implementa")) {
      sugerencias.push("Análisis de sistema actual");
      sugerencias.push("Planificación de migración");
      sugerencias.push("Ejecución de migración");
      sugerencias.push("Validación de datos");
      sugerencias.push("Capacitación a usuarios");
    }

    // Agregar sugerencias de cierre
    sugerencias.push("Documentación final");
    sugerencias.push("Entrega y cierre");

    return sugerencias;
  }
}
