/**
 * Tests unitarios para invoiceService.ts
 * Valida lógica de facturas electrónicas
 */

import { InvoiceService } from "../invoiceService";
import { prisma } from "@/lib/prisma";
import { InvoiceStatus } from "@prisma/client";
import { dianMock } from "../mocks/dianMock";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    electronicInvoice: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
      groupBy: jest.fn(),
      aggregate: jest.fn(),
    },
  },
}));

jest.mock("../mocks/dianMock", () => ({
  dianMock: {
    validateInvoice: jest.fn(),
    getCompanyInfo: jest.fn(),
    validateCUFE: jest.fn(),
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    error: jest.fn(),
  },
}));

describe("InvoiceService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("generateConsecutiveNumber", () => {
    it("debe generar número consecutivo cuando hay facturas previas", async () => {
      const mockLastInvoice = {
        consecutiveNumber: 100,
      };

      (prisma.electronicInvoice.findFirst as jest.Mock).mockResolvedValue(mockLastInvoice);

      const service = new InvoiceService();
      const result = await service.generateConsecutiveNumber();

      expect(result).toBe(101);
    });

    it("debe retornar 1 cuando no hay facturas previas", async () => {
      (prisma.electronicInvoice.findFirst as jest.Mock).mockResolvedValue(null);

      const service = new InvoiceService();
      const result = await service.generateConsecutiveNumber();

      expect(result).toBe(1);
    });
  });

  describe("generateInvoiceNumber", () => {
    it("debe generar número de factura con formato correcto", async () => {
      (prisma.electronicInvoice.findFirst as jest.Mock).mockResolvedValue({
        consecutiveNumber: 5,
      });

      const service = new InvoiceService();
      const result = await service.generateInvoiceNumber();

      expect(result).toBe("FE-000006");
    });
  });

  describe("createInvoice", () => {
    it("debe crear factura exitosamente", async () => {
      const mockDianResponse = {
        cufe: "cufe-123",
        qrCode: "qr-code-123",
        xml: "<xml>content</xml>",
        statusCode: "00",
        dianResponse: {},
      };

      const mockInvoice = {
        id: "invoice-1",
        invoiceNumber: "FE-000001",
        status: InvoiceStatus.APPROVED,
      };

      (prisma.electronicInvoice.findFirst as jest.Mock).mockResolvedValue(null);
      (dianMock.validateInvoice as jest.Mock).mockResolvedValue(mockDianResponse);
      (prisma.electronicInvoice.create as jest.Mock).mockResolvedValue(mockInvoice);

      const service = new InvoiceService();
      const result = await service.createInvoice({
        userId: "user-1",
        customer: {
          identificationType: "CC",
          identificationNumber: "12345678",
          name: "Cliente Test",
          email: "cliente@test.com",
          address: "Calle 123",
          city: "Bogotá",
          department: "Cundinamarca",
        },
        items: [
          {
            description: "Producto 1",
            quantity: 1,
            unitPrice: 100000,
            taxPercentage: 19,
          },
        ],
        subtotal: 100000,
        taxAmount: 19000,
        total: 119000,
      });

      expect(result).toEqual(mockInvoice);
      expect(dianMock.validateInvoice).toHaveBeenCalled();
      expect(prisma.electronicInvoice.create).toHaveBeenCalled();
    });
  });

  describe("getInvoiceById", () => {
    it("debe obtener factura por ID", async () => {
      const mockInvoice = {
        id: "invoice-1",
        invoiceNumber: "FE-000001",
      };

      (prisma.electronicInvoice.findUnique as jest.Mock).mockResolvedValue(mockInvoice);

      const service = new InvoiceService();
      const result = await service.getInvoiceById("invoice-1");

      expect(result).toEqual(mockInvoice);
      expect(prisma.electronicInvoice.findUnique).toHaveBeenCalledWith({
        where: { id: "invoice-1" },
        include: expect.any(Object),
      });
    });

    it("debe retornar null si factura no existe", async () => {
      (prisma.electronicInvoice.findUnique as jest.Mock).mockResolvedValue(null);

      const service = new InvoiceService();
      const result = await service.getInvoiceById("invoice-1");

      expect(result).toBeNull();
    });
  });

  describe("getInvoices", () => {
    it("debe listar facturas con filtros", async () => {
      const mockInvoices = [
        {
          id: "invoice-1",
          invoiceNumber: "FE-000001",
          status: InvoiceStatus.APPROVED,
        },
      ];

      (prisma.electronicInvoice.findMany as jest.Mock).mockResolvedValue(mockInvoices);
      (prisma.electronicInvoice.count as jest.Mock).mockResolvedValue(1);

      const service = new InvoiceService();
      const result = await service.getInvoices({
        page: 1,
        limit: 10,
      });

      expect(result.invoices).toEqual(mockInvoices);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });

    it("debe filtrar facturas por usuario", async () => {
      const mockInvoices = [
        {
          id: "invoice-1",
          userId: "user-1",
        },
      ];

      (prisma.electronicInvoice.findMany as jest.Mock).mockResolvedValue(mockInvoices);
      (prisma.electronicInvoice.count as jest.Mock).mockResolvedValue(1);

      const service = new InvoiceService();
      await service.getInvoices({
        userId: "user-1",
      });

      expect(prisma.electronicInvoice.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: "user-1",
          }),
        })
      );
    });
  });

  describe("validateWithDIAN", () => {
    it("debe validar factura con DIAN exitosamente", async () => {
      const mockInvoice = {
        id: "invoice-1",
        invoiceNumber: "FE-000001",
        consecutiveNumber: 1,
        issueDate: new Date(),
        dueDate: new Date(),
        lineExtensionAmount: 100000,
        taxExclusiveAmount: 100000,
        taxInclusiveAmount: 119000,
        payableAmount: 119000,
        invoiceLines: [
          {
            id: "line-1",
            productId: "product-1",
            description: "Producto 1",
            quantity: 1,
            unitPrice: 100000,
            taxPercentage: 19,
          },
        ],
      };

      const mockDianResponse = {
        cufe: "cufe-123",
        qrCode: "qr-code-123",
        xml: "<xml>content</xml>",
        statusCode: "00",
        dianResponse: {},
      };

      const mockUpdatedInvoice = {
        ...mockInvoice,
        status: InvoiceStatus.APPROVED,
      };

      (prisma.electronicInvoice.findUnique as jest.Mock).mockResolvedValue(mockInvoice);
      (dianMock.validateInvoice as jest.Mock).mockResolvedValue(mockDianResponse);
      (prisma.electronicInvoice.update as jest.Mock).mockResolvedValue(mockUpdatedInvoice);

      const service = new InvoiceService();
      const result = await service.validateWithDIAN("invoice-1");

      expect(result).toEqual(mockUpdatedInvoice);
      expect(dianMock.validateInvoice).toHaveBeenCalled();
      expect(prisma.electronicInvoice.update).toHaveBeenCalled();
    });

    it("debe rechazar validación si factura no existe", async () => {
      (prisma.electronicInvoice.findUnique as jest.Mock).mockResolvedValue(null);

      const service = new InvoiceService();

      await expect(service.validateWithDIAN("invoice-1")).rejects.toThrow("Factura no encontrada");
    });
  });

  describe("getInvoiceXML", () => {
    it("debe obtener XML de factura", async () => {
      const mockInvoice = {
        xmlContent: "<xml>content</xml>",
      };

      (prisma.electronicInvoice.findUnique as jest.Mock).mockResolvedValue(mockInvoice);

      const service = new InvoiceService();
      const result = await service.getInvoiceXML("invoice-1");

      expect(result).toBe("<xml>content</xml>");
    });

    it("debe retornar null si no hay XML", async () => {
      (prisma.electronicInvoice.findUnique as jest.Mock).mockResolvedValue({
        xmlContent: null,
      });

      const service = new InvoiceService();
      const result = await service.getInvoiceXML("invoice-1");

      expect(result).toBeNull();
    });
  });

  describe("getInvoiceQRCode", () => {
    it("debe obtener QR Code de factura", async () => {
      const mockInvoice = {
        qrCode: "qr-code-123",
      };

      (prisma.electronicInvoice.findUnique as jest.Mock).mockResolvedValue(mockInvoice);

      const service = new InvoiceService();
      const result = await service.getInvoiceQRCode("invoice-1");

      expect(result).toBe("qr-code-123");
    });
  });

  describe("sendInvoiceByEmail", () => {
    it("debe enviar factura por email exitosamente", async () => {
      const mockInvoice = {
        id: "invoice-1",
        invoiceNumber: "FE-000001",
        status: InvoiceStatus.APPROVED,
        user: {
          email: "cliente@test.com",
        },
      };

      const service = new InvoiceService();
      // Mock getInvoiceById
      jest.spyOn(service, "getInvoiceById").mockResolvedValue(mockInvoice as any);

      const result = await service.sendInvoiceByEmail("invoice-1");

      expect(result.success).toBe(true);
      expect(result.message).toContain("FE-000001");
    });

    it("debe rechazar envío si factura no existe", async () => {
      const service = new InvoiceService();
      jest.spyOn(service, "getInvoiceById").mockResolvedValue(null);

      await expect(service.sendInvoiceByEmail("invoice-1")).rejects.toThrow(
        "Factura no encontrada"
      );
    });

    it("debe rechazar envío si factura no está aprobada", async () => {
      const mockInvoice = {
        id: "invoice-1",
        invoiceNumber: "FE-000001",
        status: InvoiceStatus.DRAFT,
        user: {
          email: "cliente@test.com",
        },
      };

      const service = new InvoiceService();
      jest.spyOn(service, "getInvoiceById").mockResolvedValue(mockInvoice as any);

      await expect(service.sendInvoiceByEmail("invoice-1")).rejects.toThrow(
        "Solo se pueden enviar facturas aprobadas"
      );
    });
  });

  describe("cancelInvoice", () => {
    it("debe cancelar factura exitosamente", async () => {
      const mockInvoice = {
        id: "invoice-1",
        status: InvoiceStatus.APPROVED,
        notes: null,
      };

      const mockCancelledInvoice = {
        ...mockInvoice,
        status: InvoiceStatus.CANCELLED,
      };

      (prisma.electronicInvoice.findUnique as jest.Mock).mockResolvedValue(mockInvoice);
      (prisma.electronicInvoice.update as jest.Mock).mockResolvedValue(mockCancelledInvoice);

      const service = new InvoiceService();
      const result = await service.cancelInvoice("invoice-1", "user-1", "Razón de cancelación");

      expect(result.status).toBe(InvoiceStatus.CANCELLED);
      expect(prisma.electronicInvoice.update).toHaveBeenCalled();
    });

    it("debe rechazar cancelación si factura no existe", async () => {
      (prisma.electronicInvoice.findUnique as jest.Mock).mockResolvedValue(null);

      const service = new InvoiceService();

      await expect(service.cancelInvoice("invoice-1", "user-1", "Razón")).rejects.toThrow(
        "Factura no encontrada"
      );
    });

    it("debe rechazar cancelación si factura ya está cancelada", async () => {
      const mockInvoice = {
        id: "invoice-1",
        status: InvoiceStatus.CANCELLED,
      };

      (prisma.electronicInvoice.findUnique as jest.Mock).mockResolvedValue(mockInvoice);

      const service = new InvoiceService();

      await expect(service.cancelInvoice("invoice-1", "user-1", "Razón")).rejects.toThrow(
        "La factura ya está cancelada"
      );
    });
  });

  describe("updateInvoice", () => {
    it("debe actualizar factura exitosamente", async () => {
      const mockInvoice = {
        id: "invoice-1",
        status: InvoiceStatus.APPROVED,
      };

      const mockUpdatedInvoice = {
        ...mockInvoice,
        status: InvoiceStatus.PENDING_DIAN,
      };

      (prisma.electronicInvoice.findUnique as jest.Mock).mockResolvedValue(mockInvoice);
      (prisma.electronicInvoice.update as jest.Mock).mockResolvedValue(mockUpdatedInvoice);

      const service = new InvoiceService();
      const result = await service.updateInvoice("invoice-1", {
        status: InvoiceStatus.PENDING_DIAN,
      });

      expect(result).toEqual(mockUpdatedInvoice);
      expect(prisma.electronicInvoice.update).toHaveBeenCalled();
    });

    it("debe rechazar actualización si factura no existe", async () => {
      (prisma.electronicInvoice.findUnique as jest.Mock).mockResolvedValue(null);

      const service = new InvoiceService();

      await expect(
        service.updateInvoice("invoice-1", { status: InvoiceStatus.APPROVED })
      ).rejects.toThrow("Factura no encontrada");
    });
  });

  describe("deleteInvoice", () => {
    it("debe eliminar factura (soft delete) exitosamente", async () => {
      const mockInvoice = {
        id: "invoice-1",
        status: InvoiceStatus.APPROVED,
      };

      (prisma.electronicInvoice.findUnique as jest.Mock).mockResolvedValue(mockInvoice);
      (prisma.electronicInvoice.update as jest.Mock).mockResolvedValue({
        ...mockInvoice,
        status: InvoiceStatus.CANCELLED,
      });

      const service = new InvoiceService();
      await service.deleteInvoice("invoice-1");

      expect(prisma.electronicInvoice.update).toHaveBeenCalledWith({
        where: { id: "invoice-1" },
        data: expect.objectContaining({
          status: InvoiceStatus.CANCELLED,
        }),
      });
    });

    it("debe rechazar eliminación si factura no existe", async () => {
      (prisma.electronicInvoice.findUnique as jest.Mock).mockResolvedValue(null);

      const service = new InvoiceService();

      await expect(service.deleteInvoice("invoice-1")).rejects.toThrow("Factura no encontrada");
    });
  });

  describe("getInvoiceStats", () => {
    it("debe obtener estadísticas de facturación", async () => {
      (prisma.electronicInvoice.count as jest.Mock).mockResolvedValue(10);
      (prisma.electronicInvoice.groupBy as jest.Mock).mockResolvedValue([
        { status: InvoiceStatus.APPROVED, _count: { status: 8 } },
        { status: InvoiceStatus.PENDING_DIAN, _count: { status: 2 } },
      ]);
      (prisma.electronicInvoice.aggregate as jest.Mock)
        .mockResolvedValueOnce({
          _sum: { payableAmount: 1000000 },
        })
        .mockResolvedValueOnce({
          _avg: { payableAmount: 100000 },
        });

      const service = new InvoiceService();
      const result = await service.getInvoiceStats();

      expect(result.totalInvoices).toBe(10);
      expect(result.totalAmount).toBe(1000000);
      expect(result.averageAmount).toBe(100000);
    });
  });

  describe("getCompanyInfo", () => {
    it("debe obtener información de la empresa", () => {
      const mockCompanyInfo = {
        nit: "123456789",
        name: "Amaxoft",
      };

      (dianMock.getCompanyInfo as jest.Mock).mockReturnValue(mockCompanyInfo);

      const service = new InvoiceService();
      const result = service.getCompanyInfo();

      expect(result).toEqual(mockCompanyInfo);
    });
  });

  describe("validateCUFE", () => {
    it("debe validar CUFE correctamente", () => {
      (dianMock.validateCUFE as jest.Mock).mockReturnValue(true);

      const service = new InvoiceService();
      const result = service.validateCUFE("cufe-123");

      expect(result).toBe(true);
      expect(dianMock.validateCUFE).toHaveBeenCalledWith("cufe-123");
    });
  });
});
