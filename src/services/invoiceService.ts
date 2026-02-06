import { InvoiceStatus } from "@prisma/client";
import { dianMock, DIANInvoiceData } from "./mocks/dianMock";
import { prisma } from "@/lib/prisma";

export interface CreateInvoiceData {
  orderId?: string;
  paymentId?: string;
  userId: string;
  customer: {
    identificationType: string;
    identificationNumber: string;
    name: string;
    email: string;
    address: string;
    city: string;
    department: string;
    phone?: string;
  };
  items: Array<{
    productId?: string;
    description: string;
    quantity: number;
    unitPrice: number;
    taxPercentage: number;
  }>;
  subtotal: number;
  taxAmount: number;
  total: number;
  notes?: string;
}

export interface InvoiceFilters {
  userId?: string;
  status?: InvoiceStatus;
  dateFrom?: Date;
  dateTo?: Date;
  search?: string;
  page?: number;
  limit?: number;
}

export interface InvoiceListResponse {
  invoices: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UpdateInvoiceData {
  status?: InvoiceStatus;
  notes?: string;
  customer?: {
    identificationType?: string;
    identificationNumber?: string;
    name?: string;
    email?: string;
    address?: string;
    city?: string;
    department?: string;
    phone?: string;
  };
}

export class InvoiceService {
  // Generar número consecutivo de factura
  async generateConsecutiveNumber(): Promise<number> {
    const lastInvoice = await prisma.electronicInvoice.findFirst({
      orderBy: { consecutiveNumber: "desc" },
    });

    return lastInvoice ? lastInvoice.consecutiveNumber + 1 : 1;
  }

  // Generar número de factura
  async generateInvoiceNumber(): Promise<string> {
    const consecutiveNumber = await this.generateConsecutiveNumber();
    return `FE-${consecutiveNumber.toString().padStart(6, "0")}`;
  }

  // Crear factura electrónica
  async createInvoice(data: CreateInvoiceData): Promise<any> {
    const invoiceNumber = await this.generateInvoiceNumber();
    const consecutiveNumber = await this.generateConsecutiveNumber();
    const issueDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30); // 30 días para pago

    // Crear datos para DIAN
    const dianData: DIANInvoiceData = {
      invoiceNumber,
      consecutiveNumber,
      issueDate,
      dueDate,
      customer: data.customer,
      items: data.items.map((item) => ({
        id: item.productId || `item-${Date.now()}-${Math.random()}`,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        taxPercentage: item.taxPercentage,
      })),
      subtotal: data.subtotal,
      taxAmount: data.taxAmount,
      total: data.total,
      notes: data.notes,
    };

    // Validar con DIAN (mock)
    const dianResponse = await dianMock.validateInvoice(dianData);

    // Crear factura en base de datos
    const invoice = await prisma.electronicInvoice.create({
      data: {
        invoiceNumber,
        consecutiveNumber,
        cufe: dianResponse.cufe,
        qrCode: dianResponse.qrCode,
        issueDate,
        dueDate,
        orderId: data.orderId,
        paymentId: data.paymentId,
        userId: data.userId,
        lineExtensionAmount: data.subtotal,
        taxExclusiveAmount: data.subtotal,
        taxInclusiveAmount: data.total,
        payableAmount: data.total,
        xmlContent: dianResponse.xml,
        status: this.mapDIANStatus(dianResponse.statusCode),
        dianStatus: dianResponse.statusCode,
        dianResponse: dianResponse.dianResponse,
        dianProcessedAt: new Date(),
        notes: data.notes,
        invoiceLines: {
          create: data.items.map((item, index) => ({
            lineNumber: index + 1,
            productId: item.productId,
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            lineExtensionAmount: item.quantity * item.unitPrice,
            taxAmount: (item.quantity * item.unitPrice * item.taxPercentage) / 100,
            taxPercentage: item.taxPercentage,
          })),
        },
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
        order: {
          include: {
            user: {
              select: {
                name: true,
                customId: true,
              },
            },
          },
        },
        payment: {
          include: {
            order: {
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
        invoiceLines: {
          include: {
            product: true,
          },
        },
      },
    });

    return invoice;
  }

  // Obtener factura por ID
  async getInvoiceById(id: string): Promise<any | null> {
    const invoice = await prisma.electronicInvoice.findUnique({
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
        order: {
          include: {
            user: {
              select: {
                name: true,
                customId: true,
              },
            },
          },
        },
        payment: {
          include: {
            order: {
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
        invoiceLines: {
          include: {
            product: true,
          },
        },
      },
    });

    return invoice;
  }

  // Listar facturas con filtros
  async getInvoices(filters: InvoiceFilters = {}): Promise<InvoiceListResponse> {
    const {
      userId,
      status,
      dateFrom,
      dateTo,
      search,
      page: rawPage = 1,
      limit: rawLimit = 10,
    } = filters;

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
    const skip = (page - 1) * numericLimit;

    const where: any = {};

    if (userId) where.userId = userId;
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search, mode: "insensitive" } },
        { cufe: { contains: search, mode: "insensitive" } },
      ];
    }
    if (dateFrom || dateTo) {
      where.issueDate = {};
      if (dateFrom) where.issueDate.gte = dateFrom;
      if (dateTo) where.issueDate.lte = dateTo;
    }

    const [invoices, total] = await Promise.all([
      prisma.electronicInvoice.findMany({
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
          order: {
            include: {
              user: {
                select: {
                  name: true,
                  customId: true,
                },
              },
            },
          },
          payment: {
            include: {
              order: {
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
        skip,
        take: numericLimit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.electronicInvoice.count({ where }),
    ]);

    return {
      invoices,
      total,
      page,
      limit: numericLimit,
      totalPages: Math.ceil(total / numericLimit),
    };
  }

  // Validar factura con DIAN
  async validateWithDIAN(invoiceId: string): Promise<any> {
    const invoice = await prisma.electronicInvoice.findUnique({
      where: { id: invoiceId },
      include: {
        invoiceLines: true,
      },
    });

    if (!invoice) {
      throw new Error("Factura no encontrada");
    }

    // Crear datos para revalidación
    const dianData: DIANInvoiceData = {
      invoiceNumber: invoice.invoiceNumber,
      consecutiveNumber: invoice.consecutiveNumber,
      issueDate: invoice.issueDate,
      dueDate: invoice.dueDate,
      customer: {
        identificationType: "CC", // Se obtendría del usuario
        identificationNumber: "12345678", // Se obtendría del usuario
        name: "Cliente", // Se obtendría del usuario
        email: "cliente@email.com", // Se obtendría del usuario
        address: "Dirección", // Se obtendría del usuario
        city: "Ciudad", // Se obtendría del usuario
        department: "Departamento", // Se obtendría del usuario
      },
      items: invoice.invoiceLines.map((line) => ({
        id: line.productId || line.id,
        description: line.description,
        quantity: Number(line.quantity),
        unitPrice: Number(line.unitPrice),
        taxPercentage: Number(line.taxPercentage),
      })),
      subtotal: Number(invoice.lineExtensionAmount),
      taxAmount: Number(invoice.taxInclusiveAmount) - Number(invoice.taxExclusiveAmount),
      total: Number(invoice.payableAmount),
    };

    // Revalidar con DIAN
    const dianResponse = await dianMock.validateInvoice(dianData);

    // Actualizar factura
    const updatedInvoice = await prisma.electronicInvoice.update({
      where: { id: invoiceId },
      data: {
        status: this.mapDIANStatus(dianResponse.statusCode),
        dianStatus: dianResponse.statusCode,
        dianResponse: dianResponse.dianResponse,
        dianProcessedAt: new Date(),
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
        order: {
          include: {
            user: {
              select: {
                name: true,
                customId: true,
              },
            },
          },
        },
        payment: {
          include: {
            order: {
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
        invoiceLines: {
          include: {
            product: true,
          },
        },
      },
    });

    return updatedInvoice;
  }

  // Obtener XML de factura
  async getInvoiceXML(invoiceId: string): Promise<string | null> {
    const invoice = await prisma.electronicInvoice.findUnique({
      where: { id: invoiceId },
      select: { xmlContent: true },
    });

    return invoice?.xmlContent || null;
  }

  // Obtener QR Code de factura
  async getInvoiceQRCode(invoiceId: string): Promise<string | null> {
    const invoice = await prisma.electronicInvoice.findUnique({
      where: { id: invoiceId },
      select: { qrCode: true },
    });

    return invoice?.qrCode || null;
  }

  // Enviar factura por email
  async sendInvoiceByEmail(
    invoiceId: string,
    recipientEmail?: string
  ): Promise<{ success: boolean; message: string }> {
    const invoice = await this.getInvoiceById(invoiceId);

    if (!invoice) {
      throw new Error("Factura no encontrada");
    }

    if (invoice.status !== InvoiceStatus.APPROVED) {
      throw new Error("Solo se pueden enviar facturas aprobadas");
    }

    // En un entorno real, aquí se enviaría el email con la factura
    // Por ahora, simulamos el envío
    const email = recipientEmail || invoice.user.email;

    console.log(`Enviando factura ${invoice.invoiceNumber} a ${email}`);

    return {
      success: true,
      message: `Factura ${invoice.invoiceNumber} enviada exitosamente a ${email}`,
    };
  }

  // Obtener próximo número consecutivo
  async getNextConsecutiveNumber(): Promise<number> {
    return await this.generateConsecutiveNumber();
  }

  // Obtener estadísticas de facturación
  async getInvoiceStats() {
    const [totalInvoices, invoicesByStatus, invoicesByMonth, totalAmount, averageAmount] =
      await Promise.all([
        prisma.electronicInvoice.count(),
        prisma.electronicInvoice.groupBy({
          by: ["status"],
          _count: { status: true },
        }),
        prisma.electronicInvoice.groupBy({
          by: ["issueDate"],
          _count: { issueDate: true },
          _sum: { payableAmount: true },
          where: {
            issueDate: {
              gte: new Date(new Date().getFullYear(), new Date().getMonth() - 11, 1),
            },
          },
        }),
        prisma.electronicInvoice.aggregate({
          _sum: { payableAmount: true },
        }),
        prisma.electronicInvoice.aggregate({
          _avg: { payableAmount: true },
        }),
      ]);

    return {
      totalInvoices,
      invoicesByStatus: invoicesByStatus.reduce(
        (acc, item) => {
          acc[item.status] = item._count.status;
          return acc;
        },
        {} as Record<string, number>
      ),
      invoicesByMonth,
      totalAmount: Number(totalAmount._sum.payableAmount || 0),
      averageAmount: Number(averageAmount._avg.payableAmount || 0),
    };
  }

  // Mapear estado de DIAN a estado interno
  private mapDIANStatus(dianStatusCode: string): InvoiceStatus {
    switch (dianStatusCode) {
      case "00":
        return InvoiceStatus.APPROVED;
      case "01":
        return InvoiceStatus.REJECTED;
      case "02":
        return InvoiceStatus.PENDING_DIAN;
      default:
        return InvoiceStatus.DRAFT;
    }
  }

  // Cancelar factura
  async cancelInvoice(invoiceId: string, cancelledBy: string, reason: string): Promise<any> {
    const invoice = await prisma.electronicInvoice.findUnique({
      where: { id: invoiceId },
    });

    if (!invoice) {
      throw new Error("Factura no encontrada");
    }

    if (invoice.status === InvoiceStatus.CANCELLED) {
      throw new Error("La factura ya está cancelada");
    }

    const updatedInvoice = await prisma.electronicInvoice.update({
      where: { id: invoiceId },
      data: {
        status: InvoiceStatus.CANCELLED,
        notes: `${invoice.notes || ""}\nCancelada: ${reason}`,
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
        order: {
          include: {
            user: {
              select: {
                name: true,
                customId: true,
              },
            },
          },
        },
        payment: {
          include: {
            order: {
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
        invoiceLines: {
          include: {
            product: true,
          },
        },
      },
    });

    return updatedInvoice;
  }

  // Obtener información de la empresa
  getCompanyInfo() {
    return dianMock.getCompanyInfo();
  }

  // Validar CUFE
  validateCUFE(cufe: string): boolean {
    return dianMock.validateCUFE(cufe);
  }

  // Actualizar factura
  async updateInvoice(id: string, data: UpdateInvoiceData): Promise<any> {
    const invoice = await prisma.electronicInvoice.findUnique({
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
        order: {
          include: {
            user: {
              select: {
                name: true,
                customId: true,
              },
            },
          },
        },
        payment: {
          include: {
            order: {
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
        invoiceLines: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!invoice) {
      throw new Error("Factura no encontrada");
    }

    const updatedInvoice = await prisma.electronicInvoice.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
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
        order: {
          include: {
            user: {
              select: {
                name: true,
                customId: true,
              },
            },
          },
        },
        payment: {
          include: {
            order: {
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
        invoiceLines: {
          include: {
            product: true,
          },
        },
      },
    });

    return updatedInvoice;
  }

  // Eliminar factura (soft delete)
  async deleteInvoice(id: string): Promise<void> {
    const invoice = await prisma.electronicInvoice.findUnique({
      where: { id },
    });

    if (!invoice) {
      throw new Error("Factura no encontrada");
    }

    // Soft delete - cambiar estado a CANCELLED
    await prisma.electronicInvoice.update({
      where: { id },
      data: {
        status: InvoiceStatus.CANCELLED,
        updatedAt: new Date(),
      },
    });
  }
}

export const invoiceService = new InvoiceService();
