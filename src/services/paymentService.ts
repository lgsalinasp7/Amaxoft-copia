import { PaymentStatus, PaymentProvider, PaymentMethod } from "@prisma/client";
import { mercadoPagoMock, MercadoPagoPaymentRequest } from "./mocks/mercadoPagoMock";
import { mercadoPagoService } from "./mercadoPagoService";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { FEATURE_FLAGS } from "@/lib/config";

export interface CreatePaymentData {
  orderId: string;
  amount: number;
  currency: string;
  provider: PaymentProvider;
  paymentMethod: PaymentMethod;
  description: string;
  payerEmail: string;
  payerIdentification: {
    type: string;
    number: string;
  };
  payerName?: string;
  metadata?: Record<string, any>;
}

export interface ProcessPaymentData {
  paymentId: string;
  paymentMethodId: string;
  payerData: {
    email: string;
    identification: {
      type: string;
      number: string;
    };
    first_name?: string;
    last_name?: string;
  };
}

export interface PaymentFilters {
  orderId?: string;
  status?: PaymentStatus;
  provider?: PaymentProvider;
  paymentMethod?: PaymentMethod;
  dateFrom?: Date;
  dateTo?: Date;
  page?: number;
  limit?: number;
}

export interface PaymentListResponse {
  payments: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UpdatePaymentData {
  status?: PaymentStatus;
  amount?: number;
  paymentMethod?: PaymentMethod;
  reference?: string;
  notes?: string;
}

export class PaymentService {
  // Crear intención de pago
  async createPayment(data: CreatePaymentData): Promise<any> {
    const payment = await prisma.payment.create({
      data: {
        orderId: data.orderId,
        amount: data.amount,
        currency: data.currency,
        status: PaymentStatus.PENDING,
        provider: data.provider,
        metadata: data.metadata || {},
      },
      include: {
        order: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                customId: true,
                email: true,
              },
            },
          },
        },
      },
    });

    return payment;
  }

  // Procesar pago con MercadoPago (real o mock según configuración)
  async processPayment(data: ProcessPaymentData): Promise<any> {
    const payment = await prisma.payment.findUnique({
      where: { id: data.paymentId },
      include: {
        order: true,
      },
    });

    if (!payment) {
      throw new Error("Pago no encontrado");
    }

    if (payment.status !== PaymentStatus.PENDING) {
      throw new Error("El pago ya fue procesado");
    }

    logger.info(
      { 
        paymentId: data.paymentId, 
        useRealMP: FEATURE_FLAGS.USE_REAL_MERCADOPAGO 
      },
      "Processing payment with Mercado Pago"
    );

    let mercadoPagoResponse: any;
    let transactionId: string;

    // Usar implementación real o mock según feature flag
    if (FEATURE_FLAGS.USE_REAL_MERCADOPAGO) {
      // Implementación real con SDK
      try {
        // Crear preferencia de pago
        const preference = await mercadoPagoService.createPaymentPreference({
          items: [
            {
              id: payment.orderId,
              title: `Pago Orden ${payment.orderId}`,
              description: `Pago para la orden ${payment.orderId}`,
              quantity: 1,
              unit_price: Number(payment.amount),
            },
          ],
          payer: {
            email: data.payerData.email,
            name: data.payerData.first_name,
            surname: data.payerData.last_name,
            identification: data.payerData.identification,
          },
          external_reference: payment.id,
          notification_url: `${process.env.APP_URL}/api/webhooks/mercado-pago`,
        });

        transactionId = preference.id!;
        mercadoPagoResponse = preference;

        logger.info(
          { preferenceId: preference.id },
          "Payment preference created successfully"
        );
      } catch (error) {
        logger.error({ error }, "Error creating payment preference");
        throw new Error("Error al crear preferencia de pago");
      }
    } else {
      // Mock para desarrollo
      const mercadoPagoRequest: MercadoPagoPaymentRequest = {
        transaction_amount: Number(payment.amount),
        currency_id: "COP",
        description: `Pago para orden ${payment.orderId}`,
        payment_method_id: data.paymentMethodId,
        payer: data.payerData,
        external_reference: payment.id,
        additional_info: {
          items: [
            {
              id: payment.orderId,
              title: `Pago Orden ${payment.orderId}`,
              description: `Pago para la orden ${payment.orderId}`,
              quantity: 1,
              unit_price: Number(payment.amount),
            },
          ],
        },
      };

      mercadoPagoResponse = await mercadoPagoMock.createPayment(mercadoPagoRequest);
      transactionId = mercadoPagoResponse.id.toString();

      // Si es PSE, iniciar procesamiento asíncrono (solo en mock)
      if (data.paymentMethodId === "pse") {
        mercadoPagoMock.processPSEPayment(mercadoPagoResponse.id);
      }
    }

    // Actualizar pago en base de datos
    const updatedPayment = await prisma.payment.update({
      where: { id: data.paymentId },
      data: {
        status: FEATURE_FLAGS.USE_REAL_MERCADOPAGO 
          ? PaymentStatus.PENDING // Con SDK real, el webhook actualizará el estado
          : this.mapMercadoPagoStatus(mercadoPagoResponse.status),
        transactionId,
        metadata: {
          mercadoPagoResponse: JSON.parse(JSON.stringify(mercadoPagoResponse)),
          useRealMP: FEATURE_FLAGS.USE_REAL_MERCADOPAGO,
          ...((payment.metadata as Record<string, any>) || {}),
        },
      },
      include: {
        order: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                customId: true,
                email: true,
              },
            },
          },
        },
      },
    });

    return updatedPayment;
  }

  // Obtener pago por ID
  async getPaymentById(id: string): Promise<any | null> {
    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        order: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                customId: true,
                email: true,
              },
            },
          },
        },
        paymentProofs: {
          include: {
            uploader: {
              select: {
                name: true,
                customId: true,
              },
            },
            verifier: {
              select: {
                name: true,
                customId: true,
              },
            },
          },
        },
      },
    });

    return payment;
  }

  // Listar pagos con filtros
  async getPayments(filters: PaymentFilters = {}): Promise<PaymentListResponse> {
    const {
      orderId,
      status,
      provider,
      paymentMethod,
      dateFrom,
      dateTo,
      page = 1,
      limit = 10,
    } = filters;

    const skip = (page - 1) * limit;

    const where: any = {};

    if (orderId) where.orderId = orderId;
    if (status) where.status = status;
    if (provider) where.provider = provider;
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = dateFrom;
      if (dateTo) where.createdAt.lte = dateTo;
    }

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: {
          order: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  customId: true,
                  email: true,
                },
              },
            },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.payment.count({ where }),
    ]);

    return {
      payments,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Subir comprobante de pago externo
  async uploadPaymentProof(
    paymentId: string,
    fileData: {
      fileName: string;
      fileType: string;
      fileSize: number;
      fileUrl: string;
    },
    uploadedBy: string
  ): Promise<any> {
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment) {
      throw new Error("Pago no encontrado");
    }

    if (payment.status === PaymentStatus.COMPLETED) {
      throw new Error("El pago ya fue completado");
    }

    const paymentProof = await prisma.paymentProof.create({
      data: {
        paymentId,
        fileName: fileData.fileName,
        fileType: fileData.fileType,
        fileSize: fileData.fileSize,
        fileUrl: fileData.fileUrl,
        uploadedBy,
        status: "PENDING_VERIFICATION",
      },
      include: {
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
        uploader: {
          select: {
            name: true,
            customId: true,
          },
        },
      },
    });

    return paymentProof;
  }

  // Verificar comprobante de pago
  async verifyPaymentProof(
    proofId: string,
    verifiedBy: string,
    isVerified: boolean,
    rejectionReason?: string
  ): Promise<any> {
    const proof = await prisma.paymentProof.findUnique({
      where: { id: proofId },
      include: {
        payment: true,
      },
    });

    if (!proof) {
      throw new Error("Comprobante no encontrado");
    }

    const updatedProof = await prisma.paymentProof.update({
      where: { id: proofId },
      data: {
        status: isVerified ? "VERIFIED" : "REJECTED",
        verifiedBy,
        verifiedAt: new Date(),
        rejectionReason: isVerified ? null : rejectionReason,
      },
      include: {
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
        uploader: {
          select: {
            name: true,
            customId: true,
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

    // Si se verificó, actualizar estado del pago
    if (isVerified) {
      await prisma.payment.update({
        where: { id: proof.paymentId },
        data: {
          status: PaymentStatus.COMPLETED,
        },
      });
    }

    return updatedProof;
  }

  // Obtener métodos de pago disponibles
  async getPaymentMethods(): Promise<any[]> {
    return mercadoPagoMock.getPaymentMethods();
  }

  // Obtener bancos para PSE
  async getBanks(): Promise<any[]> {
    return mercadoPagoMock.getBanks();
  }

  // Obtener cuentas bancarias institucionales
  async getBankAccounts(): Promise<any[]> {
    return await prisma.bankAccountConfig.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    });
  }

  // Cancelar pago
  async cancelPayment(paymentId: string, cancelledBy: string): Promise<any> {
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment) {
      throw new Error("Pago no encontrado");
    }

    if (payment.status === PaymentStatus.COMPLETED) {
      throw new Error("No se puede cancelar un pago completado");
    }

    // Si tiene transactionId, cancelar en MercadoPago
    if (payment.transactionId) {
      try {
        await mercadoPagoMock.cancelPayment(parseInt(payment.transactionId));
      } catch (error) {
        console.error("Error cancelando en MercadoPago:", error);
      }
    }

    const updatedPayment = await prisma.payment.update({
      where: { id: paymentId },
      data: {
        status: PaymentStatus.FAILED,
        metadata: {
          ...((payment.metadata as Record<string, any>) || {}),
          cancelledBy,
          cancelledAt: new Date().toISOString(),
        },
      },
      include: {
        order: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                customId: true,
                email: true,
              },
            },
          },
        },
      },
    });

    return updatedPayment;
  }

  // Reembolsar pago
  async refundPayment(paymentId: string, refundedBy: string, amount?: number): Promise<any> {
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment) {
      throw new Error("Pago no encontrado");
    }

    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new Error("Solo se pueden reembolsar pagos completados");
    }

    // Reembolsar en MercadoPago
    if (payment.transactionId) {
      try {
        await mercadoPagoMock.refundPayment(parseInt(payment.transactionId), amount);
      } catch (error) {
        console.error("Error reembolsando en MercadoPago:", error);
        throw error;
      }
    }

    const updatedPayment = await prisma.payment.update({
      where: { id: paymentId },
      data: {
        status: PaymentStatus.REFUNDED,
        metadata: {
          ...((payment.metadata as Record<string, any>) || {}),
          refundedBy,
          refundedAt: new Date().toISOString(),
          refundAmount: amount || Number(payment.amount),
        },
      },
      include: {
        order: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                customId: true,
                email: true,
              },
            },
          },
        },
      },
    });

    return updatedPayment;
  }

  // Obtener estadísticas de pagos
  async getPaymentStats() {
    const [
      totalPayments,
      paymentsByStatus,
      paymentsByProvider,
      totalAmount,
      averageAmount,
      paymentsByMonth,
    ] = await Promise.all([
      prisma.payment.count(),
      prisma.payment.groupBy({
        by: ["status"],
        _count: { status: true },
      }),
      prisma.payment.groupBy({
        by: ["provider"],
        _count: { provider: true },
      }),
      prisma.payment.aggregate({
        _sum: { amount: true },
      }),
      prisma.payment.aggregate({
        _avg: { amount: true },
      }),
      prisma.payment.groupBy({
        by: ["createdAt"],
        _count: { createdAt: true },
        _sum: { amount: true },
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth() - 11, 1),
          },
        },
      }),
    ]);

    return {
      totalPayments,
      paymentsByStatus: paymentsByStatus.reduce(
        (acc, item) => {
          acc[item.status] = item._count.status;
          return acc;
        },
        {} as Record<string, number>
      ),
      paymentsByProvider: paymentsByProvider.reduce(
        (acc, item) => {
          acc[item.provider] = item._count.provider;
          return acc;
        },
        {} as Record<string, number>
      ),
      totalAmount: Number(totalAmount._sum.amount || 0),
      averageAmount: Number(averageAmount._avg.amount || 0),
      paymentsByMonth,
    };
  }

  // Mapear estado de MercadoPago a estado interno
  private mapMercadoPagoStatus(mercadoPagoStatus: string): PaymentStatus {
    switch (mercadoPagoStatus) {
      case "approved":
        return PaymentStatus.COMPLETED;
      case "pending":
      case "in_process":
        return PaymentStatus.PENDING;
      case "rejected":
      case "cancelled":
        return PaymentStatus.FAILED;
      case "refunded":
        return PaymentStatus.REFUNDED;
      default:
        return PaymentStatus.PENDING;
    }
  }

  // Procesar webhook de MercadoPago
  async processWebhook(webhookData: any): Promise<void> {
    const { data } = webhookData;
    const paymentId = data.id;

    if (!paymentId) {
      logger.warn({}, "Webhook received without payment ID");
      return;
    }

    logger.info(
      { paymentId, useRealMP: FEATURE_FLAGS.USE_REAL_MERCADOPAGO },
      "Processing Mercado Pago webhook"
    );

    let mercadoPagoPayment: any;

    try {
      // Obtener pago actualizado de MercadoPago (real o mock)
      if (FEATURE_FLAGS.USE_REAL_MERCADOPAGO) {
        mercadoPagoPayment = await mercadoPagoService.getPayment(paymentId);
      } else {
        mercadoPagoPayment = await mercadoPagoMock.getPayment(paymentId);
      }

      if (!mercadoPagoPayment) {
        logger.warn({ paymentId }, "Payment not found in Mercado Pago");
        return;
      }
    } catch (error) {
      logger.error({ error, paymentId }, "Error fetching payment from Mercado Pago");
      return;
    }

    // Buscar pago en base de datos por transactionId
    const payment = await prisma.payment.findFirst({
      where: { transactionId: paymentId.toString() },
    });

    if (!payment) {
      logger.warn({ paymentId }, "Payment not found in database");
      return;
    }

    // Actualizar estado del pago
    const newStatus = this.mapMercadoPagoStatus(mercadoPagoPayment.status);
    
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: newStatus,
        metadata: {
          ...((payment.metadata as Record<string, any>) || {}),
          lastWebhookUpdate: new Date().toISOString(),
          mercadoPagoStatus: mercadoPagoPayment.status,
          mercadoPagoStatusDetail: mercadoPagoPayment.status_detail,
        },
      },
    });

    logger.info(
      { paymentId, oldStatus: payment.status, newStatus },
      "Payment status updated from webhook"
    );
  }

  // Actualizar pago
  async updatePayment(id: string, data: UpdatePaymentData, updatedBy: string): Promise<any> {
    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        order: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                customId: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!payment) {
      throw new Error("Pago no encontrado");
    }

    const updatedPayment = await prisma.payment.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: {
        order: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                customId: true,
                email: true,
              },
            },
          },
        },
      },
    });

    return updatedPayment;
  }

  // Eliminar pago (soft delete)
  async deletePayment(id: string, deletedBy: string): Promise<void> {
    const payment = await prisma.payment.findUnique({
      where: { id },
    });

    if (!payment) {
      throw new Error("Pago no encontrado");
    }

    // Soft delete - cambiar estado a FAILED
    await prisma.payment.update({
      where: { id },
      data: {
        status: PaymentStatus.FAILED,
        updatedAt: new Date(),
      },
    });
  }
}

export const paymentService = new PaymentService();
