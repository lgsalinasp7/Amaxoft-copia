import { PrismaClient, DiscountType, UserRole, QuotationStatus } from "@prisma/client";

const prisma = new PrismaClient();

export interface CreateDiscountCodeData {
  code: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  validFrom: Date;
  validUntil: Date;
  usageLimit?: number;
  createdBy: string;
  authorizedBy: string;
  financialApproval?: string;
}

export interface UpdateDiscountCodeData {
  description?: string;
  validFrom?: Date;
  validUntil?: Date;
  usageLimit?: number;
  isActive?: boolean;
}

export interface DiscountCodeFilters {
  isActive?: boolean;
  validFrom?: Date;
  validUntil?: Date;
  createdBy?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface DiscountCodeListResponse {
  discountCodes: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DiscountCodeValidation {
  isValid: boolean;
  discountAmount: number;
  error?: string;
}

export class DiscountCodeService {
  // Crear código de descuento
  async createDiscountCode(data: CreateDiscountCodeData): Promise<any> {
    // Verificar que el código no exista
    const existingCode = await prisma.discountCode.findUnique({
      where: { code: data.code },
    });

    if (existingCode) {
      throw new Error("El código de descuento ya existe");
    }

    // Verificar permisos del creador
    const creator = await prisma.user.findUnique({
      where: { id: data.createdBy },
    });

    if (!creator || !["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"].includes(creator.role)) {
      throw new Error("No tienes permisos para crear códigos de descuento");
    }

    // Verificar permisos del autorizador
    const authorizer = await prisma.user.findUnique({
      where: { id: data.authorizedBy },
    });

    if (!authorizer || !["ADM1", "CEO1", "CEO2", "CEO3", "CEOM"].includes(authorizer.role)) {
      throw new Error("El autorizador no tiene permisos suficientes");
    }

    const discountCode = await prisma.discountCode.create({
      data: {
        code: data.code,
        description: data.description,
        discountType: data.discountType,
        discountValue: data.discountValue,
        validFrom: data.validFrom,
        validUntil: data.validUntil,
        usageLimit: data.usageLimit,
        isActive: true,
        createdBy: data.createdBy,
        authorizedBy: data.authorizedBy,
        authorizedAt: new Date(),
        financialApproval: data.financialApproval,
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            customId: true,
          },
        },
        authorizer: {
          select: {
            id: true,
            name: true,
            customId: true,
          },
        },
      },
    });

    return discountCode;
  }

  // Obtener código de descuento por ID
  async getDiscountCodeById(id: string): Promise<any | null> {
    const discountCode = await prisma.discountCode.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            customId: true,
          },
        },
        authorizer: {
          select: {
            id: true,
            name: true,
            customId: true,
          },
        },
        quotations: {
          include: {
            user: {
              select: {
                name: true,
                customId: true,
              },
            },
          },
        },
      },
    });

    return discountCode;
  }

  // Obtener código de descuento por código
  async getDiscountCodeByCode(code: string): Promise<any | null> {
    const discountCode = await prisma.discountCode.findUnique({
      where: { code },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            customId: true,
          },
        },
        authorizer: {
          select: {
            id: true,
            name: true,
            customId: true,
          },
        },
      },
    });

    return discountCode;
  }

  // Listar códigos de descuento
  async getDiscountCodes(filters: DiscountCodeFilters = {}): Promise<DiscountCodeListResponse> {
    const { isActive, validFrom, validUntil, createdBy, search, page = 1, limit = 10 } = filters;

    const skip = (page - 1) * limit;

    const where: any = {};

    if (isActive !== undefined) where.isActive = isActive;
    if (validFrom) where.validFrom = { gte: validFrom };
    if (validUntil) where.validUntil = { lte: validUntil };
    if (createdBy) where.createdBy = createdBy;
    if (search) {
      where.OR = [
        { code: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const [discountCodes, total] = await Promise.all([
      prisma.discountCode.findMany({
        where,
        include: {
          creator: {
            select: {
              id: true,
              name: true,
              customId: true,
            },
          },
          authorizer: {
            select: {
              id: true,
              name: true,
              customId: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.discountCode.count({ where }),
    ]);

    return {
      discountCodes,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Validar código de descuento
  async validateDiscountCode(code: string, subtotal: number): Promise<DiscountCodeValidation> {
    const discountCode = await this.getDiscountCodeByCode(code);

    if (!discountCode) {
      return {
        isValid: false,
        discountAmount: 0,
        error: "Código de descuento no encontrado",
      };
    }

    if (!discountCode.isActive) {
      return {
        isValid: false,
        discountAmount: 0,
        error: "Código de descuento inactivo",
      };
    }

    const now = new Date();
    if (now < discountCode.validFrom) {
      return {
        isValid: false,
        discountAmount: 0,
        error: "Código de descuento aún no es válido",
      };
    }

    if (now > discountCode.validUntil) {
      return {
        isValid: false,
        discountAmount: 0,
        error: "Código de descuento expirado",
      };
    }

    if (discountCode.usageLimit && discountCode.timesUsed >= discountCode.usageLimit) {
      return {
        isValid: false,
        discountAmount: 0,
        error: "Código de descuento agotado",
      };
    }

    // Calcular descuento
    let discountAmount = 0;
    if (discountCode.discountType === "PERCENTAGE") {
      discountAmount = subtotal * (Number(discountCode.discountValue) / 100);
    } else {
      discountAmount = Number(discountCode.discountValue);
    }

    // El descuento no puede ser mayor al subtotal
    if (discountAmount > subtotal) {
      discountAmount = subtotal;
    }

    return {
      isValid: true,
      discountAmount,
    };
  }

  // Aplicar código de descuento a cotización
  async applyDiscountCode(quotationId: string, code: string): Promise<any> {
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        quotationItems: true,
      },
    });

    if (!quotation) {
      throw new Error("Cotización no encontrada");
    }

    if (quotation.status !== QuotationStatus.OPEN) {
      throw new Error("Solo se pueden aplicar códigos a cotizaciones abiertas");
    }

    // Validar código
    const validation = await this.validateDiscountCode(code, Number(quotation.subtotal));

    if (!validation.isValid) {
      throw new Error(validation.error);
    }

    // Actualizar cotización con el código de descuento
    const updatedQuotation = await prisma.quotation.update({
      where: { id: quotationId },
      data: {
        discountCodeId: (await this.getDiscountCodeByCode(code))?.id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            customId: true,
            email: true,
          },
        },
        membership: true,
        contractPlan: true,
        discountCode: true,
        quotationItems: {
          include: {
            product: true,
          },
        },
      },
    });

    return updatedQuotation;
  }

  // Incrementar uso del código
  async incrementUsage(codeId: string): Promise<void> {
    await prisma.discountCode.update({
      where: { id: codeId },
      data: {
        timesUsed: {
          increment: 1,
        },
      },
    });
  }

  // Actualizar código de descuento
  async updateDiscountCode(
    id: string,
    data: UpdateDiscountCodeData,
    updatedBy: string
  ): Promise<any> {
    const discountCode = await prisma.discountCode.findUnique({
      where: { id },
    });

    if (!discountCode) {
      throw new Error("Código de descuento no encontrado");
    }

    // Verificar permisos
    const user = await prisma.user.findUnique({
      where: { id: updatedBy },
    });

    if (!user || !["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role)) {
      throw new Error("No tienes permisos para actualizar códigos de descuento");
    }

    const updatedDiscountCode = await prisma.discountCode.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            customId: true,
          },
        },
        authorizer: {
          select: {
            id: true,
            name: true,
            customId: true,
          },
        },
      },
    });

    return updatedDiscountCode;
  }

  // Desactivar código de descuento
  async deactivateDiscountCode(id: string, deactivatedBy: string): Promise<any> {
    const discountCode = await prisma.discountCode.findUnique({
      where: { id },
    });

    if (!discountCode) {
      throw new Error("Código de descuento no encontrado");
    }

    // Verificar permisos
    const user = await prisma.user.findUnique({
      where: { id: deactivatedBy },
    });

    if (!user || !["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role)) {
      throw new Error("No tienes permisos para desactivar códigos de descuento");
    }

    const updatedDiscountCode = await prisma.discountCode.update({
      where: { id },
      data: {
        isActive: false,
        updatedAt: new Date(),
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            customId: true,
          },
        },
        authorizer: {
          select: {
            id: true,
            name: true,
            customId: true,
          },
        },
      },
    });

    return updatedDiscountCode;
  }

  // Obtener uso del código
  async getDiscountCodeUsage(id: string) {
    const discountCode = await prisma.discountCode.findUnique({
      where: { id },
      include: {
        quotations: {
          include: {
            user: {
              select: {
                name: true,
                customId: true,
                email: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!discountCode) {
      throw new Error("Código de descuento no encontrado");
    }

    return {
      code: discountCode.code,
      timesUsed: discountCode.timesUsed,
      usageLimit: discountCode.usageLimit,
      remainingUses: discountCode.usageLimit
        ? discountCode.usageLimit - discountCode.timesUsed
        : null,
      quotations: discountCode.quotations,
    };
  }

  // Obtener estadísticas de códigos de descuento
  async getDiscountCodeStats() {
    const [totalCodes, activeCodes, expiredCodes, codesByType, totalDiscountGiven] =
      await Promise.all([
        prisma.discountCode.count(),
        prisma.discountCode.count({
          where: {
            isActive: true,
            validFrom: { lte: new Date() },
            validUntil: { gte: new Date() },
          },
        }),
        prisma.discountCode.count({
          where: {
            validUntil: { lt: new Date() },
          },
        }),
        prisma.discountCode.groupBy({
          by: ["discountType"],
          _count: { discountType: true },
        }),
        prisma.discountCode.aggregate({
          _sum: { discountValue: true },
        }),
      ]);

    return {
      totalCodes,
      activeCodes,
      expiredCodes,
      inactiveCodes: totalCodes - activeCodes - expiredCodes,
      codesByType: codesByType.reduce(
        (acc, item) => {
          acc[item.discountType] = item._count.discountType;
          return acc;
        },
        {} as Record<string, number>
      ),
      totalDiscountGiven: Number(totalDiscountGiven._sum.discountValue || 0),
    };
  }

  // Eliminar código de descuento
  async deleteDiscountCode(id: string, deletedBy: string): Promise<void> {
    const discountCode = await prisma.discountCode.findUnique({
      where: { id },
    });

    if (!discountCode) {
      throw new Error("Código de descuento no encontrado");
    }

    // Verificar permisos
    const user = await prisma.user.findUnique({
      where: { id: deletedBy },
    });

    if (!user || !["ADM1", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role)) {
      throw new Error("No tienes permisos para eliminar códigos de descuento");
    }

    // Verificar que no esté en uso
    const quotationsUsingCode = await prisma.quotation.count({
      where: { discountCodeId: id },
    });

    if (quotationsUsingCode > 0) {
      throw new Error("No se puede eliminar un código de descuento que está en uso");
    }

    await prisma.discountCode.delete({
      where: { id },
    });
  }

  // Buscar códigos de descuento
  async searchDiscountCodes(query: string, limit: number = 10): Promise<any[]> {
    const discountCodes = await prisma.discountCode.findMany({
      where: {
        OR: [
          { code: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
        ],
        isActive: true,
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            customId: true,
          },
        },
        authorizer: {
          select: {
            id: true,
            name: true,
            customId: true,
          },
        },
      },
      take: limit,
      orderBy: { createdAt: "desc" },
    });

    return discountCodes;
  }
}

export const discountCodeService = new DiscountCodeService();
