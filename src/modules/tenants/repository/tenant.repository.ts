/**
 * Repository para acceso a datos de Tenants
 *
 * Gestiona las operaciones CRUD sobre la tabla tenants
 * en la base de datos principal.
 */

import { prismaMain } from "@/infrastructure/database/prisma-main";
import type {
  Tenant,
  TenantFilters,
  TenantPlan,
  TenantStatus,
  CreateTenantDTO,
  UpdateTenantDTO,
} from "../types";
import type { PaginatedResponse } from "@/shared/types";

export class TenantRepository {
  /**
   * Crear un nuevo tenant
   */
  async create(data: CreateTenantDTO): Promise<Tenant> {
    // Generar slug desde el nombre de la empresa
    const slug = this.generateSlug(data.name);

    // Generar nombre del branch
    const branchName = `tenant_${slug}_${Date.now().toString(36)}`;

    const tenant = await prismaMain.tenant.create({
      data: {
        userId: data.userId,
        quotationId: data.quotationId,
        orderId: data.orderId,
        productId: data.productId,
        appType: data.appType || "gestion-adm",
        appTypeConfigId: data.appTypeConfigId || undefined,
        schemaPath: data.schemaPath,
        name: data.name,
        slug,
        email: data.email,
        nit: data.nit,
        phone: data.phone,
        address: data.address,
        city: data.city,
        branchName,
        plan: data.plan || "BASIC",
        maxUsers: this.getMaxUsersByPlan(data.plan || "BASIC"),
        maxOrdenes: this.getMaxOrdenesByPlan(data.plan || "BASIC"),
        status: "PENDING",
      },
    });

    return tenant as unknown as Tenant;
  }

  /**
   * Obtener tenant por ID
   */
  async findById(id: string): Promise<Tenant | null> {
    const tenant = await prismaMain.tenant.findUnique({
      where: { id },
    });

    return tenant as unknown as Tenant | null;
  }

  /**
   * Obtener tenant por slug
   */
  async findBySlug(slug: string): Promise<Tenant | null> {
    const tenant = await prismaMain.tenant.findUnique({
      where: { slug },
    });

    return tenant as unknown as Tenant | null;
  }

  /**
   * Obtener tenant activo por slug (para validación en API routes)
   *
   * Este método es usado por las rutas de API para validar
   * que el tenant existe y está activo antes de procesar.
   *
   * @returns Tenant con campos mínimos necesarios o null si no existe/inactivo
   */
  async findActiveBySlug(slug: string): Promise<{
    id: string;
    status: string;
    connectionUrl: string | null;
    appType: string;
    productId: string | null;
  } | null> {
    const tenant = await prismaMain.tenant.findUnique({
      where: { slug },
      select: {
        id: true,
        status: true,
        connectionUrl: true,
        appType: true,
        productId: true,
      },
    });

    if (!tenant || tenant.status !== "ACTIVE") {
      return null;
    }

    return tenant;
  }

  /**
   * Obtener tenant para aislamiento lógico (tenant/product context)
   */
  async findTenantIsolationBySlug(slug: string): Promise<{
    id: string;
    slug: string;
    status: string;
    appType: string;
    productId: string | null;
  } | null> {
    const tenant = await prismaMain.tenant.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
        status: true,
        appType: true,
        productId: true,
      },
    });

    return tenant;
  }

  /**
   * Obtener tenant por userId
   */
  async findByUserId(userId: string): Promise<Tenant[]> {
    const tenants = await prismaMain.tenant.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return tenants as unknown as Tenant[];
  }

  /**
   * Listar tenants con filtros y paginación
   */
  async findMany(filters: TenantFilters): Promise<PaginatedResponse<Tenant>> {
    const { status, plan, appType, search, page: rawPage = 1, limit: rawLimit = 10 } = filters;

    // Asegurar que limit y page sean números (pueden venir como string desde query params)
    const page =
      typeof rawPage === "string"
        ? parseInt(rawPage, 10) || 1
        : typeof rawPage === "number"
          ? rawPage
          : 1;
    const limit =
      typeof rawLimit === "string"
        ? parseInt(rawLimit, 10) || 10
        : typeof rawLimit === "number"
          ? rawLimit
          : 10;

    // Validar que limit esté en un rango válido
    const numericLimit = limit > 0 && limit <= 100 ? limit : 10;

    const where: Record<string, unknown> = {};

    if (status) {
      where.status = status;
    }

    if (plan) {
      where.plan = plan;
    }

    if (appType) {
      where.appType = appType;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { slug: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    const [tenants, total] = await Promise.all([
      prismaMain.tenant.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * numericLimit,
        take: numericLimit,
      }),
      prismaMain.tenant.count({ where }),
    ]);

    const totalPages = Math.ceil(total / numericLimit);

    return {
      data: tenants as unknown as Tenant[],
      pagination: {
        page,
        limit: numericLimit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  /**
   * Actualizar tenant
   */
  async update(id: string, data: UpdateTenantDTO): Promise<Tenant> {
    const tenant = await prismaMain.tenant.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });

    return tenant as unknown as Tenant;
  }

  /**
   * Actualizar datos de aprovisionamiento
   */
  async updateProvisionData(
    id: string,
    data: {
      branchId: string;
      connectionUrl: string;
      status: TenantStatus;
      activatedAt?: Date;
    }
  ): Promise<Tenant> {
    const tenant = await prismaMain.tenant.update({
      where: { id },
      data: {
        branchId: data.branchId,
        connectionUrl: data.connectionUrl,
        status: data.status,
        activatedAt: data.activatedAt || new Date(),
        updatedAt: new Date(),
      },
    });

    return tenant as unknown as Tenant;
  }

  /**
   * Actualizar estado del tenant
   */
  async updateStatus(id: string, status: TenantStatus): Promise<Tenant> {
    const tenant = await prismaMain.tenant.update({
      where: { id },
      data: {
        status,
        updatedAt: new Date(),
      },
    });

    return tenant as unknown as Tenant;
  }

  /**
   * Actualizar último acceso
   */
  async updateLastAccess(id: string): Promise<void> {
    await prismaMain.tenant.update({
      where: { id },
      data: {
        lastAccessAt: new Date(),
      },
    });
  }

  /**
   * Eliminar tenant
   */
  async delete(id: string): Promise<void> {
    await prismaMain.tenant.delete({
      where: { id },
    });
  }

  /**
   * Contar tenants por estado
   */
  async countByStatus(): Promise<Record<TenantStatus, number>> {
    const counts = await prismaMain.tenant.groupBy({
      by: ["status"],
      _count: { id: true },
    });

    const result: Record<TenantStatus, number> = {
      PENDING: 0,
      ACTIVE: 0,
      SUSPENDED: 0,
      CANCELLED: 0,
    };

    for (const count of counts) {
      result[count.status as TenantStatus] = count._count.id;
    }

    return result;
  }

  /**
   * Contar tenants por tipo de aplicación
   */
  async countByAppType(): Promise<Record<string, number>> {
    const counts = await prismaMain.tenant.groupBy({
      by: ["appType"],
      _count: { id: true },
    });

    const result: Record<string, number> = {};

    for (const count of counts) {
      result[count.appType] = count._count.id;
    }

    return result;
  }

  /**
   * Obtener tenants que expiran pronto
   */
  async findExpiringTenants(daysAhead: number = 30): Promise<Tenant[]> {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + daysAhead);

    const tenants = await prismaMain.tenant.findMany({
      where: {
        status: "ACTIVE",
        expiresAt: {
          lte: futureDate,
          gte: new Date(),
        },
      },
      orderBy: { expiresAt: "asc" },
    });

    return tenants as unknown as Tenant[];
  }

  // ============================================
  // MÉTODOS PRIVADOS
  // ============================================

  /**
   * Generar slug desde nombre de empresa
   */
  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Remover acentos
      .replace(/[^a-z0-9]+/g, "") // Solo letras y números
      .slice(0, 30); // Máximo 30 caracteres
  }

  /**
   * Obtener máximo de usuarios según plan
   */
  private getMaxUsersByPlan(plan: TenantPlan): number {
    const limits: Record<TenantPlan, number> = {
      BASIC: 5,
      PRO: 15,
      ENTERPRISE: 999,
    };
    return limits[plan];
  }

  /**
   * Obtener máximo de órdenes según plan
   */
  private getMaxOrdenesByPlan(plan: TenantPlan): number {
    const limits: Record<TenantPlan, number> = {
      BASIC: 100,
      PRO: 500,
      ENTERPRISE: 99999,
    };
    return limits[plan];
  }
}

// Instancia singleton
export const tenantRepository = new TenantRepository();
