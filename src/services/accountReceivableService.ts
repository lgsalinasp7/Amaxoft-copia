import { PrismaClient, CxCStatus } from "@prisma/client";

const prisma = new PrismaClient();

export interface CreateCxCData {
  userId: string;
  membershipId: string;
  amount: number;
  dueDate: Date;
  orderId?: string;
  notes?: string;
}

export interface CxCFilters {
  userId?: string;
  status?: CxCStatus;
  membershipId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  dueDateFrom?: Date;
  dueDateTo?: Date;
  page?: number;
  limit?: number;
}

export interface CxCListResponse {
  accountsReceivable: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UpdateCxCData {
  status?: CxCStatus;
  amount?: number;
  dueDate?: Date;
  notes?: string;
}

export class AccountReceivableService {
  // Generar número consecutivo de CxC
  async generateConsecutiveNumber(): Promise<string> {
    const now = new Date();
    const yearMonth = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, "0")}`;

    const lastCxC = await prisma.accountReceivable.findFirst({
      where: {
        consecutiveNumber: {
          startsWith: `CXC-${yearMonth}-`,
        },
      },
      orderBy: { consecutiveNumber: "desc" },
    });

    let nextNumber = 1;
    if (lastCxC) {
      const lastNumber = parseInt(lastCxC.consecutiveNumber.split("-")[2]);
      nextNumber = lastNumber + 1;
    }

    return `CXC-${yearMonth}-${nextNumber.toString().padStart(6, "0")}`;
  }

  // Crear CxC
  async createCxC(data: CreateCxCData): Promise<any> {
    const consecutiveNumber = await this.generateConsecutiveNumber();

    const cxC = await prisma.accountReceivable.create({
      data: {
        userId: data.userId,
        membershipId: data.membershipId,
        amount: data.amount,
        dueDate: data.dueDate,
        status: CxCStatus.PENDING,
        orderId: data.orderId,
        consecutiveNumber,
        notes: data.notes,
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
    });

    return cxC;
  }

  // Generar CxC mensuales automáticamente
  async generateMonthlyCxC(): Promise<{ created: number; errors: string[] }> {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Buscar usuarios con membresías activas
    const activeMemberships = await prisma.membershipHistory.findMany({
      where: {
        status: "ACTIVE",
        startDate: { lte: firstDayOfMonth },
        OR: [{ endDate: null }, { endDate: { gte: firstDayOfMonth } }],
      },
      include: {
        user: true,
        membership: true,
      },
    });

    const errors: string[] = [];
    let created = 0;

    for (const membershipHistory of activeMemberships) {
      try {
        // Verificar si ya existe CxC para este mes
        const existingCxC = await prisma.accountReceivable.findFirst({
          where: {
            userId: membershipHistory.userId,
            membershipId: membershipHistory.membershipId,
            generatedDate: {
              gte: firstDayOfMonth,
              lt: new Date(now.getFullYear(), now.getMonth() + 1, 1),
            },
          },
        });

        if (existingCxC) {
          continue; // Ya existe CxC para este mes
        }

        // Crear CxC
        const dueDate = new Date(now.getFullYear(), now.getMonth(), 15); // Vence el día 15

        await this.createCxC({
          userId: membershipHistory.userId,
          membershipId: membershipHistory.membershipId,
          amount: Number(membershipHistory.membership.price),
          dueDate,
          notes: `CxC mensual generada automáticamente para ${membershipHistory.membership.name}`,
        });

        created++;
      } catch (error) {
        errors.push(
          `Error creando CxC para usuario ${membershipHistory.user.customId}: ${error instanceof Error ? error.message : "Error desconocido"}`
        );
      }
    }

    return { created, errors };
  }

  // Obtener CxC por ID
  async getCxCById(id: string): Promise<any | null> {
    const cxC = await prisma.accountReceivable.findUnique({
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
        verifier: {
          select: {
            name: true,
            customId: true,
          },
        },
      },
    });

    return cxC;
  }

  // Listar CxC con filtros
  async getCxCs(filters: CxCFilters = {}): Promise<CxCListResponse> {
    const {
      userId,
      status,
      membershipId,
      dateFrom,
      dateTo,
      dueDateFrom,
      dueDateTo,
      page = 1,
      limit = 10,
    } = filters;

    const skip = (page - 1) * limit;

    const where: any = {};

    if (userId) where.userId = userId;
    if (status) where.status = status;
    if (membershipId) where.membershipId = membershipId;
    if (dateFrom || dateTo) {
      where.generatedDate = {};
      if (dateFrom) where.generatedDate.gte = dateFrom;
      if (dateTo) where.generatedDate.lte = dateTo;
    }
    if (dueDateFrom || dueDateTo) {
      where.dueDate = {};
      if (dueDateFrom) where.dueDate.gte = dueDateFrom;
      if (dueDateTo) where.dueDate.lte = dueDateTo;
    }

    const [accountsReceivable, total] = await Promise.all([
      prisma.accountReceivable.findMany({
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
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.accountReceivable.count({ where }),
    ]);

    return {
      accountsReceivable,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Obtener CxC de un usuario
  async getUserCxCs(userId: string): Promise<any[]> {
    const cxCs = await prisma.accountReceivable.findMany({
      where: { userId },
      include: {
        membership: true,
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
      orderBy: { dueDate: "desc" },
    });

    return cxCs;
  }

  // Marcar CxC como pagada
  async markAsPaid(id: string, paymentId: string, paidBy: string): Promise<any> {
    const cxC = await prisma.accountReceivable.findUnique({
      where: { id },
    });

    if (!cxC) {
      throw new Error("CxC no encontrada");
    }

    if (cxC.status === CxCStatus.PAID) {
      throw new Error("La CxC ya está marcada como pagada");
    }

    const updatedCxC = await prisma.accountReceivable.update({
      where: { id },
      data: {
        status: CxCStatus.PAID,
        paidDate: new Date(),
        paymentId,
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
    });

    return updatedCxC;
  }

  // Verificar CxC
  async verifyCxC(id: string, verifiedBy: string): Promise<any> {
    const cxC = await prisma.accountReceivable.findUnique({
      where: { id },
    });

    if (!cxC) {
      throw new Error("CxC no encontrada");
    }

    if (cxC.status !== CxCStatus.PAID) {
      throw new Error("Solo se pueden verificar CxC pagadas");
    }

    const updatedCxC = await prisma.accountReceivable.update({
      where: { id },
      data: {
        status: CxCStatus.VERIFIED,
        verifiedBy,
        verifiedAt: new Date(),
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
        verifier: {
          select: {
            name: true,
            customId: true,
          },
        },
      },
    });

    return updatedCxC;
  }

  // Generar documento imprimible
  async generatePrintableDocument(id: string): Promise<{
    html: string;
    pdfUrl?: string;
  }> {
    const cxC = await this.getCxCById(id);

    if (!cxC) {
      throw new Error("CxC no encontrada");
    }

    // Obtener cuentas bancarias institucionales
    const bankAccounts = await prisma.bankAccountConfig.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    });

    // Generar HTML del documento
    const html = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CxC ${cxC.consecutiveNumber}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .company-info { margin-bottom: 20px; }
        .customer-info { margin-bottom: 20px; }
        .amount-info { background: #f5f5f5; padding: 15px; margin: 20px 0; }
        .bank-accounts { margin-top: 30px; }
        .bank-account { border: 1px solid #ddd; padding: 10px; margin: 10px 0; }
        .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="header">
        <h1>CUENTA POR COBRAR</h1>
        <h2>${cxC.consecutiveNumber}</h2>
    </div>

    <div class="company-info">
        <h3>DATOS DE LA EMPRESA</h3>
        <p><strong>AMAXOFT S.A.S.</strong></p>
        <p>NIT: 900123456-7</p>
        <p>Carrera 7 #32-16, Bogotá, Colombia</p>
        <p>Teléfono: +57 1 234 5678</p>
        <p>Email: facturacion@amaxoft.com</p>
    </div>

    <div class="customer-info">
        <h3>DATOS DEL CLIENTE</h3>
        <p><strong>${cxC.user.name || cxC.user.email}</strong></p>
        <p>ID: ${cxC.user.customId}</p>
        <p>Email: ${cxC.user.email}</p>
        <p>Membresía: ${cxC.membership.name}</p>
    </div>

    <div class="amount-info">
        <h3>DETALLE DE LA DEUDA</h3>
        <p><strong>Valor a pagar:</strong> $${Number(cxC.amount).toLocaleString("es-CO")} COP</p>
        <p><strong>Fecha de vencimiento:</strong> ${cxC.dueDate.toLocaleDateString("es-CO")}</p>
        <p><strong>Estado:</strong> ${cxC.status}</p>
        ${cxC.paidDate ? `<p><strong>Fecha de pago:</strong> ${cxC.paidDate.toLocaleDateString("es-CO")}</p>` : ""}
    </div>

    <div class="bank-accounts">
        <h3>DATOS BANCARIOS PARA PAGO</h3>
        ${bankAccounts
          .map(
            (account) => `
        <div class="bank-account">
            <p><strong>${account.bankName}</strong></p>
            <p>Tipo de cuenta: ${account.accountType}</p>
            <p>Número de cuenta: ${account.accountNumber}</p>
            <p>Titular: ${account.accountHolder}</p>
            <p>${account.identificationType}: ${account.identificationNumber}</p>
        </div>
        `
          )
          .join("")}
    </div>

    <div class="footer">
        <p>Este documento fue generado automáticamente el ${new Date().toLocaleDateString("es-CO")}</p>
        <p>Para consultas, contacte a facturacion@amaxoft.com</p>
    </div>
</body>
</html>`;

    return { html };
  }

  // Obtener CxC vencidas
  async getOverdueCxCs(): Promise<any[]> {
    const now = new Date();

    const overdueCxCs = await prisma.accountReceivable.findMany({
      where: {
        status: CxCStatus.PENDING,
        dueDate: { lt: now },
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
      },
      orderBy: { dueDate: "asc" },
    });

    return overdueCxCs;
  }

  // Obtener estadísticas de CxC
  async getCxCStats() {
    const now = new Date();
    const [totalCxCs, cxCsByStatus, totalAmount, overdueAmount, cxCsByMonth] = await Promise.all([
      prisma.accountReceivable.count(),
      prisma.accountReceivable.groupBy({
        by: ["status"],
        _count: { status: true },
      }),
      prisma.accountReceivable.aggregate({
        _sum: { amount: true },
      }),
      prisma.accountReceivable.aggregate({
        _sum: { amount: true },
        where: {
          status: CxCStatus.PENDING,
          dueDate: { lt: now },
        },
      }),
      prisma.accountReceivable.groupBy({
        by: ["generatedDate"],
        _count: { generatedDate: true },
        _sum: { amount: true },
        where: {
          generatedDate: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth() - 11, 1),
          },
        },
      }),
    ]);

    return {
      totalCxCs,
      cxCsByStatus: cxCsByStatus.reduce(
        (acc, item) => {
          acc[item.status] = item._count.status;
          return acc;
        },
        {} as Record<string, number>
      ),
      totalAmount: Number(totalAmount._sum.amount || 0),
      overdueAmount: Number(overdueAmount._sum.amount || 0),
      cxCsByMonth,
    };
  }

  // Cancelar CxC
  async cancelCxC(id: string, cancelledBy: string, reason: string): Promise<any> {
    const cxC = await prisma.accountReceivable.findUnique({
      where: { id },
    });

    if (!cxC) {
      throw new Error("CxC no encontrada");
    }

    if (cxC.status === CxCStatus.PAID || cxC.status === CxCStatus.VERIFIED) {
      throw new Error("No se puede cancelar una CxC pagada o verificada");
    }

    const updatedCxC = await prisma.accountReceivable.update({
      where: { id },
      data: {
        status: CxCStatus.CANCELLED,
        notes: `${cxC.notes || ""}\nCancelada: ${reason}`,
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
    });

    return updatedCxC;
  }

  // Actualizar cuenta por cobrar
  async updateCxC(id: string, data: UpdateCxCData): Promise<any> {
    const cxC = await prisma.accountReceivable.findUnique({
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
        membership: {
          select: {
            id: true,
            name: true,
            price: true,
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
      },
    });

    if (!cxC) {
      throw new Error("Cuenta por cobrar no encontrada");
    }

    const updatedCxC = await prisma.accountReceivable.update({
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
        membership: {
          select: {
            id: true,
            name: true,
            price: true,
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
      },
    });

    return updatedCxC;
  }

  // Eliminar cuenta por cobrar (soft delete)
  async deleteCxC(id: string): Promise<void> {
    const cxC = await prisma.accountReceivable.findUnique({
      where: { id },
    });

    if (!cxC) {
      throw new Error("Cuenta por cobrar no encontrada");
    }

    // Soft delete - cambiar estado a CANCELLED
    await prisma.accountReceivable.update({
      where: { id },
      data: {
        status: CxCStatus.CANCELLED,
        updatedAt: new Date(),
      },
    });
  }
}

export const accountReceivableService = new AccountReceivableService();
