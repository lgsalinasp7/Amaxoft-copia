/**
 * Tests unitarios para pdfService.ts
 * Valida lógica de generación de PDFs
 */

import { PDFService } from "../pdfService";
import { prisma } from "@/lib/prisma";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    quotation: {
      findUnique: jest.fn(),
    },
    electronicInvoice: {
      findUnique: jest.fn(),
    },
    accountReceivable: {
      findUnique: jest.fn(),
    },
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    error: jest.fn(),
  },
}));

describe("PDFService", () => {
  let pdfService: PDFService;

  beforeEach(() => {
    pdfService = new PDFService();
    jest.clearAllMocks();
  });

  describe("generateQuotationPDF", () => {
    it("debe generar PDF de cotización exitosamente", async () => {
      const mockQuotation = {
        id: "quot-1",
        consecutiveNumber: "COT-001",
        clientName: "Juan Pérez",
        clientEmail: "juan@example.com",
        clientPhone: "1234567890",
        clientCompany: null,
        finalTotal: 1000000,
        grandTotal: 1190000,
        subtotal: 1000000,
        totalDiscount: 0,
        taxAmount: 190000,
        status: "PENDING",
        createdAt: new Date("2024-01-01"),
        validity: new Date("2024-01-31"),
        membership: {
          id: "mem-1",
          name: "Básica",
          price: 100000,
        },
        contractPlan: {
          id: "plan-1",
          name: "Plan Mensual",
        },
        discountCode: null,
        quotationItems: [
          {
            id: "item-1",
            quantity: 1,
            unitPrice: 1000000,
            totalPrice: 1000000,
            product: {
              id: "prod-1",
              name: "Producto 1",
              description: "Descripción del producto",
            },
          },
        ],
        user: {
          name: "Juan Pérez",
          customId: "USR-001",
          email: "juan@example.com",
          profile: null,
        },
      };

      (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);

      const result = await pdfService.generateQuotationPDF("quot-1");

      expect(result).toHaveProperty("html");
      expect(result.html).toContain("COT-001");
      expect(result.html).toContain("Juan Pérez");
      expect(prisma.quotation.findUnique).toHaveBeenCalledWith({
        where: { id: "quot-1" },
        include: {
          user: {
            select: {
              name: true,
              customId: true,
              email: true,
              profile: true,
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
    });

    it("debe generar PDF con opciones personalizadas", async () => {
      const mockQuotation = {
        id: "quot-1",
        consecutiveNumber: "COT-001",
        clientName: "Juan Pérez",
        clientEmail: "juan@example.com",
        clientPhone: "1234567890",
        clientCompany: null,
        finalTotal: 1000000,
        grandTotal: 1190000,
        subtotal: 1000000,
        totalDiscount: 0,
        taxAmount: 190000,
        status: "PENDING",
        createdAt: new Date("2024-01-01"),
        validity: new Date("2024-01-31"),
        membership: {
          id: "mem-1",
          name: "Básica",
          price: 100000,
        },
        contractPlan: {
          id: "plan-1",
          name: "Plan Mensual",
        },
        discountCode: null,
        quotationItems: [],
        user: {
          name: "Juan Pérez",
          customId: "USR-001",
          email: "juan@example.com",
          profile: null,
        },
      };

      (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(mockQuotation);

      const options = {
        format: "Letter" as const,
        orientation: "landscape" as const,
        margins: { top: 30, right: 30, bottom: 30, left: 30 },
        header: {
          text: "Header personalizado",
          fontSize: 14,
          alignment: "center" as const,
        },
        footer: {
          text: "Footer personalizado",
          fontSize: 10,
          alignment: "right" as const,
        },
      };

      const result = await pdfService.generateQuotationPDF("quot-1", options);

      expect(result.html).toContain("Header personalizado");
      expect(result.html).toContain("Footer personalizado");
      expect(result.html).toContain("size: Letter landscape");
    });

    it("debe lanzar error si cotización no existe", async () => {
      (prisma.quotation.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(pdfService.generateQuotationPDF("quot-1")).rejects.toThrow(
        "Cotización no encontrada"
      );
    });
  });

  describe("generateInvoicePDF", () => {
    it("debe generar PDF de factura exitosamente", async () => {
      const mockInvoice = {
        id: "inv-1",
        invoiceNumber: "FAC-001",
        issueDate: new Date("2024-01-01"),
        dueDate: new Date("2024-01-31"),
        status: "PAID",
        cufe: "CUFE-123456",
        dianStatus: "ACCEPTED",
        dianProcessedAt: new Date("2024-01-01"),
        qrCode: "QR-123456",
        lineExtensionAmount: 1000000,
        taxExclusiveAmount: 1000000,
        taxInclusiveAmount: 1190000,
        payableAmount: 1190000,
        invoiceLines: [
          {
            id: "line-1",
            quantity: 1,
            unitPrice: 1000000,
            lineExtensionAmount: 1000000,
            description: "Producto 1",
            product: {
              id: "prod-1",
              name: "Producto 1",
            },
          },
        ],
        user: {
          name: "Juan Pérez",
          customId: "USR-001",
          email: "juan@example.com",
          profile: null,
        },
      };

      (prisma.electronicInvoice.findUnique as jest.Mock).mockResolvedValue(mockInvoice);

      const result = await pdfService.generateInvoicePDF("inv-1");

      expect(result).toHaveProperty("html");
      expect(result.html).toContain("FAC-001");
      expect(result.html).toContain("Juan Pérez");
      expect(result.html).toContain("CUFE-123456");
      expect(prisma.electronicInvoice.findUnique).toHaveBeenCalledWith({
        where: { id: "inv-1" },
        include: {
          user: {
            select: {
              name: true,
              customId: true,
              email: true,
              profile: true,
            },
          },
          invoiceLines: {
            include: {
              product: true,
            },
          },
        },
      });
    });

    it("debe lanzar error si factura no existe", async () => {
      (prisma.electronicInvoice.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(pdfService.generateInvoicePDF("inv-1")).rejects.toThrow("Factura no encontrada");
    });
  });

  describe("generateCxCPDF", () => {
    it("debe generar PDF de CxC exitosamente", async () => {
      const mockCxC = {
        id: "cxc-1",
        consecutiveNumber: "CXC-001",
        generatedDate: new Date("2024-01-01"),
        dueDate: new Date("2024-01-31"),
        paidDate: null,
        amount: 1000000,
        status: "PENDING",
        membership: {
          id: "mem-1",
          name: "Básica",
        },
        order: {
          id: "order-1",
          user: {
            name: "Juan Pérez",
            customId: "USR-001",
          },
        },
        user: {
          name: "Juan Pérez",
          customId: "USR-001",
          email: "juan@example.com",
          profile: null,
        },
      };

      (prisma.accountReceivable.findUnique as jest.Mock).mockResolvedValue(mockCxC);

      const result = await pdfService.generateCxCPDF("cxc-1");

      expect(result).toHaveProperty("html");
      expect(result.html).toContain("CXC-001");
      expect(result.html).toContain("Juan Pérez");
      // El número se formatea con toLocaleString, puede ser "1.000.000" o "1,000,000"
      expect(result.html).toMatch(/1[.,]000[.,]000/);
      expect(prisma.accountReceivable.findUnique).toHaveBeenCalledWith({
        where: { id: "cxc-1" },
        include: {
          user: {
            select: {
              name: true,
              customId: true,
              email: true,
              profile: true,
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
    });

    it("debe lanzar error si CxC no existe", async () => {
      (prisma.accountReceivable.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(pdfService.generateCxCPDF("cxc-1")).rejects.toThrow("CxC no encontrada");
    });
  });
});
