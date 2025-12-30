/**
 * Tests unitarios para paymentService.ts
 * Valida logica critica de pagos
 */

import { PaymentService } from "../paymentService";
import { prisma } from "@/lib/prisma";
import { PaymentStatus, PaymentProvider, PaymentMethod } from "@prisma/client";
import { mercadoPagoMock } from "../mocks/mercadoPagoMock";
import { mercadoPagoService } from "../mercadoPagoService";
import { FEATURE_FLAGS } from "@/lib/config";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    payment: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
      groupBy: jest.fn(),
      aggregate: jest.fn(),
    },
    paymentProof: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    bankAccountConfig: {
      findMany: jest.fn(),
    },
  },
}));

jest.mock("../mocks/mercadoPagoMock", () => ({
  mercadoPagoMock: {
    createPayment: jest.fn(),
    getPayment: jest.fn(),
    cancelPayment: jest.fn(),
    refundPayment: jest.fn(),
    getPaymentMethods: jest.fn(),
    getBanks: jest.fn(),
    processPSEPayment: jest.fn(),
  },
}));

jest.mock("../mercadoPagoService", () => ({
  mercadoPagoService: {
    createPaymentPreference: jest.fn(),
    getPayment: jest.fn(),
  },
}));

jest.mock("@/lib/config", () => ({
  FEATURE_FLAGS: {
    USE_REAL_MERCADOPAGO: false,
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

describe("PaymentService", () => {
  let service: PaymentService;

  beforeEach(() => {
    service = new PaymentService();
    jest.clearAllMocks();
  });

  describe("createPayment", () => {
    it("debe crear pago correctamente", async () => {
      const mockPayment = {
        id: "payment-1",
        orderId: "order-1",
        amount: 100000,
        currency: "COP",
        status: PaymentStatus.PENDING,
        provider: PaymentProvider.MERCADOPAGO,
        metadata: {},
        order: {
          user: {
            id: "user-1",
            name: "Test User",
            customId: "USST-000001",
            email: "test@example.com",
          },
        },
      };

      (prisma.payment.create as jest.Mock).mockResolvedValue(mockPayment);

      const data = {
        orderId: "order-1",
        amount: 100000,
        currency: "COP",
        provider: PaymentProvider.MERCADOPAGO,
        paymentMethod: PaymentMethod.CREDIT_CARD,
        description: "Test payment",
        payerEmail: "test@example.com",
        payerIdentification: {
          type: "CC",
          number: "1234567890",
        },
      };

      const result = await service.createPayment(data);

      expect(result).toEqual(mockPayment);
      expect(prisma.payment.create).toHaveBeenCalledWith({
        data: {
          orderId: data.orderId,
          amount: data.amount,
          currency: data.currency,
          status: PaymentStatus.PENDING,
          provider: data.provider,
          metadata: {},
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
    });

    it("debe incluir metadata si se proporciona", async () => {
      const mockPayment = {
        id: "payment-1",
        orderId: "order-1",
        amount: 100000,
        currency: "COP",
        status: PaymentStatus.PENDING,
        provider: PaymentProvider.MERCADOPAGO,
        metadata: { customField: "value" },
        order: { user: {} },
      };

      (prisma.payment.create as jest.Mock).mockResolvedValue(mockPayment);

      const data = {
        orderId: "order-1",
        amount: 100000,
        currency: "COP",
        provider: PaymentProvider.MERCADOPAGO,
        paymentMethod: PaymentMethod.CREDIT_CARD,
        description: "Test payment",
        payerEmail: "test@example.com",
        payerIdentification: {
          type: "CC",
          number: "1234567890",
        },
        metadata: { customField: "value" },
      };

      await service.createPayment(data);

      expect(prisma.payment.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            metadata: { customField: "value" },
          }),
        })
      );
    });
  });

  describe("processPayment", () => {
    const mockPayment = {
      id: "payment-1",
      orderId: "order-1",
      amount: 100000,
      currency: "COP",
      status: PaymentStatus.PENDING,
      provider: PaymentProvider.MERCADOPAGO,
      transactionId: null,
      metadata: {},
      order: {
        id: "order-1",
        userId: "user-1",
      },
    };

    beforeEach(() => {
      (prisma.payment.findUnique as jest.Mock).mockResolvedValue(mockPayment);
    });

    it("debe procesar pago con mock de MercadoPago", async () => {
      const mockMercadoPagoResponse = {
        id: 12345,
        status: "approved",
        status_detail: "accredited",
      };

      (mercadoPagoMock.createPayment as jest.Mock).mockResolvedValue(mockMercadoPagoResponse);

      const updatedPayment = {
        ...mockPayment,
        status: PaymentStatus.COMPLETED,
        transactionId: "12345",
      };

      (prisma.payment.update as jest.Mock).mockResolvedValue(updatedPayment);

      const data = {
        paymentId: "payment-1",
        paymentMethodId: "credit_card",
        payerData: {
          email: "test@example.com",
          identification: {
            type: "CC",
            number: "1234567890",
          },
          first_name: "Test",
          last_name: "User",
        },
      };

      const result = await service.processPayment(data);

      expect(result).toEqual(updatedPayment);
      expect(mercadoPagoMock.createPayment).toHaveBeenCalled();
      expect(prisma.payment.update).toHaveBeenCalled();
    });

    it("debe lanzar error si pago no existe", async () => {
      (prisma.payment.findUnique as jest.Mock).mockResolvedValue(null);

      const data = {
        paymentId: "payment-nonexistent",
        paymentMethodId: "credit_card",
        payerData: {
          email: "test@example.com",
          identification: {
            type: "CC",
            number: "1234567890",
          },
        },
      };

      await expect(service.processPayment(data)).rejects.toThrow("Pago no encontrado");
    });

    it("debe lanzar error si pago ya fue procesado", async () => {
      const processedPayment = {
        ...mockPayment,
        status: PaymentStatus.COMPLETED,
      };

      (prisma.payment.findUnique as jest.Mock).mockResolvedValue(processedPayment);

      const data = {
        paymentId: "payment-1",
        paymentMethodId: "credit_card",
        payerData: {
          email: "test@example.com",
          identification: {
            type: "CC",
            number: "1234567890",
          },
        },
      };

      await expect(service.processPayment(data)).rejects.toThrow("El pago ya fue procesado");
    });

    it("debe procesar PSE payment con procesamiento asincrono", async () => {
      const mockMercadoPagoResponse = {
        id: 12345,
        status: "pending",
      };

      (mercadoPagoMock.createPayment as jest.Mock).mockResolvedValue(mockMercadoPagoResponse);
      (mercadoPagoMock.processPSEPayment as jest.Mock).mockResolvedValue(undefined);

      const updatedPayment = {
        ...mockPayment,
        status: PaymentStatus.PENDING,
        transactionId: "12345",
      };

      (prisma.payment.update as jest.Mock).mockResolvedValue(updatedPayment);

      const data = {
        paymentId: "payment-1",
        paymentMethodId: "pse",
        payerData: {
          email: "test@example.com",
          identification: {
            type: "CC",
            number: "1234567890",
          },
        },
      };

      await service.processPayment(data);

      expect(mercadoPagoMock.processPSEPayment).toHaveBeenCalledWith(12345);
    });
  });

  describe("getPaymentById", () => {
    it("debe obtener pago por ID", async () => {
      const mockPayment = {
        id: "payment-1",
        orderId: "order-1",
        amount: 100000,
        order: {
          user: {
            id: "user-1",
            name: "Test User",
            customId: "USST-000001",
            email: "test@example.com",
          },
        },
        paymentProofs: [],
      };

      (prisma.payment.findUnique as jest.Mock).mockResolvedValue(mockPayment);

      const result = await service.getPaymentById("payment-1");

      expect(result).toEqual(mockPayment);
      expect(prisma.payment.findUnique).toHaveBeenCalledWith({
        where: { id: "payment-1" },
        include: expect.any(Object),
      });
    });

    it("debe retornar null si pago no existe", async () => {
      (prisma.payment.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await service.getPaymentById("payment-nonexistent");

      expect(result).toBeNull();
    });
  });

  describe("getPayments", () => {
    it("debe listar pagos con filtros", async () => {
      const mockPayments = [
        {
          id: "payment-1",
          orderId: "order-1",
          amount: 100000,
          status: PaymentStatus.COMPLETED,
          order: {
            user: {
              id: "user-1",
              name: "Test User",
              customId: "USST-000001",
              email: "test@example.com",
            },
          },
        },
      ];

      (prisma.payment.findMany as jest.Mock).mockResolvedValue(mockPayments);
      (prisma.payment.count as jest.Mock).mockResolvedValue(1);

      const filters = {
        status: PaymentStatus.COMPLETED,
        page: 1,
        limit: 10,
      };

      const result = await service.getPayments(filters);

      expect(result.payments).toEqual(mockPayments);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(1);
    });

    it("debe usar valores por defecto para paginacion", async () => {
      (prisma.payment.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.payment.count as jest.Mock).mockResolvedValue(0);

      const result = await service.getPayments();

      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });

    it("debe filtrar por fecha", async () => {
      const dateFrom = new Date("2024-01-01");
      const dateTo = new Date("2024-12-31");

      (prisma.payment.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.payment.count as jest.Mock).mockResolvedValue(0);

      await service.getPayments({ dateFrom, dateTo });

      expect(prisma.payment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            createdAt: {
              gte: dateFrom,
              lte: dateTo,
            },
          }),
        })
      );
    });
  });

  describe("uploadPaymentProof", () => {
    it("debe subir comprobante de pago", async () => {
      const mockPayment = {
        id: "payment-1",
        status: PaymentStatus.PENDING,
      };

      (prisma.payment.findUnique as jest.Mock).mockResolvedValue(mockPayment);

      const mockProof = {
        id: "proof-1",
        paymentId: "payment-1",
        fileName: "proof.pdf",
        fileType: "application/pdf",
        fileSize: 1024,
        fileUrl: "https://example.com/proof.pdf",
        uploadedBy: "user-1",
        status: "PENDING_VERIFICATION",
        payment: {
          order: {
            user: {
              name: "Test User",
              customId: "USST-000001",
            },
          },
        },
        uploader: {
          name: "Test User",
          customId: "USST-000001",
        },
      };

      (prisma.paymentProof.create as jest.Mock).mockResolvedValue(mockProof);

      const fileData = {
        fileName: "proof.pdf",
        fileType: "application/pdf",
        fileSize: 1024,
        fileUrl: "https://example.com/proof.pdf",
      };

      const result = await service.uploadPaymentProof("payment-1", fileData, "user-1");

      expect(result).toEqual(mockProof);
      expect(prisma.paymentProof.create).toHaveBeenCalled();
    });

    it("debe lanzar error si pago no existe", async () => {
      (prisma.payment.findUnique as jest.Mock).mockResolvedValue(null);

      const fileData = {
        fileName: "proof.pdf",
        fileType: "application/pdf",
        fileSize: 1024,
        fileUrl: "https://example.com/proof.pdf",
      };

      await expect(
        service.uploadPaymentProof("payment-nonexistent", fileData, "user-1")
      ).rejects.toThrow("Pago no encontrado");
    });

    it("debe lanzar error si pago ya fue completado", async () => {
      const completedPayment = {
        id: "payment-1",
        status: PaymentStatus.COMPLETED,
      };

      (prisma.payment.findUnique as jest.Mock).mockResolvedValue(completedPayment);

      const fileData = {
        fileName: "proof.pdf",
        fileType: "application/pdf",
        fileSize: 1024,
        fileUrl: "https://example.com/proof.pdf",
      };

      await expect(
        service.uploadPaymentProof("payment-1", fileData, "user-1")
      ).rejects.toThrow("El pago ya fue completado");
    });
  });

  describe("verifyPaymentProof", () => {
    it("debe verificar comprobante y actualizar pago", async () => {
      const mockProof = {
        id: "proof-1",
        paymentId: "payment-1",
        status: "PENDING_VERIFICATION",
        payment: {
          id: "payment-1",
          status: PaymentStatus.PENDING,
        },
      };

      (prisma.paymentProof.findUnique as jest.Mock).mockResolvedValue(mockProof);

      const updatedProof = {
        ...mockProof,
        status: "VERIFIED",
        verifiedBy: "user-1",
        verifiedAt: new Date(),
        payment: {
          order: {
            user: {
              name: "Test User",
              customId: "USST-000001",
            },
          },
        },
        uploader: {
          name: "Test User",
          customId: "USST-000001",
        },
        verifier: {
          name: "Admin User",
          customId: "ADMN-000001",
        },
      };

      (prisma.paymentProof.update as jest.Mock).mockResolvedValue(updatedProof);
      (prisma.payment.update as jest.Mock).mockResolvedValue({
        id: "payment-1",
        status: PaymentStatus.COMPLETED,
      });

      const result = await service.verifyPaymentProof("proof-1", "user-1", true);

      expect(result).toEqual(updatedProof);
      expect(prisma.payment.update).toHaveBeenCalledWith({
        where: { id: "payment-1" },
        data: {
          status: PaymentStatus.COMPLETED,
        },
      });
    });

    it("debe rechazar comprobante con razon", async () => {
      const mockProof = {
        id: "proof-1",
        paymentId: "payment-1",
        status: "PENDING_VERIFICATION",
        payment: {
          id: "payment-1",
          status: PaymentStatus.PENDING,
        },
      };

      (prisma.paymentProof.findUnique as jest.Mock).mockResolvedValue(mockProof);

      const updatedProof = {
        ...mockProof,
        status: "REJECTED",
        verifiedBy: "user-1",
        verifiedAt: new Date(),
        rejectionReason: "Documento ilegible",
      };

      (prisma.paymentProof.update as jest.Mock).mockResolvedValue(updatedProof);

      const result = await service.verifyPaymentProof(
        "proof-1",
        "user-1",
        false,
        "Documento ilegible"
      );

      expect(result.status).toBe("REJECTED");
      expect(result.rejectionReason).toBe("Documento ilegible");
      expect(prisma.payment.update).not.toHaveBeenCalled();
    });

    it("debe lanzar error si comprobante no existe", async () => {
      (prisma.paymentProof.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.verifyPaymentProof("proof-nonexistent", "user-1", true)
      ).rejects.toThrow("Comprobante no encontrado");
    });
  });

  describe("cancelPayment", () => {
    it("debe cancelar pago pendiente", async () => {
      const mockPayment = {
        id: "payment-1",
        status: PaymentStatus.PENDING,
        transactionId: "12345",
        metadata: {},
      };

      (prisma.payment.findUnique as jest.Mock).mockResolvedValue(mockPayment);
      (mercadoPagoMock.cancelPayment as jest.Mock).mockResolvedValue(undefined);

      const updatedPayment = {
        ...mockPayment,
        status: PaymentStatus.FAILED,
        metadata: {
          cancelledBy: "user-1",
          cancelledAt: expect.any(String),
        },
      };

      (prisma.payment.update as jest.Mock).mockResolvedValue(updatedPayment);

      const result = await service.cancelPayment("payment-1", "user-1");

      expect(result.status).toBe(PaymentStatus.FAILED);
      expect(mercadoPagoMock.cancelPayment).toHaveBeenCalledWith(12345);
    });

    it("debe lanzar error si pago no existe", async () => {
      (prisma.payment.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.cancelPayment("payment-nonexistent", "user-1")).rejects.toThrow(
        "Pago no encontrado"
      );
    });

    it("debe lanzar error si pago ya fue completado", async () => {
      const completedPayment = {
        id: "payment-1",
        status: PaymentStatus.COMPLETED,
      };

      (prisma.payment.findUnique as jest.Mock).mockResolvedValue(completedPayment);

      await expect(service.cancelPayment("payment-1", "user-1")).rejects.toThrow(
        "No se puede cancelar un pago completado"
      );
    });
  });

  describe("refundPayment", () => {
    it("debe reembolsar pago completado", async () => {
      const mockPayment = {
        id: "payment-1",
        status: PaymentStatus.COMPLETED,
        amount: 100000,
        transactionId: "12345",
        metadata: {},
      };

      (prisma.payment.findUnique as jest.Mock).mockResolvedValue(mockPayment);
      (mercadoPagoMock.refundPayment as jest.Mock).mockResolvedValue(undefined);

      const updatedPayment = {
        ...mockPayment,
        status: PaymentStatus.REFUNDED,
        metadata: {
          refundedBy: "user-1",
          refundedAt: expect.any(String),
          refundAmount: 100000,
        },
      };

      (prisma.payment.update as jest.Mock).mockResolvedValue(updatedPayment);

      const result = await service.refundPayment("payment-1", "user-1");

      expect(result.status).toBe(PaymentStatus.REFUNDED);
      expect(mercadoPagoMock.refundPayment).toHaveBeenCalledWith(12345, undefined);
    });

    it("debe reembolsar monto parcial", async () => {
      const mockPayment = {
        id: "payment-1",
        status: PaymentStatus.COMPLETED,
        amount: 100000,
        transactionId: "12345",
        metadata: {},
      };

      (prisma.payment.findUnique as jest.Mock).mockResolvedValue(mockPayment);
      (mercadoPagoMock.refundPayment as jest.Mock).mockResolvedValue(undefined);

      const updatedPayment = {
        ...mockPayment,
        status: PaymentStatus.REFUNDED,
        metadata: {
          refundedBy: "user-1",
          refundedAt: expect.any(String),
          refundAmount: 50000,
        },
      };

      (prisma.payment.update as jest.Mock).mockResolvedValue(updatedPayment);

      const result = await service.refundPayment("payment-1", "user-1", 50000);

      expect(mercadoPagoMock.refundPayment).toHaveBeenCalledWith(12345, 50000);
    });

    it("debe lanzar error si pago no esta completado", async () => {
      const pendingPayment = {
        id: "payment-1",
        status: PaymentStatus.PENDING,
      };

      (prisma.payment.findUnique as jest.Mock).mockResolvedValue(pendingPayment);

      await expect(service.refundPayment("payment-1", "user-1")).rejects.toThrow(
        "Solo se pueden reembolsar pagos completados"
      );
    });
  });

  describe("mapMercadoPagoStatus", () => {
    it("debe mapear estados de MercadoPago correctamente", () => {
      const service = new PaymentService() as any;

      expect(service.mapMercadoPagoStatus("approved")).toBe(PaymentStatus.COMPLETED);
      expect(service.mapMercadoPagoStatus("pending")).toBe(PaymentStatus.PENDING);
      expect(service.mapMercadoPagoStatus("in_process")).toBe(PaymentStatus.PENDING);
      expect(service.mapMercadoPagoStatus("rejected")).toBe(PaymentStatus.FAILED);
      expect(service.mapMercadoPagoStatus("cancelled")).toBe(PaymentStatus.FAILED);
      expect(service.mapMercadoPagoStatus("refunded")).toBe(PaymentStatus.REFUNDED);
      expect(service.mapMercadoPagoStatus("unknown")).toBe(PaymentStatus.PENDING);
    });
  });

  describe("getPaymentMethods", () => {
    it("debe obtener metodos de pago", async () => {
      const mockMethods = [
        { id: "credit_card", name: "Tarjeta de Crédito" },
        { id: "debit_card", name: "Tarjeta de Débito" },
      ];

      (mercadoPagoMock.getPaymentMethods as jest.Mock).mockResolvedValue(mockMethods);

      const result = await service.getPaymentMethods();

      expect(result).toEqual(mockMethods);
    });
  });

  describe("getBanks", () => {
    it("debe obtener bancos para PSE", async () => {
      const mockBanks = [
        { id: "banco-1", name: "Banco de Prueba" },
      ];

      (mercadoPagoMock.getBanks as jest.Mock).mockResolvedValue(mockBanks);

      const result = await service.getBanks();

      expect(result).toEqual(mockBanks);
    });
  });

  describe("getBankAccounts", () => {
    it("debe obtener cuentas bancarias institucionales", async () => {
      const mockAccounts = [
        {
          id: "account-1",
          bankName: "Banco de Prueba",
          accountNumber: "123456789",
          accountType: "Ahorros",
          isActive: true,
          displayOrder: 1,
        },
      ];

      (prisma.bankAccountConfig.findMany as jest.Mock).mockResolvedValue(mockAccounts);

      const result = await service.getBankAccounts();

      expect(result).toEqual(mockAccounts);
      expect(prisma.bankAccountConfig.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
        orderBy: { displayOrder: "asc" },
      });
    });
  });
});

