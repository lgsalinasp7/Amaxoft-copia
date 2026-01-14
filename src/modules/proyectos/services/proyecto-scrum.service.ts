/**
 * Service para Proyectos en Modo Scrum
 *
 * Este servicio implementa la metodología Scrum completa
 * según las especificaciones del cliente.
 */

import { ProyectoRepository } from "../repository/proyecto.repository";
import { SprintRepository } from "../repository/sprint.repository";
import { EquipoRepository } from "../repository/equipo.repository";
import { BacklogRepository } from "../repository/backlog.repository";
import { EVMRepository } from "../repository/evm.repository";
import type {
  Proyecto,
  CreateProyectoDTO,
  ProyectoDashboardData,
  ActividadReciente,
  ProximaActividad,
  Sprint,
  CreateSprintDTO,
} from "../types";

type TenantPrismaClient = any;

export class ProyectoScrumService {
  private proyectoRepository: ProyectoRepository;
  private sprintRepository: SprintRepository;
  private equipoRepository: EquipoRepository;
  private backlogRepository: BacklogRepository;
  private evmRepository: EVMRepository;
  private prisma: TenantPrismaClient;

  constructor(prismaClient: TenantPrismaClient) {
    this.prisma = prismaClient;
    this.proyectoRepository = new ProyectoRepository(prismaClient);
    this.sprintRepository = new SprintRepository(prismaClient);
    this.equipoRepository = new EquipoRepository(prismaClient);
    this.backlogRepository = new BacklogRepository(prismaClient);
    this.evmRepository = new EVMRepository(prismaClient);
  }

  // ============================================
  // CREACIÓN DE PROYECTO SCRUM
  // ============================================

  /**
   * Crear proyecto en modo Scrum
   */
  async crearProyecto(data: CreateProyectoDTO): Promise<Proyecto> {
    // 1. Crear el proyecto
    const proyecto = await this.proyectoRepository.create({
      ...data,
      metodoGestion: "SCRUM" as any,
    });

    // 2. Crear equipo de desarrollo por defecto
    await this.equipoRepository.createEquipo({
      proyectoId: proyecto.id,
      nombre: "Equipo de Desarrollo",
      descripcion: "Equipo principal del proyecto",
      tipoEquipo: "DESARROLLO" as any,
    });

    // 3. Crear Sprint 0 (Configuración)
    const fechaInicio = proyecto.fechaInicio || new Date();
    const fechaFinSprint0 = new Date(fechaInicio);
    fechaFinSprint0.setDate(fechaFinSprint0.getDate() + 7); // Sprint 0 de 1 semana

    await this.sprintRepository.create({
      proyectoId: proyecto.id,
      numero: 0,
      nombre: "Sprint 0 - Configuración",
      objetivo:
        "Configurar el proyecto, definir roles, crear artefactos iniciales y alinear al equipo.",
      esSprint0: true,
      duracionSemanas: 1,
      fechaInicio,
      fechaFin: fechaFinSprint0,
    });

    return proyecto;
  }

  // ============================================
  // DASHBOARD SCRUM
  // ============================================

  /**
   * Obtener datos del dashboard en modo Scrum
   */
  async getDashboard(proyectoId: string): Promise<ProyectoDashboardData | null> {
    const proyecto = await this.proyectoRepository.findByIdWithRelations(proyectoId);
    if (!proyecto) return null;

    // Obtener sprint activo
    const sprintActivo = await this.sprintRepository.findSprintActivo(proyectoId);

    // Obtener métricas del backlog
    const backlogMetricas = await this.backlogRepository.getBacklogMetricas(proyectoId);

    // Obtener EVM si está disponible
    const evmActual = await this.evmRepository.calcularEVMCompleto(proyectoId);

    // Calcular estadísticas
    const tareasTotal = backlogMetricas.totalItems;
    const tareasCompletadas = backlogMetricas.itemsPorEstado.COMPLETADO || 0;

    // Calcular días restantes
    const fechaFin = proyecto.fechaFinEstimada ? new Date(proyecto.fechaFinEstimada) : null;
    const diasRestantes = fechaFin
      ? Math.max(0, Math.ceil((fechaFin.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
      : 0;

    // Obtener actividad reciente
    const actividadReciente = await this.getActividadReciente(proyectoId);

    // Obtener próximas actividades del sprint activo
    const proximasActividades = sprintActivo
      ? await this.getProximasActividadesSprint(sprintActivo.id)
      : [];

    return {
      proyecto,
      estadisticas: {
        tareasCompletadas,
        tareasTotal,
        horasRegistradas: 0, // TODO: Calcular desde registros
        horasEstimadas: backlogMetricas.totalStoryPoints * 4, // Estimación aproximada
        presupuestoUsado: Number(proyecto.costoReal) || 0,
        diasRestantes,
      },
      actividadReciente,
      proximasActividades,
    };
  }

  /**
   * Obtener actividad reciente del proyecto
   */
  private async getActividadReciente(proyectoId: string): Promise<ActividadReciente[]> {
    // Obtener eventos recientes
    const eventos = await this.prisma.eventoScrum.findMany({
      where: { proyectoId },
      orderBy: { updatedAt: "desc" },
      take: 5,
    });

    // Obtener cambios en backlog recientes
    const backlogItems = await this.prisma.productBacklogItem.findMany({
      where: { proyectoId },
      orderBy: { updatedAt: "desc" },
      take: 5,
    });

    // Combinar y ordenar
    const actividades: ActividadReciente[] = [
      ...eventos.map((e: any) => ({
        id: e.id,
        tipo: "evento",
        descripcion: `${e.tipo}: ${e.titulo}`,
        fecha: e.updatedAt,
      })),
      ...backlogItems.map((b: any) => ({
        id: b.id,
        tipo: "backlog",
        descripcion: `${b.estado}: ${b.titulo}`,
        fecha: b.updatedAt,
      })),
    ];

    return actividades
      .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
      .slice(0, 5);
  }

  /**
   * Obtener próximas actividades del sprint
   */
  private async getProximasActividadesSprint(sprintId: string): Promise<ProximaActividad[]> {
    const items = await this.prisma.sprintBacklogItem.findMany({
      where: {
        sprintId,
        estado: { not: "DONE" },
      },
      include: {
        productBacklogItem: true,
      },
      take: 5,
    });

    return items.map((item: any) => ({
      id: item.id,
      nombre: item.productBacklogItem.titulo,
      fechaLimite: item.fechaFin || new Date(),
      asignadoA: item.asignadoAId,
      prioridad: item.productBacklogItem.prioridad,
    }));
  }

  // ============================================
  // GESTIÓN DE SPRINTS
  // ============================================

  /**
   * Crear nuevo sprint
   */
  async crearSprint(
    proyectoId: string,
    data: Omit<CreateSprintDTO, "proyectoId" | "numero">
  ): Promise<Sprint> {
    const siguienteNumero = await this.sprintRepository.getSiguienteNumero(proyectoId);

    return this.sprintRepository.create({
      ...data,
      proyectoId,
      numero: siguienteNumero,
    });
  }

  /**
   * Iniciar sprint
   */
  async iniciarSprint(sprintId: string): Promise<Sprint> {
    const sprint = await this.sprintRepository.findById(sprintId);
    if (!sprint) {
      throw new Error("Sprint no encontrado");
    }

    // Verificar que no haya otro sprint en progreso
    const sprintActivo = await this.sprintRepository.findSprintActivo(sprint.proyectoId);
    if (sprintActivo && sprintActivo.id !== sprintId) {
      throw new Error("Ya hay un sprint en progreso. Debe completarlo antes de iniciar otro.");
    }

    return this.sprintRepository.iniciar(sprintId);
  }

  /**
   * Completar sprint
   */
  async completarSprint(sprintId: string): Promise<Sprint> {
    const sprint = await this.sprintRepository.findByIdWithRelations(sprintId);
    if (!sprint) {
      throw new Error("Sprint no encontrado");
    }

    // Calcular velocidad real
    const velocidadReal = sprint.metricas.storyPointsCompletados;

    // Mover items no completados de vuelta al backlog
    const itemsIncompletos = sprint.backlogItems.filter((item) => item.estado !== "DONE");
    for (const item of itemsIncompletos) {
      await this.backlogRepository.removeItemFromSprint(item.id);
    }

    return this.sprintRepository.completar(sprintId, velocidadReal);
  }

  /**
   * Obtener burndown del sprint
   */
  async getBurndownSprint(sprintId: string) {
    return this.sprintRepository.getBurndownData(sprintId);
  }

  /**
   * Obtener velocidad histórica del proyecto
   */
  async getVelocidadProyecto(proyectoId: string) {
    return this.sprintRepository.getVelocidadHistorica(proyectoId);
  }

  // ============================================
  // EVENTOS SCRUM
  // ============================================

  /**
   * Programar evento Scrum
   */
  async programarEvento(data: {
    proyectoId: string;
    sprintId?: string;
    tipo: string;
    titulo: string;
    descripcion?: string;
    fechaProgramada: Date;
    duracionMinutos: number;
    enlaceReunion?: string;
    participantes?: string[];
  }): Promise<any> {
    return this.prisma.eventoScrum.create({
      data: {
        ...data,
        estado: "PROGRAMADO",
        participantes: data.participantes ? JSON.stringify(data.participantes) : null,
      },
    });
  }

  /**
   * Completar evento Scrum
   */
  async completarEvento(
    eventoId: string,
    data: {
      notas?: string;
      acuerdos?: string;
    }
  ): Promise<any> {
    return this.prisma.eventoScrum.update({
      where: { id: eventoId },
      data: {
        estado: "COMPLETADO",
        fechaRealizada: new Date(),
        notas: data.notas,
        acuerdos: data.acuerdos,
      },
    });
  }

  /**
   * Registrar Daily Scrum
   */
  async registrarDaily(
    proyectoId: string,
    sprintId: string,
    data: {
      participantes: string[];
      notas: string;
      bloqueos?: string[];
    }
  ): Promise<any> {
    const evento = await this.programarEvento({
      proyectoId,
      sprintId,
      tipo: "DAILY_SCRUM",
      titulo: `Daily Scrum - ${new Date().toLocaleDateString()}`,
      fechaProgramada: new Date(),
      duracionMinutos: 15,
      participantes: data.participantes,
    });

    // Marcar como completado inmediatamente
    await this.completarEvento(evento.id, {
      notas: data.notas,
    });

    // Registrar bloqueos si los hay
    if (data.bloqueos && data.bloqueos.length > 0) {
      for (const bloqueoDesc of data.bloqueos) {
        await this.prisma.bloqueo.create({
          data: {
            proyectoId,
            titulo: bloqueoDesc,
            descripcion: `Reportado en Daily Scrum del ${new Date().toLocaleDateString()}`,
            categoria: "TECNICO",
            impacto: "MEDIO",
            estado: "ABIERTO",
          },
        });
      }
    }

    return evento;
  }

  // ============================================
  // PROGRESO
  // ============================================

  /**
   * Calcular progreso del proyecto basado en backlog
   */
  async calcularProgreso(proyectoId: string): Promise<number> {
    const metricas = await this.backlogRepository.getBacklogMetricas(proyectoId);

    if (metricas.totalStoryPoints === 0) return 0;

    const porcentaje = Math.round(
      (metricas.storyPointsCompletados / metricas.totalStoryPoints) * 100
    );

    // Actualizar progreso en proyecto
    await this.proyectoRepository.actualizarProgreso(proyectoId, porcentaje);

    return porcentaje;
  }

  // ============================================
  // CAPACIDAD DEL EQUIPO
  // ============================================

  /**
   * Obtener capacidad del proyecto
   */
  async getCapacidadProyecto(proyectoId: string) {
    return this.equipoRepository.getCapacidadProyecto(proyectoId);
  }

  /**
   * Verificar configuración Scrum del proyecto
   */
  async verificarConfiguracionScrum(proyectoId: string): Promise<{
    valido: boolean;
    problemas: string[];
    recomendaciones: string[];
  }> {
    const problemas: string[] = [];
    const recomendaciones: string[] = [];

    // Verificar que tiene equipos
    const equipos = await this.equipoRepository.findEquiposByProyecto(proyectoId);
    if (equipos.length === 0) {
      problemas.push("El proyecto no tiene equipos definidos");
    }

    // Verificar que tiene Product Owner
    const po = await this.equipoRepository.findProductOwner(proyectoId);
    if (!po) {
      problemas.push("No hay Product Owner asignado");
    }

    // Verificar que tiene Scrum Master
    const sm = await this.equipoRepository.findScrumMaster(proyectoId);
    if (!sm) {
      problemas.push("No hay Scrum Master asignado");
    }

    // Verificar que tiene desarrolladores
    const devs = await this.equipoRepository.findDevelopers(proyectoId);
    if (devs.length === 0) {
      problemas.push("No hay desarrolladores en el equipo");
    } else if (devs.length < 3) {
      recomendaciones.push("Se recomienda tener al menos 3 desarrolladores en el equipo");
    } else if (devs.length > 9) {
      recomendaciones.push("Se recomienda tener máximo 9 desarrolladores por equipo Scrum");
    }

    // Verificar Product Backlog
    const backlogMetricas = await this.backlogRepository.getBacklogMetricas(proyectoId);
    if (backlogMetricas.totalItems === 0) {
      problemas.push("El Product Backlog está vacío");
    } else if (backlogMetricas.itemsPorEstado.LISTO === 0) {
      recomendaciones.push(
        "No hay items refinados en el backlog. Considere hacer una sesión de refinamiento."
      );
    }

    return {
      valido: problemas.length === 0,
      problemas,
      recomendaciones,
    };
  }
}
