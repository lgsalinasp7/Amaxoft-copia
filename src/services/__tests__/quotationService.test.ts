/**
 * Tests unitarios para quotationService.ts
 * Valida logica critica de cotizaciones
 */

import { QuotationService, pricingService, PricingService } from "../quotationService";
import { prisma } from "@/lib/prisma";
import { ValidationError } from "@/lib/errors";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    quotation: {
      findFirst: jest.fn(),
    },
    membership: {
      findUnique: jest.fn(),
    },
    contractPlan: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
    },
    discountCode: {
      findUnique: jest.fn(),
    },
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    debug: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
  },
}));

describe("QuotationService", () => {
  let service: QuotationService;
  let pricing: PricingService;

  beforeEach(() => {
    service = new QuotationService();
    pricing = new PricingService();
    jest.clearAllMocks();
  });

  describe("generateConsecutiveNumber", () => {
    it("debe generar numero consecutivo inicial si no hay cotizaciones", async () => {
      (prisma.quotation.findFirst as jest.Mock).mockResolvedValue(null);

      const result = await service.generateConsecutiveNumber();

      expect(result).toBe("COT-000001");
    });

    it("debe generar siguiente numero consecutivo", async () => {
      (prisma.quotation.findFirst as jest.Mock).mockResolvedValue({
        consecutiveNumber: "COT-000001",
      });

      const result = await service.generateConsecutiveNumber();

      expect(result).toBe("COT-000002");
    });

    it("debe manejar numeros grandes correctamente", async () => {
      (prisma.quotation.findFirst as jest.Mock).mockResolvedValue({
        consecutiveNumber: "COT-999999",
      });

      const result = await service.generateConsecutiveNumber();

      expect(result).toBe("COT-1000000");
    });

    it("debe mantener formato de 6 digitos", async () => {
      (prisma.quotation.findFirst as jest.Mock).mockResolvedValue({
        consecutiveNumber: "COT-000010",
      });

      const result = await service.generateConsecutiveNumber();

      expect(result).toBe("COT-000011");
      expect(result.split("-")[1].length).toBe(6);
    });
  });

  describe("PricingService.calculatePricing", () => {
    describe("Sin membresia", () => {
      it("debe calcular precios sin descuentos", async () => {
        const products = [
          { productId: "prod-1", quantity: 1, unitPrice: 100000 },
          { productId: "prod-2", quantity: 2, unitPrice: 50000 },
        ];
        const services = [{ serviceId: "serv-1", quantity: 1, unitPrice: 50000 }];

        const result = await pricing.calculatePricing(products, null, null, undefined, services);

        expect(result.membershipPrice).toBe(0);
        expect(result.membershipDiscount).toBe(0);
        expect(result.contractDiscount).toBe(0);
        expect(result.subtotalProducts).toBe(200000); // 100000 + 100000
        expect(result.subtotalServices).toBe(50000);
        expect(result.subtotal).toBe(250000);
        expect(result.finalTotal).toBe(250000);
        expect(result.taxes).toBe(250000 * 0.19);
        expect(result.grandTotal).toBe(250000 * 1.19);
      });

      it("debe calcular solo productos sin servicios", async () => {
        const products = [{ productId: "prod-1", quantity: 1, unitPrice: 100000 }];

        const result = await pricing.calculatePricing(products, null, null);

        expect(result.subtotalProducts).toBe(100000);
        expect(result.subtotalServices).toBe(0);
        expect(result.subtotal).toBe(100000);
      });

      it("debe calcular solo servicios sin productos", async () => {
        const services = [{ serviceId: "serv-1", quantity: 1, unitPrice: 50000 }];

        const result = await pricing.calculatePricing([], null, null, undefined, services);

        expect(result.subtotalProducts).toBe(0);
        expect(result.subtotalServices).toBe(50000);
        expect(result.subtotal).toBe(50000);
      });
    });

    describe("Con membresia", () => {
      const mockMembership = {
        id: "membership-1",
        name: "PRO",
        price: 960000,
        discount: 5,
      };

      const mockContractPlan = {
        id: "plan-1",
        name: "Plan 12 Meses",
        duration: 12,
        discount: 5,
        isActive: true,
      };

      beforeEach(() => {
        (prisma.membership.findUnique as jest.Mock).mockResolvedValue(mockMembership);
        (prisma.contractPlan.findUnique as jest.Mock).mockResolvedValue(mockContractPlan);
      });

      it("debe calcular precios con membresia y plan", async () => {
        const products = [{ productId: "prod-1", quantity: 1, unitPrice: 150000 }];

        const result = await pricing.calculatePricing(
          products,
          "membership-1",
          "plan-1",
          undefined,
          []
        );

        expect(result.membershipPrice).toBe(960000);
        expect(result.membershipDiscount).toBe(960000 * 0.05); // 5% de 960000
        expect(result.contractDiscount).toBe(150000 * 0.05); // 5% de productos
        expect(result.subtotalProducts).toBe(150000);
        expect(result.finalTotal).toBe(150000 - 7500); // productos - descuento plan
      });

      it("debe lanzar error si membresia no existe", async () => {
        (prisma.membership.findUnique as jest.Mock).mockResolvedValue(null);

        await expect(
          pricing.calculatePricing(
            [{ productId: "prod-1", quantity: 1, unitPrice: 100000 }],
            "invalid",
            null
          )
        ).rejects.toThrow("Membresía no encontrada");
      });

      it("debe lanzar error si hay membresia pero no plan", async () => {
        (prisma.contractPlan.findUnique as jest.Mock).mockResolvedValue(null);
        (prisma.contractPlan.findFirst as jest.Mock).mockResolvedValue(null);

        await expect(
          pricing.calculatePricing(
            [{ productId: "prod-1", quantity: 1, unitPrice: 100000 }],
            "membership-1",
            null
          )
        ).rejects.toThrow(ValidationError);
      });

      it("debe buscar plan por duracion si ID es hardcodeado", async () => {
        (prisma.contractPlan.findUnique as jest.Mock).mockResolvedValue(null);
        (prisma.contractPlan.findFirst as jest.Mock).mockResolvedValue(mockContractPlan);

        const products = [{ productId: "prod-1", quantity: 1, unitPrice: 100000 }];

        const result = await pricing.calculatePricing(
          products,
          "membership-1",
          "plan-3",
          undefined,
          []
        );

        expect(prisma.contractPlan.findFirst).toHaveBeenCalledWith({
          where: {
            duration: 12,
            isActive: true,
          },
        });
        expect(result).toBeDefined();
      });
    });

    describe("Con codigo de descuento", () => {
      const mockMembership = {
        id: "membership-1",
        name: "PRO",
        price: 960000,
        discount: 5,
      };

      const mockContractPlan = {
        id: "plan-1",
        name: "Plan 12 Meses",
        duration: 12,
        discount: 5,
        isActive: true,
      };

      const mockDiscountCode = {
        id: "code-1",
        isActive: true,
        discountType: "PERCENTAGE" as const,
        discountValue: 10,
        validFrom: new Date(Date.now() - 1000 * 60 * 60 * 24), // Ayer
        validUntil: new Date(Date.now() + 1000 * 60 * 60 * 24), // Mañana
      };

      beforeEach(() => {
        (prisma.membership.findUnique as jest.Mock).mockResolvedValue(mockMembership);
        (prisma.contractPlan.findUnique as jest.Mock).mockResolvedValue(mockContractPlan);
        (prisma.discountCode.findUnique as jest.Mock).mockResolvedValue(mockDiscountCode);
      });

      it("debe aplicar descuento porcentual del codigo", async () => {
        const products = [{ productId: "prod-1", quantity: 1, unitPrice: 100000 }];

        const result = await pricing.calculatePricing(
          products,
          "membership-1",
          "plan-1",
          "code-1",
          []
        );

        // Descuento codigo: 10% de 100000 = 10000
        expect(result.finalTotal).toBe(100000 - 5000 - 10000); // productos - descuento plan - descuento codigo
      });

      it("debe aplicar descuento fijo del codigo", async () => {
        const fixedDiscountCode = {
          ...mockDiscountCode,
          discountType: "FIXED" as const,
          discountValue: 5000,
        };
        (prisma.discountCode.findUnique as jest.Mock).mockResolvedValue(fixedDiscountCode);

        const products = [{ productId: "prod-1", quantity: 1, unitPrice: 100000 }];

        const result = await pricing.calculatePricing(
          products,
          "membership-1",
          "plan-1",
          "code-1",
          []
        );

        // Descuento codigo: 5000 fijo
        expect(result.finalTotal).toBe(100000 - 5000 - 5000); // productos - descuento plan - descuento codigo
      });

      it("no debe aplicar codigo si esta inactivo", async () => {
        const inactiveCode = {
          ...mockDiscountCode,
          isActive: false,
        };
        (prisma.discountCode.findUnique as jest.Mock).mockResolvedValue(inactiveCode);

        const products = [{ productId: "prod-1", quantity: 1, unitPrice: 100000 }];

        const result = await pricing.calculatePricing(
          products,
          "membership-1",
          "plan-1",
          "code-1",
          []
        );

        // No debe aplicar descuento del codigo
        expect(result.finalTotal).toBe(100000 - 5000); // Solo descuento plan
      });

      it("no debe aplicar codigo si esta expirado", async () => {
        const expiredCode = {
          ...mockDiscountCode,
          validUntil: new Date(Date.now() - 1000 * 60 * 60 * 24), // Ayer
        };
        (prisma.discountCode.findUnique as jest.Mock).mockResolvedValue(expiredCode);

        const products = [{ productId: "prod-1", quantity: 1, unitPrice: 100000 }];

        const result = await pricing.calculatePricing(
          products,
          "membership-1",
          "plan-1",
          "code-1",
          []
        );

        // No debe aplicar descuento del codigo
        expect(result.finalTotal).toBe(100000 - 5000);
      });
    });
  });
});
