/**
 * Servicio de Pagos
 *
 * Contiene la lógica de negocio principal para pagos.
 */

import { PaymentStatus, PaymentProvider, ProofStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { FEATURE_FLAGS } from "@/lib/config";
import { mercadoPagoMock, MercadoPagoPaymentRequest } from "@/services/mocks/mercadoPagoMock";
import { mercadoPagoService } from "@/services/mercadoPagoService";
import { paymentRepository } from "../repository";
import type {
  CreatePaymentDTO,
  ProcessPaymentDTO,
  UpdatePaymentDTO,
  PaymentFilters,
  PaymentListResponse,
  PaymentWithRelations,
  PaymentProofDTO,
  PaymentStats,
  WebhookData,
} from "../types";

export class PaymentService {
  // ==========================================================================
  // Operaciones CRUD
  // ==========================================================================

  /**
   * Crea intención de pago
   */
  async createPayment(data: CreatePaymentDTO): Promise<PaymentWithRelations> {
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

    return payment as PaymentWithRelations;
  }

  /**
   * Obtiene pago por ID
   */
  async getPaymentById(id: string): Promise<PaymentWithRelations | null> {
    return paymentRepository.findByIdWithDetails(id);
  }

  /**
   * Lista pagos con filtros
   */
  async getPayments(filters: PaymentFilters = {}): Promise<PaymentListResponse> {
    return paymentRepository.findWithFilters(filters);
  }

  /**
   * Actualiza pago
   */
  async updatePayment(
    id: string,
    data: UpdatePaymentDTO,
    updatedBy: string
  ): Promise<PaymentWithRelations> {
    const payment = await paymentRepository.findById(id);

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

    return updatedPayment as PaymentWithRelations;
  }

  /**
   * Elimina pago (soft delete)
   */
  async deletePayment(id: string, deletedBy: string): Promise<void> {
    const payment = await paymentRepository.findById(id);

    if (!payment) {
      throw new Error("Pago no encontrado");
    }

    await prisma.payment.update({
      where: { id },
      data: {
        status: PaymentStatus.FAILED,
        updatedAt: new Date(),
      },
    });
  }

  // ==========================================================================
  // Procesamiento de Pagos
  // ==========================================================================

  /**
   * Procesa pago con MercadoPago (real o mock según configuración)
   */
  async processPayment(data: ProcessPaymentDTO): Promise<PaymentWithRelations> {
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
        useRealMP: FEATURE_FLAGS.USE_REAL_MERCADOPAGO,
      },
      "Processing payment with Mercado Pago"
    );

    let mercadoPagoResponse: any;
    let transactionId: string;

    if (FEATURE_FLAGS.USE_REAL_MERCADOPAGO) {
      try {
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

        logger.info({ preferenceId: preference.id }, "Payment preference created successfully");
      } catch (error) {
        logger.error({ error }, "Error creating payment preference");
        throw new Error("Error al crear preferencia de pago");
      }
    } else {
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

      if (data.paymentMethodId === "pse") {
        mercadoPagoMock.processPSEPayment(mercadoPagoResponse.id);
      }
    }

    const updatedPayment = await prisma.payment.update({
      where: { id: data.paymentId },
      data: {
        status: FEATURE_FLAGS.USE_REAL_MERCADOPAGO
          ? PaymentStatus.PENDING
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

    return updatedPayment as PaymentWithRelations;
  }

  /**
   * Cancela pago
   */
  async cancelPayment(paymentId: string, cancelledBy: string): Promise<PaymentWithRelations> {
    const payment = await paymentRepository.findById(paymentId);

    if (!payment) {
      throw new Error("Pago no encontrado");
    }

    if (payment.status === PaymentStatus.COMPLETED) {
      throw new Error("No se puede cancelar un pago completado");
    }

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

    return updatedPayment as PaymentWithRelations;
  }

  /**
   * Reembolsa pago
   */
  async refundPayment(
    paymentId: string,
    refundedBy: string,
    amount?: number
  ): Promise<PaymentWithRelations> {
    const payment = await paymentRepository.findById(paymentId);

    if (!payment) {
      throw new Error("Pago no encontrado");
    }

    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new Error("Solo se pueden reembolsar pagos completados");
    }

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

    return updatedPayment as PaymentWithRelations;
  }

  // ==========================================================================
  // Comprobantes de Pago
  // ==========================================================================

  /**
   * Sube comprobante de pago externo
   */
  async uploadPaymentProof(
    paymentId: string,
    fileData: PaymentProofDTO,
    uploadedBy: string
  ): Promise<any> {
    const payment = await paymentRepository.findById(paymentId);

    if (!payment) {
      throw new Error("Pago no encontrado");
    }

    if (payment.status === PaymentStatus.COMPLETED) {
      throw new Error("El pago ya fue completado");
    }

    return paymentRepository.createPaymentProof({
      paymentId,
      fileName: fileData.fileName,
      fileType: fileData.fileType,
      fileSize: fileData.fileSize,
      fileUrl: fileData.fileUrl,
      uploadedBy,
      status: ProofStatus.PENDING_VERIFICATION,
    });
  }

  /**
   * Verifica comprobante de pago
   */
  async verifyPaymentProof(
    proofId: string,
    verifiedBy: string,
    isVerified: boolean,
    rejectionReason?: string
  ): Promise<any> {
    const proof = await paymentRepository.findPaymentProofById(proofId);

    if (!proof) {
      throw new Error("Comprobante no encontrado");
    }

    const updatedProof = await paymentRepository.updatePaymentProof(proofId, {
      status: isVerified ? ProofStatus.VERIFIED : ProofStatus.REJECTED,
      verifiedBy,
      verifiedAt: new Date(),
      rejectionReason: isVerified ? null : rejectionReason,
    });

    if (isVerified) {
      await paymentRepository.updateStatus(proof.paymentId, PaymentStatus.COMPLETED);
    }

    return updatedProof;
  }

  // ==========================================================================
  // Métodos de Pago
  // ==========================================================================

  /**
   * Obtiene métodos de pago disponibles
   */
  async getPaymentMethods(): Promise<any[]> {
    return mercadoPagoMock.getPaymentMethods();
  }

  /**
   * Obtiene bancos para PSE
   */
  async getBanks(): Promise<any[]> {
    return mercadoPagoMock.getBanks();
  }

  /**
   * Obtiene cuentas bancarias institucionales
   */
  async getBankAccounts(): Promise<any[]> {
    return paymentRepository.getBankAccounts();
  }

  // ==========================================================================
  // Webhooks
  // ==========================================================================

  /**
   * Procesa webhook de MercadoPago
   */
  async processWebhook(webhookData: WebhookData): Promise<void> {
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
      if (FEATURE_FLAGS.USE_REAL_MERCADOPAGO) {
        mercadoPagoPayment = await mercadoPagoService.getPayment(paymentId.toString());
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

    const payment = await paymentRepository.findByTransactionId(paymentId.toString());

    if (!payment) {
      logger.warn({ paymentId }, "Payment not found in database");
      return;
    }

    const newStatus = this.mapMercadoPagoStatus(mercadoPagoPayment.status);

    await paymentRepository.updateWithMetadata(
      payment.id,
      { status: newStatus },
      {
        ...((payment.metadata as Record<string, any>) || {}),
        lastWebhookUpdate: new Date().toISOString(),
        mercadoPagoStatus: mercadoPagoPayment.status,
        mercadoPagoStatusDetail: mercadoPagoPayment.status_detail,
      }
    );

    logger.info(
      { paymentId, oldStatus: payment.status, newStatus },
      "Payment status updated from webhook"
    );
  }

  // ==========================================================================
  // Estadísticas
  // ==========================================================================

  /**
   * Obtiene estadísticas de pagos
   */
  async getPaymentStats(): Promise<PaymentStats> {
    return paymentRepository.getStats();
  }

  // ==========================================================================
  // Métodos Privados
  // ==========================================================================

  /**
   * Mapea estado de MercadoPago a estado interno
   */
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
}

// Instancia singleton
export const paymentService = new PaymentService();
