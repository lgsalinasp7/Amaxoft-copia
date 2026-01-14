/**
 * Repository para Equipos de Proyecto
 */

import type {
  EquipoProyecto,
  MiembroEquipo,
  CreateEquipoDTO,
  UpdateEquipoDTO,
  CreateMiembroDTO,
  UpdateMiembroDTO,
  EquipoConMiembros,
  CapacidadProyecto,
  RolScrum,
} from "../types";

type TenantPrismaClient = any;

export class EquipoRepository {
  private prisma: TenantPrismaClient;

  constructor(prismaClient: TenantPrismaClient) {
    this.prisma = prismaClient;
  }

  // ============================================
  // EQUIPO - CRUD
  // ============================================

  /**
   * Crear equipo
   */
  async createEquipo(data: CreateEquipoDTO): Promise<EquipoProyecto> {
    return this.prisma.equipoProyecto.create({
      data: {
        ...data,
      },
    });
  }

  /**
   * Obtener equipo por ID
   */
  async findEquipoById(id: string): Promise<EquipoProyecto | null> {
    return this.prisma.equipoProyecto.findUnique({
      where: { id },
    });
  }

  /**
   * Obtener equipo con miembros
   */
  async findEquipoWithMiembros(id: string): Promise<EquipoConMiembros | null> {
    const equipo = await this.prisma.equipoProyecto.findUnique({
      where: { id },
      include: {
        miembros: {
          where: { activo: true },
          include: {
            // Necesitamos unir con UsuarioTenant
          },
        },
      },
    });

    if (!equipo) return null;

    // Obtener datos de usuarios
    const usuarioIds = equipo.miembros.map((m: any) => m.usuarioId);
    const usuarios = await this.prisma.usuarioTenant.findMany({
      where: { id: { in: usuarioIds } },
      select: {
        id: true,
        nombre: true,
        email: true,
        cargo: true,
        telefono: true,
      },
    });

    const usuarioMap = new Map(usuarios.map((u: any) => [u.id, u]));

    return {
      ...equipo,
      miembros: equipo.miembros.map((m: any) => ({
        ...m,
        usuario: usuarioMap.get(m.usuarioId) || {
          id: m.usuarioId,
          nombre: "Usuario no encontrado",
          email: "",
        },
      })),
    };
  }

  /**
   * Actualizar equipo
   */
  async updateEquipo(id: string, data: UpdateEquipoDTO): Promise<EquipoProyecto> {
    return this.prisma.equipoProyecto.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Eliminar equipo
   */
  async deleteEquipo(id: string): Promise<void> {
    await this.prisma.equipoProyecto.delete({
      where: { id },
    });
  }

  /**
   * Listar equipos de un proyecto
   */
  async findEquiposByProyecto(proyectoId: string): Promise<EquipoConMiembros[]> {
    const equipos = await this.prisma.equipoProyecto.findMany({
      where: { proyectoId },
      include: {
        miembros: {
          where: { activo: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    // Obtener todos los usuarios relacionados
    const usuarioIds = equipos.flatMap((e: any) => e.miembros.map((m: any) => m.usuarioId));
    const usuarios = await this.prisma.usuarioTenant.findMany({
      where: { id: { in: usuarioIds } },
      select: {
        id: true,
        nombre: true,
        email: true,
        cargo: true,
        telefono: true,
      },
    });

    const usuarioMap = new Map(usuarios.map((u: any) => [u.id, u]));

    return equipos.map((equipo: any) => ({
      ...equipo,
      miembros: equipo.miembros.map((m: any) => ({
        ...m,
        usuario: usuarioMap.get(m.usuarioId) || {
          id: m.usuarioId,
          nombre: "Usuario no encontrado",
          email: "",
        },
      })),
    }));
  }

  // ============================================
  // MIEMBRO - CRUD
  // ============================================

  /**
   * Agregar miembro al equipo
   */
  async createMiembro(data: CreateMiembroDTO): Promise<MiembroEquipo> {
    return this.prisma.miembroEquipo.create({
      data: {
        ...data,
        activo: true,
        dedicacion: data.dedicacion ?? 100,
      },
    });
  }

  /**
   * Obtener miembro por ID
   */
  async findMiembroById(id: string): Promise<MiembroEquipo | null> {
    return this.prisma.miembroEquipo.findUnique({
      where: { id },
    });
  }

  /**
   * Actualizar miembro
   */
  async updateMiembro(id: string, data: UpdateMiembroDTO): Promise<MiembroEquipo> {
    return this.prisma.miembroEquipo.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Remover miembro del equipo (soft delete)
   */
  async removeMiembro(id: string): Promise<MiembroEquipo> {
    return this.prisma.miembroEquipo.update({
      where: { id },
      data: {
        activo: false,
        fechaSalida: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Eliminar miembro permanentemente
   */
  async deleteMiembro(id: string): Promise<void> {
    await this.prisma.miembroEquipo.delete({
      where: { id },
    });
  }

  // ============================================
  // CONSULTAS ESPECIALES
  // ============================================

  /**
   * Buscar miembro por usuario y equipo
   */
  async findMiembroByUsuarioYEquipo(
    usuarioId: string,
    equipoId: string
  ): Promise<MiembroEquipo | null> {
    return this.prisma.miembroEquipo.findUnique({
      where: {
        equipoId_usuarioId: {
          equipoId,
          usuarioId,
        },
      },
    });
  }

  /**
   * Obtener Product Owner del proyecto
   */
  async findProductOwner(proyectoId: string): Promise<MiembroEquipo | null> {
    return this.prisma.miembroEquipo.findFirst({
      where: {
        equipo: { proyectoId },
        rolScrum: "PRODUCT_OWNER",
        activo: true,
      },
    });
  }

  /**
   * Obtener Scrum Master del proyecto
   */
  async findScrumMaster(proyectoId: string): Promise<MiembroEquipo | null> {
    return this.prisma.miembroEquipo.findFirst({
      where: {
        equipo: { proyectoId },
        rolScrum: "SCRUM_MASTER",
        activo: true,
      },
    });
  }

  /**
   * Obtener todos los desarrolladores del proyecto
   */
  async findDevelopers(proyectoId: string): Promise<MiembroEquipo[]> {
    return this.prisma.miembroEquipo.findMany({
      where: {
        equipo: { proyectoId },
        rolScrum: "DEVELOPER",
        activo: true,
      },
    });
  }

  // ============================================
  // CAPACIDAD
  // ============================================

  /**
   * Calcular capacidad del proyecto
   */
  async getCapacidadProyecto(proyectoId: string): Promise<CapacidadProyecto> {
    const equipos = await this.findEquiposByProyecto(proyectoId);

    const capacidadEquipos = await Promise.all(
      equipos.map(async (equipo) => {
        const miembrosActivos = equipo.miembros.filter((m) => m.activo);

        // Calcular horas disponibles
        const capacidadHorasSemana = await this.calcularCapacidadEquipo(equipo.id);

        // Distribución de roles
        const rolesScrumDistribucion: Record<RolScrum, number> = {
          PRODUCT_OWNER: 0,
          SCRUM_MASTER: 0,
          DEVELOPER: 0,
          STAKEHOLDER: 0,
        };

        miembrosActivos.forEach((m) => {
          rolesScrumDistribucion[m.rolScrum as RolScrum]++;
        });

        return {
          equipoId: equipo.id,
          equipoNombre: equipo.nombre,
          totalMiembros: equipo.miembros.length,
          miembrosActivos: miembrosActivos.length,
          capacidadHorasSemana,
          rolesScrumDistribucion,
        };
      })
    );

    const totalMiembros = capacidadEquipos.reduce((sum, eq) => sum + eq.miembrosActivos, 0);
    const capacidadTotalHorasSemana = capacidadEquipos.reduce(
      (sum, eq) => sum + eq.capacidadHorasSemana,
      0
    );
    const tieneProductOwner = capacidadEquipos.some(
      (eq) => eq.rolesScrumDistribucion.PRODUCT_OWNER > 0
    );
    const tieneScrumMaster = capacidadEquipos.some(
      (eq) => eq.rolesScrumDistribucion.SCRUM_MASTER > 0
    );

    return {
      proyectoId,
      equipos: capacidadEquipos,
      totalMiembros,
      capacidadTotalHorasSemana,
      tieneProductOwner,
      tieneScrumMaster,
    };
  }

  /**
   * Calcular capacidad de un equipo en horas/semana
   */
  private async calcularCapacidadEquipo(equipoId: string): Promise<number> {
    const miembros = await this.prisma.miembroEquipo.findMany({
      where: {
        equipoId,
        activo: true,
      },
      select: {
        usuarioId: true,
        dedicacion: true,
      },
    });

    const usuarios = await this.prisma.usuarioTenant.findMany({
      where: {
        id: { in: miembros.map((m: any) => m.usuarioId) },
      },
      select: {
        id: true,
        horasSemanales: true,
        horasDisponiblesSemana: true,
      },
    });

    const usuarioMap = new Map(usuarios.map((u: any) => [u.id, u]));

    return miembros.reduce((total: number, miembro: any) => {
      const usuario = usuarioMap.get(miembro.usuarioId) as
        | { horasSemanales?: number; horasDisponiblesSemana?: number }
        | undefined;
      if (!usuario) return total;

      const horasBase = usuario.horasDisponiblesSemana ?? usuario.horasSemanales ?? 40;
      const horasDisponibles = (horasBase * miembro.dedicacion) / 100;

      return total + horasDisponibles;
    }, 0);
  }
}
