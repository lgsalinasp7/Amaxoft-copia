/**
 * Tests unitarios para membership.ts
 * Valida calculos de precios, descuentos e IVA para cotizaciones
 */

import {
  formatPrice,
  calculateQuotationPricing,
  MEMBERSHIP_PLANS,
  CONTRACT_PLANS,
  PRODUCTS,
} from "../membership";
import { MembershipPlan, ContractPlan, Product, ServiceItem } from "@/types/membership";

describe("membership", () => {
  // Datos de prueba
  const mockMembershipBasica: MembershipPlan = {
    id: "basica",
    name: "BASICA",
    price: 600000,
    period: "COP/ano",
    discount: 0, // Sin descuento
    features: ["Feature 1"],
    color: "#166099",
    bgGradient: "from-blue-500",
    detailedSpecs: {
      title: "Test",
      description: "Test",
      features: [],
      image: "",
      benefits: [],
    },
  };

  const mockMembershipPro: MembershipPlan = {
    id: "pro",
    name: "PRO",
    price: 960000,
    period: "COP/ano",
    discount: 5, // 5% descuento
    features: ["Feature 1"],
    color: "#cc131c",
    bgGradient: "from-red-500",
    popular: true,
    detailedSpecs: {
      title: "Test",
      description: "Test",
      features: [],
      image: "",
      benefits: [],
    },
  };

  const mockMembershipPlus: MembershipPlan = {
    id: "plus",
    name: "PLUS",
    price: 1200000,
    period: "COP/ano",
    discount: 10, // 10% descuento
    features: ["Feature 1"],
    color: "#3698d0",
    bgGradient: "from-blue-400",
    detailedSpecs: {
      title: "Test",
      description: "Test",
      features: [],
      image: "",
      benefits: [],
    },
  };

  const mockContractPlan3: ContractPlan = {
    id: "plan-3",
    name: "Plan 3 Meses",
    duration: 3,
    discount: 0, // Sin descuento
    description: "Test",
    isActive: true,
  };

  const mockContractPlan12: ContractPlan = {
    id: "plan-12",
    name: "Plan 12 Meses",
    duration: 12,
    discount: 5, // 5% descuento
    description: "Test",
    isActive: true,
  };

  const mockContractPlan24: ContractPlan = {
    id: "plan-24",
    name: "Plan 24 Meses",
    duration: 24,
    discount: 10, // 10% descuento
    description: "Test",
    isActive: true,
  };

  const mockProduct1: Product = {
    id: "producto-1",
    name: "Producto Test 1",
    description: "Test",
    basePrice: 150000,
    category: "contable",
    features: [],
    isActive: true,
    image: "",
    color: "blue",
    bgColor: "white",
    detailedSpecs: {
      title: "Test",
      description: "Test",
      features: [],
      benefits: [],
      image: "",
    },
  };

  const mockProduct2: Product = {
    id: "producto-2",
    name: "Producto Test 2",
    description: "Test",
    basePrice: 200000,
    category: "pos-restaurante",
    features: [],
    isActive: true,
    image: "",
    color: "red",
    bgColor: "white",
    detailedSpecs: {
      title: "Test",
      description: "Test",
      features: [],
      benefits: [],
      image: "",
    },
  };

  const mockService1: ServiceItem = {
    id: "servicio-1",
    name: "Servicio Test 1",
    description: "Test",
    price: 100000,
    pricingType: "FIXED",
    quantity: 1,
  };

  const mockService2: ServiceItem = {
    id: "servicio-2",
    name: "Servicio Test 2",
    description: "Test",
    price: 50000,
    pricingType: "PER_HOUR",
    quantity: 3, // 3 horas
  };

  describe("formatPrice", () => {
    it("debe formatear precio en formato COP", () => {
      const result = formatPrice(1000000);
      expect(result).toContain("1.000.000");
      expect(result).toContain("$");
    });

    it("debe formatear precio cero", () => {
      const result = formatPrice(0);
      expect(result).toContain("0");
    });

    it("debe formatear precios grandes", () => {
      const result = formatPrice(10000000);
      expect(result).toContain("10.000.000");
    });

    it("debe manejar numeros negativos", () => {
      const result = formatPrice(-500000);
      expect(result).toContain("500.000");
    });

    it("debe usar formato sin decimales", () => {
      const result = formatPrice(150000.75);
      // No debe tener decimales
      expect(result).not.toContain(",75");
    });
  });

  describe("calculateQuotationPricing", () => {
    describe("Calculo basico con productos", () => {
      it("debe calcular subtotal de productos correctamente", () => {
        const result = calculateQuotationPricing(
          [mockProduct1, mockProduct2],
          mockMembershipBasica,
          null
        );

        expect(result.productSubtotal).toBe(350000); // 150000 + 200000
      });

      it("debe calcular subtotal de servicios correctamente", () => {
        const result = calculateQuotationPricing([], mockMembershipBasica, null, [
          mockService1,
          mockService2,
        ]);

        // Servicio 1: 100000 * 1 = 100000
        // Servicio 2: 50000 * 3 = 150000
        expect(result.serviceSubtotal).toBe(250000);
      });

      it("debe calcular subtotal total (productos + servicios)", () => {
        const result = calculateQuotationPricing(
          [mockProduct1],
          mockMembershipBasica,
          null,
          [mockService1]
        );

        expect(result.subtotal).toBe(250000); // 150000 + 100000
      });
    });

    describe("Descuentos de membresia", () => {
      it("debe aplicar descuento de membresia al precio de la membresia (no al subtotal)", () => {
        // REGLA CRITICA: El descuento de membresia se aplica al precio de la membresia
        const result = calculateQuotationPricing([mockProduct1], mockMembershipPro, null);

        // Membresia PRO: 960000 con 5% descuento
        // Descuento membresia = 960000 * 0.05 = 48000
        expect(result.membershipDiscount).toBe(48000);
      });

      it("membresia basica no tiene descuento", () => {
        const result = calculateQuotationPricing([mockProduct1], mockMembershipBasica, null);

        expect(result.membershipDiscount).toBe(0);
      });

      it("membresia plus tiene 10% descuento", () => {
        const result = calculateQuotationPricing([mockProduct1], mockMembershipPlus, null);

        // Membresia PLUS: 1200000 con 10% descuento
        // Descuento membresia = 1200000 * 0.10 = 120000
        expect(result.membershipDiscount).toBe(120000);
      });
    });

    describe("Descuentos de plan de contrato", () => {
      it("debe aplicar descuento de plan al subtotal (productos + servicios)", () => {
        const result = calculateQuotationPricing(
          [mockProduct1],
          mockMembershipBasica,
          mockContractPlan12
        );

        // Subtotal productos: 150000
        // Plan 12 meses: 5% descuento
        // Descuento contrato = 150000 * 0.05 = 7500
        expect(result.contractDiscount).toBe(7500);
      });

      it("plan sin descuento no afecta el precio", () => {
        const result = calculateQuotationPricing(
          [mockProduct1],
          mockMembershipBasica,
          mockContractPlan3
        );

        expect(result.contractDiscount).toBe(0);
      });

      it("plan 24 meses tiene 10% descuento", () => {
        const result = calculateQuotationPricing(
          [mockProduct1, mockProduct2],
          mockMembershipBasica,
          mockContractPlan24
        );

        // Subtotal: 350000
        // Descuento: 350000 * 0.10 = 35000
        expect(result.contractDiscount).toBe(35000);
      });

      it("descuento de plan tambien aplica a servicios", () => {
        const result = calculateQuotationPricing(
          [mockProduct1],
          mockMembershipBasica,
          mockContractPlan24,
          [mockService1]
        );

        // Subtotal: 150000 + 100000 = 250000
        // Descuento: 250000 * 0.10 = 25000
        expect(result.contractDiscount).toBe(25000);
      });
    });

    describe("Calculo de descuentos totales", () => {
      it("debe sumar descuentos de membresia y plan correctamente", () => {
        const result = calculateQuotationPricing(
          [mockProduct1],
          mockMembershipPro,
          mockContractPlan12
        );

        // Descuento membresia: 960000 * 0.05 = 48000
        // Descuento plan: 150000 * 0.05 = 7500
        // Total descuentos: 48000 + 7500 = 55500
        expect(result.totalDiscount).toBe(55500);
        expect(result.membershipDiscount + result.contractDiscount).toBe(result.totalDiscount);
      });
    });

    describe("Calculo de IVA (19%)", () => {
      it("debe calcular IVA correctamente sobre base gravable", () => {
        const result = calculateQuotationPricing([mockProduct1], mockMembershipBasica, null);

        // Base: Membresia (600000) + Productos (150000) = 750000
        // IVA: 750000 * 0.19 = 142500
        expect(result.taxes).toBe(142500);
      });

      it("IVA se calcula sobre membresia con descuento", () => {
        const result = calculateQuotationPricing([mockProduct1], mockMembershipPro, null);

        // Membresia PRO: 960000 - 48000 descuento = 912000
        // Base: 912000 + 150000 = 1062000
        // IVA: 1062000 * 0.19 = 201780
        expect(result.taxes).toBeCloseTo(201780, 0);
      });

      it("IVA se calcula sobre productos con descuento de plan", () => {
        const result = calculateQuotationPricing(
          [mockProduct1],
          mockMembershipBasica,
          mockContractPlan12
        );

        // Membresia: 600000
        // Productos: 150000 - 7500 (5%) = 142500
        // Base: 600000 + 142500 = 742500
        // IVA: 742500 * 0.19 = 141075
        expect(result.taxes).toBeCloseTo(141075, 0);
      });
    });

    describe("Calculo de totales finales", () => {
      it("finalTotal es subtotal menos descuento de plan (sin membresia)", () => {
        const result = calculateQuotationPricing(
          [mockProduct1],
          mockMembershipBasica,
          mockContractPlan12
        );

        // Subtotal: 150000
        // Descuento plan: 7500
        // finalTotal: 150000 - 7500 = 142500
        expect(result.finalTotal).toBe(142500);
      });

      it("subtotalWithTaxes incluye base + IVA", () => {
        const result = calculateQuotationPricing([mockProduct1], mockMembershipBasica, null);

        // Base: 750000
        // IVA: 142500
        // subtotalWithTaxes: 892500
        expect(result.subtotalWithTaxes).toBe(892500);
      });

      it("grandTotal es igual a subtotalWithTaxes", () => {
        const result = calculateQuotationPricing([mockProduct1], mockMembershipBasica, null);

        expect(result.grandTotal).toBe(result.subtotalWithTaxes);
      });
    });

    describe("Edge cases", () => {
      it("debe manejar array de productos vacio", () => {
        const result = calculateQuotationPricing([], mockMembershipBasica, null);

        expect(result.productSubtotal).toBe(0);
        expect(result.subtotal).toBe(0);
      });

      it("debe manejar array de servicios vacio", () => {
        const result = calculateQuotationPricing([mockProduct1], mockMembershipBasica, null, []);

        expect(result.serviceSubtotal).toBe(0);
      });

      it("debe manejar plan de contrato null", () => {
        const result = calculateQuotationPricing([mockProduct1], mockMembershipBasica, null);

        expect(result.contractDiscount).toBe(0);
      });

      it("debe manejar servicio sin cantidad (default 1)", () => {
        const serviceNoQuantity: ServiceItem = {
          id: "service-no-qty",
          name: "Test",
          description: "Test",
          price: 100000,
          pricingType: "FIXED",
          // Sin quantity definido
        };

        const result = calculateQuotationPricing([], mockMembershipBasica, null, [
          serviceNoQuantity,
        ]);

        expect(result.serviceSubtotal).toBe(100000);
      });

      it("debe manejar productos con precio cero", () => {
        const freeProduct: Product = {
          ...mockProduct1,
          basePrice: 0,
        };

        const result = calculateQuotationPricing([freeProduct], mockMembershipBasica, null);

        expect(result.productSubtotal).toBe(0);
      });

      it("debe manejar servicios con precio cero", () => {
        const freeService: ServiceItem = {
          ...mockService1,
          price: 0,
        };

        const result = calculateQuotationPricing([], mockMembershipBasica, null, [freeService]);

        expect(result.serviceSubtotal).toBe(0);
      });
    });

    describe("Casos de uso reales", () => {
      it("Cotizacion completa con membresia PRO + plan 12 meses + productos + servicios", () => {
        const result = calculateQuotationPricing(
          [mockProduct1, mockProduct2], // 350000
          mockMembershipPro, // 960000 con 5% descuento = 48000
          mockContractPlan12, // 5% descuento en subtotal
          [mockService1, mockService2] // 250000
        );

        // Subtotal productos: 350000
        // Subtotal servicios: 250000
        // Subtotal total: 600000
        expect(result.subtotal).toBe(600000);

        // Descuento membresia: 960000 * 0.05 = 48000
        expect(result.membershipDiscount).toBe(48000);

        // Descuento plan: 600000 * 0.05 = 30000
        expect(result.contractDiscount).toBe(30000);

        // Total descuentos: 48000 + 30000 = 78000
        expect(result.totalDiscount).toBe(78000);

        // finalTotal (sin membresia): 600000 - 30000 = 570000
        expect(result.finalTotal).toBe(570000);

        // Base para IVA: (960000 - 48000) + 570000 = 912000 + 570000 = 1482000
        // IVA: 1482000 * 0.19 = 281580
        expect(result.taxes).toBeCloseTo(281580, 0);

        // Gran total: 1482000 + 281580 = 1763580
        expect(result.grandTotal).toBeCloseTo(1763580, 0);
      });

      it("Cotizacion solo membresia PLUS sin productos ni servicios", () => {
        const result = calculateQuotationPricing([], mockMembershipPlus, null, []);

        // Descuento membresia: 1200000 * 0.10 = 120000
        expect(result.membershipDiscount).toBe(120000);

        // Base: 1200000 - 120000 = 1080000
        // IVA: 1080000 * 0.19 = 205200
        expect(result.taxes).toBeCloseTo(205200, 0);

        // Gran total: 1080000 + 205200 = 1285200
        expect(result.grandTotal).toBeCloseTo(1285200, 0);
      });
    });
  });

  describe("Constantes predefinidas", () => {
    describe("MEMBERSHIP_PLANS", () => {
      it("debe tener 3 planes de membresia", () => {
        expect(MEMBERSHIP_PLANS.length).toBe(3);
      });

      it("planes deben tener IDs unicos", () => {
        const ids = MEMBERSHIP_PLANS.map((p) => p.id);
        expect(new Set(ids).size).toBe(ids.length);
      });

      it("plan basica no tiene descuento", () => {
        const basica = MEMBERSHIP_PLANS.find((p) => p.id === "basica");
        expect(basica?.discount).toBe(0);
      });

      it("plan pro tiene 5% descuento", () => {
        const pro = MEMBERSHIP_PLANS.find((p) => p.id === "pro");
        expect(pro?.discount).toBe(5);
      });

      it("plan plus tiene 10% descuento", () => {
        const plus = MEMBERSHIP_PLANS.find((p) => p.id === "plus");
        expect(plus?.discount).toBe(10);
      });

      it("todos los planes tienen precio mayor a 0", () => {
        MEMBERSHIP_PLANS.forEach((plan) => {
          expect(plan.price).toBeGreaterThan(0);
        });
      });
    });

    describe("CONTRACT_PLANS", () => {
      it("debe tener 4 planes de contrato", () => {
        expect(CONTRACT_PLANS.length).toBe(4);
      });

      it("planes deben tener duraciones validas", () => {
        const durations = CONTRACT_PLANS.map((p) => p.duration);
        expect(durations).toContain(3);
        expect(durations).toContain(6);
        expect(durations).toContain(12);
        expect(durations).toContain(24);
      });

      it("descuentos aumentan con la duracion", () => {
        const plan3 = CONTRACT_PLANS.find((p) => p.duration === 3);
        const plan24 = CONTRACT_PLANS.find((p) => p.duration === 24);

        expect(plan3?.discount).toBeLessThan(plan24?.discount || 0);
      });
    });

    describe("PRODUCTS", () => {
      it("debe tener al menos 1 producto", () => {
        expect(PRODUCTS.length).toBeGreaterThan(0);
      });

      it("todos los productos deben tener precio base", () => {
        PRODUCTS.forEach((product) => {
          expect(product.basePrice).toBeDefined();
          expect(typeof product.basePrice).toBe("number");
        });
      });

      it("todos los productos deben estar activos", () => {
        PRODUCTS.forEach((product) => {
          expect(product.isActive).toBe(true);
        });
      });
    });
  });
});

