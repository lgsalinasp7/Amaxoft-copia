import { PrismaClient, QuotationStatus, UserRole } from "@prisma/client";
import { ExtendedUser } from "@/types/auth-extended";
import { EmailService } from "./emailService";
import { logger } from "@/lib/logger";
import { ValidationError } from "@/lib/errors";

const prisma = new PrismaClient();

export interface CreateQuotationData {
  userId: string | null; // null para cotizaciones temporales
  membershipId?: string | null;
  contractPlanId?: string | null;
  products: {
    productId: string;
    quantity: number;
    unitPrice: number;
  }[];
  services?: {
    serviceId: string;
    quantity: number;
    unitPrice: number;
  }[];
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientCompany?: string;
  discountCodeId?: string;
  temporaryEmail?: string | null; // Para cotizaciones temporales
  temporaryPhone?: string | null; // Para cotizaciones temporales
}

export interface UpdateQuotationData {
  status?: QuotationStatus;
  dismissalReason?: string;
  discountCodeId?: string;
}

export interface QuotationFilters {
  userId?: string;
  status?: QuotationStatus;
  membershipId?: string;
  contractPlanId?: string;
  advisorId?: string;
  search?: string;
  dateFrom?: Date;
  dateTo?: Date;
  page?: number;
  limit?: number;
}

export interface QuotationListResponse {
  quotations: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface QuotationPricing {
  subtotal: number;
  subtotalProducts: number;
  subtotalServices: number;
  membershipPrice: number;
  membershipDiscount: number;
  contractDiscount: number;
  totalDiscount: number;
  finalTotal: number;
  totalBaseImpuesto: number;
  taxes: number;
  subtotalWithTaxes: number;
  grandTotal: number;
}

export class QuotationService {
  // Generar número consecutivo de cotización
  async generateConsecutiveNumber(): Promise<string> {
    const lastQuotation = await prisma.quotation.findFirst({
      orderBy: { consecutiveNumber: "desc" },
    });

    let nextNumber = 1;
    if (lastQuotation) {
      const lastNumber = parseInt(lastQuotation.consecutiveNumber.split("-")[1]);
      nextNumber = lastNumber + 1;
    }

    return `COT-${nextNumber.toString().padStart(6, "0")}`;
  }

  // Calcular precios de cotización
  async calculatePricing(
    products: { productId: string; quantity: number; unitPrice: number }[],
    membershipId?: string | null,
    contractPlanId?: string | null,
    discountCodeId?: string,
    services?: { serviceId: string; quantity: number; unitPrice: number }[]
  ): Promise<QuotationPricing> {
    const servicesList = services || [];
    logger.debug(
      {
        membershipId: membershipId || null,
        contractPlanId: contractPlanId || null,
        productsCount: products.length,
        servicesCount: servicesList.length,
      },
      "Starting pricing calculation"
    );

    // Calcular subtotal de productos
    const productSubtotal = products.reduce(
      (sum, product) => sum + product.unitPrice * product.quantity,
      0
    );

    // Calcular subtotal de servicios
    const serviceSubtotal = servicesList.reduce(
      (sum, service) => sum + service.unitPrice * service.quantity,
      0
    );

    // Subtotal total (productos + servicios)
    const subtotal = productSubtotal + serviceSubtotal;

    // Si no hay membresía, calcular solo precios sin descuentos
    if (!membershipId) {
      logger.debug({}, "Calculating prices without membership (no discounts)");

      // Sin descuentos
      const membershipDiscount = 0;
      const contractDiscount = 0;
      const totalDiscount = 0;
      const finalTotal = subtotal;
      const totalBaseImpuesto = finalTotal;

      // Calcular impuestos (IVA 19%) sobre productos + servicios
      const taxRate = 0.19;
      const taxes = finalTotal * taxRate;
      const subtotalWithTaxes = finalTotal + taxes;

      // Gran total (productos + servicios con IVA)
      const grandTotal = subtotalWithTaxes;

      return {
        subtotal,
        subtotalProducts: productSubtotal,
        subtotalServices: serviceSubtotal,
        membershipPrice: 0,
        membershipDiscount,
        contractDiscount,
        totalDiscount,
        finalTotal,
        totalBaseImpuesto,
        taxes,
        subtotalWithTaxes,
        grandTotal,
      };
    }

    // Flujo con membresía (comportamiento original)
    // Buscar plan de contrato: primero por ID, si no se encuentra y el ID parece ser hardcodeado (empieza con "plan-"),
    // intentar buscar por nombre basado en la duración
    let contractPlan = null;
    if (contractPlanId) {
      // Intentar buscar por ID primero
      contractPlan = await prisma.contractPlan.findUnique({ where: { id: contractPlanId } });

      // Si no se encuentra y el ID parece ser hardcodeado, buscar por nombre basado en la duración
      if (!contractPlan && contractPlanId.startsWith("plan-")) {
        // Los planes en el frontend tienen IDs hardcodeados pero nombres diferentes
        // Buscar por duración que es más confiable
        const durationMap: Record<string, number> = {
          "plan-1": 3, // Plan 1 = 3 meses
          "plan-2": 6, // Plan 2 = 6 meses
          "plan-3": 12, // Plan 3 = 12 meses
          "plan-4": 24, // Plan 4 = 24 meses
        };

        const duration = durationMap[contractPlanId];
        if (duration) {
          // Buscar por duración (más confiable que el nombre)
          contractPlan = await prisma.contractPlan.findFirst({
            where: {
              duration: duration,
              isActive: true,
            },
          });
        }
      }
    }

    const membership = await prisma.membership.findUnique({ where: { id: membershipId } });

    logger.debug(
      {
        membershipFound: !!membership,
        membershipName: membership?.name,
        contractPlanFound: !!contractPlan,
        contractPlanName: contractPlan?.name,
      },
      "Membership and contract plan lookup completed"
    );

    if (!membership) {
      logger.error({ membershipId }, "Membership not found");
      throw new Error(
        "Membresía no encontrada. Por favor recarga la página (F5) y vuelve a seleccionar la membresía."
      );
    }

    if (membershipId && !contractPlan) {
      logger.error(
        { membershipId, contractPlanId },
        "Contract plan not found (required when membership exists)"
      );
      throw new ValidationError(
        "Se requiere un plan de contrato cuando hay una membresía seleccionada"
      );
    }

    // Calcular descuentos: membresía sobre membresía, plan sobre productos + servicios
    const membershipDiscount = Number(membership.price) * (membership.discount / 100);
    const contractDiscount = contractPlan ? subtotal * (contractPlan.discount / 100) : 0;

    // Descuento por código (si aplica)
    let codeDiscount = 0;
    if (discountCodeId) {
      const discountCode = await prisma.discountCode.findUnique({
        where: { id: discountCodeId },
      });

      if (
        discountCode &&
        discountCode.isActive &&
        discountCode.validFrom <= new Date() &&
        discountCode.validUntil >= new Date()
      ) {
        if (discountCode.discountType === "PERCENTAGE") {
          codeDiscount = subtotal * (Number(discountCode.discountValue) / 100);
        } else {
          codeDiscount = Number(discountCode.discountValue);
        }
      }
    }

    const totalDiscount = membershipDiscount + contractDiscount + codeDiscount;
    // finalTotal es productos + servicios después de descuentos del plan (no incluye descuento de membresía)
    const finalTotal = subtotal - contractDiscount - codeDiscount;

    // Calcular impuestos (IVA 19%) sobre membresía con descuento + productos + servicios con descuentos
    const taxRate = 0.19;
    const membershipPrice = Number(membership.price);
    const membershipWithDiscount = membershipPrice - membershipDiscount;
    const totalBaseImpuesto = membershipWithDiscount + finalTotal; // Membresía con descuento + (productos + servicios) con descuentos del plan
    const taxes = totalBaseImpuesto * taxRate;
    const subtotalWithTaxes = totalBaseImpuesto + taxes;

    // Gran total (ya incluye membresía)
    const grandTotal = subtotalWithTaxes;

    return {
      subtotal,
      subtotalProducts: productSubtotal,
      subtotalServices: serviceSubtotal,
      membershipPrice,
      membershipDiscount,
      contractDiscount,
      totalDiscount,
      finalTotal,
      totalBaseImpuesto,
      taxes,
      subtotalWithTaxes,
      grandTotal,
    };
  }

  // Crear cotización
  async createQuotation(data: CreateQuotationData): Promise<any> {
    logger.debug(
      {
        userId: data.userId,
        membershipId: data.membershipId,
        contractPlanId: data.contractPlanId,
        productsCount: data.products.length,
      },
      "Starting quotation creation"
    );

    // Resolver el ID real del plan de contrato si es necesario
    let realContractPlanId = data.contractPlanId;
    if (data.contractPlanId && data.contractPlanId.startsWith("plan-")) {
      // Buscar el plan real por duración
      const durationMap: Record<string, number> = {
        "plan-1": 3,
        "plan-2": 6,
        "plan-3": 12,
        "plan-4": 24,
      };

      const duration = durationMap[data.contractPlanId];
      if (duration) {
        const realPlan = await prisma.contractPlan.findFirst({
          where: {
            duration: duration,
            isActive: true,
          },
        });

        if (realPlan) {
          realContractPlanId = realPlan.id;
          logger.debug(
            { originalId: data.contractPlanId, realId: realContractPlanId, duration },
            "Contract plan ID resolved"
          );
        }
      }
    }

    const consecutiveNumber = await this.generateConsecutiveNumber();
    logger.debug({ consecutiveNumber }, "Consecutive number generated");

    const pricing = await this.calculatePricing(
      data.products,
      data.membershipId || null,
      realContractPlanId || null,
      data.discountCodeId,
      data.services || []
    );
    logger.debug(
      { grandTotal: pricing.grandTotal, finalTotal: pricing.finalTotal },
      "Pricing calculated"
    );

    const validity = new Date();
    validity.setDate(validity.getDate() + 30); // 30 días de validez

    const quotation = await prisma.quotation.create({
      data: {
        userId: data.userId,
        membershipId: data.membershipId || null,
        contractPlanId: realContractPlanId || null,
        subtotal: pricing.subtotal,
        subtotalProducts: pricing.subtotalProducts,
        subtotalServices: pricing.subtotalServices,
        membershipPrice: pricing.membershipPrice,
        membershipDiscount: pricing.membershipDiscount,
        contractDiscount: pricing.contractDiscount,
        totalDiscount: pricing.totalDiscount,
        finalTotal: pricing.finalTotal,
        totalBaseImpuesto: pricing.totalBaseImpuesto,
        taxAmount: pricing.taxes,
        grandTotal: pricing.grandTotal,
        status: QuotationStatus.OPEN,
        validity,
        clientName: data.clientName,
        clientEmail: data.clientEmail,
        clientPhone: data.clientPhone,
        clientCompany: data.clientCompany || "",
        consecutiveNumber,
        discountCodeId: data.discountCodeId,
        temporaryEmail: data.temporaryEmail || null,
        temporaryPhone: data.temporaryPhone || null,
        quotationItems: {
          create: data.products.map((product) => ({
            productId: product.productId,
            quantity: product.quantity,
            unitPrice: product.unitPrice,
            totalPrice: product.unitPrice * product.quantity,
          })),
        },
        // Crear items de servicios si hay
        quotationServiceItems:
          data.services && data.services.length > 0
            ? {
                create: data.services.map((service) => ({
                  serviceId: service.serviceId,
                  quantity: service.quantity,
                  unitPrice: service.unitPrice,
                  totalPrice: service.unitPrice * service.quantity,
                })),
              }
            : undefined,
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
        quotationServiceItems: {
          include: {
            service: true,
          },
        },
      },
    });

    // Crear historial de estado
    await prisma.quotationStatusHistory.create({
      data: {
        quotationId: quotation.id,
        status: QuotationStatus.OPEN,
        changedBy: data.userId || "system",
        reason: "Cotización creada",
      },
    });

    // Nota: El email de bienvenida con cotización se envía desde el registro de usuario
    // No se envía email de "Cotización Creada" para evitar duplicación de correos

    return quotation;
  }

  // Obtener cotización por ID
  async getQuotationById(id: string): Promise<any | null> {
    const quotation = await prisma.quotation.findUnique({
      where: { id },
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
        quotationServiceItems: {
          include: {
            service: true,
          },
        },
        statusHistory: {
          include: {
            quotation: {
              select: {
                user: {
                  select: {
                    name: true,
                    customId: true,
                  },
                },
              },
            },
          },
          orderBy: { changedAt: "desc" },
        },
        advisorQuotations: {
          include: {
            advisor: {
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
        },
      },
    });

    return quotation;
  }

  // Listar cotizaciones con filtros
  async getQuotations(filters: QuotationFilters = {}, user?: any): Promise<QuotationListResponse> {
    const {
      userId,
      status,
      membershipId,
      contractPlanId,
      advisorId,
      search,
      dateFrom,
      dateTo,
      page = 1,
      limit = 10,
    } = filters;

    const skip = (page - 1) * limit;

    const where: any = {};

    // Construir condiciones base
    const baseConditions: any[] = [];

    if (userId) baseConditions.push({ userId });
    if (status) baseConditions.push({ status });
    if (membershipId) baseConditions.push({ membershipId });
    if (contractPlanId) baseConditions.push({ contractPlanId });
    if (dateFrom || dateTo) {
      const dateCondition: any = {};
      if (dateFrom) dateCondition.gte = dateFrom;
      if (dateTo) dateCondition.lte = dateTo;
      baseConditions.push({ createdAt: dateCondition });
    }

    // Manejar búsqueda
    if (search) {
      baseConditions.push({
        OR: [
          { consecutiveNumber: { contains: search, mode: "insensitive" } },
          { clientName: { contains: search, mode: "insensitive" } },
          { clientEmail: { contains: search, mode: "insensitive" } },
          { clientCompany: { contains: search, mode: "insensitive" } },
        ],
      });
    }

    // Si es un asesor y tiene advisorId en filtros, mostrar sus asignadas + disponibles
    if (advisorId && user && ["ASIN", "ASEX"].includes(user.role)) {
      // Los asesores ven: sus cotizaciones asignadas + cotizaciones OPEN disponibles
      const advisorConditions = [
        {
          AND: [
            ...baseConditions,
            {
              advisorQuotations: {
                some: {
                  advisorId,
                },
              },
            },
          ],
        },
        {
          AND: [
            ...baseConditions,
            {
              status: QuotationStatus.OPEN,
              advisorQuotations: {
                none: {}, // Sin asignar
              },
            },
          ],
        },
      ];
      where.OR = advisorConditions;
    } else {
      // Para otros roles (admin, clientes), aplicar filtros normalmente
      Object.assign(where, ...baseConditions);

      if (advisorId) {
        where.advisorQuotations = {
          some: {
            advisorId,
          },
        };
      }
    }

    const [quotations, total] = await Promise.all([
      prisma.quotation.findMany({
        where,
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
          quotationServiceItems: {
            include: {
              service: true,
            },
          },
          advisorQuotations: {
            include: {
              advisor: {
                include: {
                  user: {
                    select: {
                      id: true,
                      name: true,
                      customId: true,
                    },
                  },
                },
              },
            },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.quotation.count({ where }),
    ]);

    return {
      quotations,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Actualizar cotización
  async updateQuotation(id: string, data: UpdateQuotationData, updatedBy: string): Promise<any> {
    const quotation = await prisma.quotation.findUnique({
      where: { id },
      include: {
        quotationItems: true,
      },
    });

    if (!quotation) {
      throw new Error("Cotización no encontrada");
    }

    // Si se está cerrando la cotización, verificar permisos
    if (data.status === QuotationStatus.CLOSED && quotation.status !== QuotationStatus.CLOSED) {
      // Solo administradores pueden cerrar cotizaciones
      const user = await prisma.user.findUnique({
        where: { id: updatedBy },
      });

      if (!user || !["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role)) {
        throw new Error("No tienes permisos para cerrar cotizaciones");
      }
    }

    const updatedQuotation = await prisma.quotation.update({
      where: { id },
      data: {
        ...data,
        ...(data.discountCodeId && {
          // Recalcular precios si se cambia el código de descuento
          ...(await this.recalculatePricing(id, data.discountCodeId)),
        }),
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

    // Crear historial de estado si cambió el estado
    if (data.status && data.status !== quotation.status) {
      await prisma.quotationStatusHistory.create({
        data: {
          quotationId: id,
          status: data.status,
          changedBy: updatedBy,
          reason: data.dismissalReason || `Estado cambiado a ${data.status}`,
        },
      });
    }

    return updatedQuotation;
  }

  // Reabrir cotización (requiere autorización)
  async reopenQuotation(id: string, reopenedBy: string, reason: string): Promise<any> {
    const quotation = await prisma.quotation.findUnique({
      where: { id },
    });

    if (!quotation) {
      throw new Error("Cotización no encontrada");
    }

    if (quotation.status !== QuotationStatus.CLOSED) {
      throw new Error("Solo se pueden reabrir cotizaciones cerradas");
    }

    // Verificar permisos (solo ADM1+)
    const user = await prisma.user.findUnique({
      where: { id: reopenedBy },
    });

    if (!user || !["ADM1", "CEO1", "CEO2", "CEO3", "CEOM"].includes(user.role)) {
      throw new Error("No tienes permisos para reabrir cotizaciones");
    }

    const updatedQuotation = await prisma.quotation.update({
      where: { id },
      data: {
        status: QuotationStatus.OPEN,
        reopenedBy,
        reopenedAt: new Date(),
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

    // Crear historial de estado
    await prisma.quotationStatusHistory.create({
      data: {
        quotationId: id,
        status: QuotationStatus.OPEN,
        changedBy: reopenedBy,
        reason: `Reabierta: ${reason}`,
      },
    });

    return updatedQuotation;
  }

  // Autorizar cotización
  async authorizeQuotation(id: string, authorizedBy: string): Promise<any> {
    const quotation = await prisma.quotation.findUnique({
      where: { id },
    });

    if (!quotation) {
      throw new Error("Cotización no encontrada");
    }

    if (quotation.status !== QuotationStatus.PENDING_AUTHORIZATION) {
      throw new Error("La cotización no está pendiente de autorización");
    }

    const updatedQuotation = await prisma.quotation.update({
      where: { id },
      data: {
        status: QuotationStatus.AUTHORIZED,
        authorizedBy,
        authorizedAt: new Date(),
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

    // Crear historial de estado
    await prisma.quotationStatusHistory.create({
      data: {
        quotationId: id,
        status: QuotationStatus.AUTHORIZED,
        changedBy: authorizedBy,
        reason: "Cotización autorizada",
      },
    });

    return updatedQuotation;
  }

  // Marcar como pagada
  async markAsPaid(id: string, paidBy: string): Promise<any> {
    const quotation = await prisma.quotation.findUnique({
      where: { id },
    });

    if (!quotation) {
      throw new Error("Cotización no encontrada");
    }

    const updatedQuotation = await prisma.quotation.update({
      where: { id },
      data: {
        status: QuotationStatus.PAID,
        paidAt: new Date(),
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

    // Crear historial de estado
    await prisma.quotationStatusHistory.create({
      data: {
        quotationId: id,
        status: QuotationStatus.PAID,
        changedBy: paidBy,
        reason: "Cotización marcada como pagada",
      },
    });

    return updatedQuotation;
  }

  // Obtener historial de estados
  async getQuotationHistory(id: string) {
    return await prisma.quotationStatusHistory.findMany({
      where: { quotationId: id },
      include: {
        quotation: {
          select: {
            user: {
              select: {
                name: true,
                customId: true,
              },
            },
          },
        },
      },
      orderBy: { changedAt: "desc" },
    });
  }

  // Recalcular precios
  private async recalculatePricing(
    quotationId: string,
    discountCodeId?: string
  ): Promise<Partial<any>> {
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        quotationItems: true,
        quotationServiceItems: true,
      },
    });

    if (!quotation) {
      throw new Error("Cotización no encontrada");
    }

    const products = quotation.quotationItems.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
    }));

    const services = quotation.quotationServiceItems.map((item) => ({
      serviceId: item.serviceId,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
    }));

    const pricing = await this.calculatePricing(
      products,
      quotation.membershipId,
      quotation.contractPlanId,
      discountCodeId,
      services
    );

    return {
      subtotal: pricing.subtotal,
      membershipDiscount: pricing.membershipDiscount,
      contractDiscount: pricing.contractDiscount,
      totalDiscount: pricing.totalDiscount,
      finalTotal: pricing.finalTotal,
    };
  }

  // Obtener estadísticas de cotizaciones
  async getQuotationStats() {
    const [totalQuotations, quotationsByStatus, quotationsByMonth, totalValue, averageValue] =
      await Promise.all([
        prisma.quotation.count(),
        prisma.quotation.groupBy({
          by: ["status"],
          _count: { status: true },
        }),
        prisma.quotation.groupBy({
          by: ["createdAt"],
          _count: { createdAt: true },
          _sum: { finalTotal: true },
          where: {
            createdAt: {
              gte: new Date(new Date().getFullYear(), new Date().getMonth() - 11, 1),
            },
          },
        }),
        prisma.quotation.aggregate({
          _sum: { finalTotal: true },
        }),
        prisma.quotation.aggregate({
          _avg: { finalTotal: true },
        }),
      ]);

    return {
      totalQuotations,
      quotationsByStatus: quotationsByStatus.reduce(
        (acc, item) => {
          acc[item.status] = item._count.status;
          return acc;
        },
        {} as Record<string, number>
      ),
      quotationsByMonth,
      totalValue: Number(totalValue._sum.finalTotal || 0),
      averageValue: Number(averageValue._avg.finalTotal || 0),
    };
  }

  // Eliminar cotización
  async deleteQuotation(id: string, deletedBy: string): Promise<void> {
    const quotation = await prisma.quotation.findUnique({
      where: { id },
    });

    if (!quotation) {
      throw new Error("Cotización no encontrada");
    }

    // Solo se pueden eliminar cotizaciones abiertas
    if (quotation.status !== QuotationStatus.OPEN) {
      throw new Error("Solo se pueden eliminar cotizaciones abiertas");
    }

    await prisma.quotation.delete({
      where: { id },
    });
  }
}

export const quotationService = new QuotationService();
