/**
 * Tests del flujo de cotizacion
 *
 * Verifica:
 * - Flujo completo de seleccion de membresia
 * - Flujo de seleccion de servicios sin membresia
 * - Calculo de precios correcto
 * - Transiciones entre tabs
 */
import { renderHook, act } from "@testing-library/react";
import { useQuotationStore } from "@/stores/quotation-store";
import { MembershipPlan, ContractPlan, Product } from "@/types/membership";
import { ServiceItem } from "@/types/services";

// Mock del store
jest.mock("@/stores/quotation-store", () => {
  const actual = jest.requireActual("@/stores/quotation-store");
  return actual;
});

// Datos de prueba
const mockMembershipBasica: MembershipPlan = {
  id: "basica",
  name: "Basica",
  price: 480000,
  period: "COP/ano",
  discount: 3,
  features: ["Soporte basico", "1 usuario"],
  color: "#3b82f6",
  bgGradient: "from-blue-500",
  popular: false,
  detailedSpecs: {
    title: "Basica",
    description: "Plan basico para empezar",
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
  discount: 5,
  features: ["Soporte premium", "5 usuarios"],
  color: "#cc131c",
  bgGradient: "from-red-500",
  popular: true,
  detailedSpecs: {
    title: "PRO",
    description: "Plan profesional completo",
    features: [],
    image: "",
    benefits: [],
  },
};

const mockContractAnual: ContractPlan = {
  id: "anual",
  name: "Plan Anual",
  duration: 12,
  discount: 10,
  description: "Contrato de 12 meses con 10% de descuento",
  isActive: true,
};

const mockContractSemestral: ContractPlan = {
  id: "semestral",
  name: "Plan Semestral",
  duration: 6,
  discount: 5,
  description: "Contrato de 6 meses con 5% de descuento",
  isActive: true,
};

const mockProducto1: Product = {
  id: "prod1",
  name: "Sistema Contable",
  description: "Software de contabilidad",
  basePrice: 500000,
  category: "contable",
  features: ["Facturacion", "Reportes"],
  isActive: true,
  image: "",
  color: "#000",
  bgColor: "#fff",
  detailedSpecs: {
    title: "Sistema Contable",
    description: "Sistema completo de contabilidad",
    features: [],
    benefits: [],
    image: "",
  },
};

const mockProducto2: Product = {
  id: "prod2",
  name: "POS Restaurante",
  description: "Punto de venta para restaurantes",
  basePrice: 300000,
  category: "pos-restaurante",
  features: ["Ordenes", "Inventario"],
  isActive: true,
  image: "",
  color: "#000",
  bgColor: "#fff",
  detailedSpecs: {
    title: "POS Restaurante",
    description: "Sistema POS especializado",
    features: [],
    benefits: [],
    image: "",
  },
};

const mockServicio1: ServiceItem = {
  id: "serv1",
  name: "Capacitacion",
  description: "Capacitacion de personal",
  price: 200000,
  category: "capacitacion",
  quantity: 1,
};

const mockServicio2: ServiceItem = {
  id: "serv2",
  name: "Implementacion",
  description: "Implementacion del sistema",
  price: 350000,
  category: "implementacion",
  quantity: 2,
};

describe("Flujo de Cotizacion - Con Membresia", () => {
  beforeEach(() => {
    // Limpiar el store antes de cada test
    useQuotationStore.setState({
      isOpen: false,
      activeTab: "membership",
      selectedMembership: null,
      selectedContractPlan: null,
      selectedProducts: [],
      selectedServices: [],
      isAuthenticated: false,
      clientData: null,
    });
  });

  describe("Paso 1: Seleccion de Membresia", () => {
    it("debe abrir el modal con membresia seleccionada", () => {
      const { result } = renderHook(() => useQuotationStore());

      act(() => {
        result.current.openModal(mockMembershipPro);
      });

      expect(result.current.isOpen).toBe(true);
      expect(result.current.selectedMembership).toEqual(mockMembershipPro);
      expect(result.current.activeTab).toBe("membership");
    });

    it("debe permitir cambiar de membresia", () => {
      const { result } = renderHook(() => useQuotationStore());

      act(() => {
        result.current.openModal(mockMembershipBasica);
      });

      expect(result.current.selectedMembership?.id).toBe("basica");

      act(() => {
        result.current.setSelectedMembership(mockMembershipPro);
      });

      expect(result.current.selectedMembership?.id).toBe("pro");
    });
  });

  describe("Paso 2: Seleccion de Plan de Contrato", () => {
    it("debe seleccionar plan de contrato", () => {
      const { result } = renderHook(() => useQuotationStore());

      act(() => {
        result.current.openModal(mockMembershipPro);
        result.current.setActiveTab("contract");
        result.current.setSelectedContractPlan(mockContractAnual);
      });

      expect(result.current.selectedContractPlan).toEqual(mockContractAnual);
    });

    it("debe aplicar descuento del plan de contrato", () => {
      const { result } = renderHook(() => useQuotationStore());

      act(() => {
        result.current.openModal(mockMembershipPro);
        result.current.setSelectedContractPlan(mockContractAnual);
        result.current.toggleProduct(mockProducto1);
      });

      const pricing = result.current.getPricing();

      // Producto: 500000
      // Descuento contrato (10%): 50000
      expect(pricing.contractDiscount).toBe(50000);
    });
  });

  describe("Paso 3: Seleccion de Productos", () => {
    it("debe agregar productos al carrito", () => {
      const { result } = renderHook(() => useQuotationStore());

      act(() => {
        result.current.openModal(mockMembershipPro);
        result.current.setSelectedContractPlan(mockContractAnual);
        result.current.toggleProduct(mockProducto1);
        result.current.toggleProduct(mockProducto2);
      });

      expect(result.current.selectedProducts).toHaveLength(2);
      expect(result.current.getTotalSelectedProducts()).toBe(2);
    });

    it("debe calcular subtotal de productos correctamente", () => {
      const { result } = renderHook(() => useQuotationStore());

      act(() => {
        result.current.openModal(mockMembershipPro);
        result.current.setSelectedContractPlan(mockContractAnual);
        result.current.toggleProduct(mockProducto1);
        result.current.toggleProduct(mockProducto2);
      });

      const pricing = result.current.getPricing();

      // Subtotal: 500000 + 300000 = 800000
      expect(pricing.subtotal).toBe(800000);
    });
  });

  describe("Paso 4: Servicios Opcionales", () => {
    it("debe poder continuar sin servicios (servicios opcionales)", () => {
      const { result } = renderHook(() => useQuotationStore());

      act(() => {
        result.current.openModal(mockMembershipPro);
        result.current.setSelectedContractPlan(mockContractAnual);
        result.current.toggleProduct(mockProducto1);
        result.current.setActiveTab("services");
      });

      // Con membresia, puede continuar sin servicios
      expect(result.current.canProceedToNext()).toBe(true);
    });

    it("debe agregar servicios correctamente", () => {
      const { result } = renderHook(() => useQuotationStore());

      act(() => {
        result.current.openModal(mockMembershipPro);
        result.current.setSelectedContractPlan(mockContractAnual);
        result.current.toggleProduct(mockProducto1);
        result.current.setSelectedServices([mockServicio1, mockServicio2]);
      });

      expect(result.current.selectedServices).toHaveLength(2);
    });
  });

  describe("Paso 5: Cotizacion Final", () => {
    it("debe calcular el precio final correctamente", () => {
      const { result } = renderHook(() => useQuotationStore());

      act(() => {
        result.current.openModal(mockMembershipPro);
        result.current.setSelectedContractPlan(mockContractAnual);
        result.current.toggleProduct(mockProducto1);
      });

      const pricing = result.current.getPricing();

      // Membresia PRO: 960000, descuento 5% = 48000
      // Producto: 500000, descuento contrato 10% = 50000
      // Total descuento: 98000
      expect(pricing.membershipDiscount).toBe(48000);
      expect(pricing.contractDiscount).toBe(50000);
      expect(pricing.totalDiscount).toBe(98000);
    });

    it("debe validar autenticacion antes de generar cotizacion", () => {
      const { result } = renderHook(() => useQuotationStore());

      act(() => {
        result.current.openModal(mockMembershipPro);
        result.current.setSelectedContractPlan(mockContractAnual);
        result.current.toggleProduct(mockProducto1);
        result.current.setActiveTab("quotation");
      });

      // Sin autenticacion, no puede proceder
      expect(result.current.canProceedToNext()).toBe(false);

      act(() => {
        result.current.setAuthenticated(true);
      });

      // Con autenticacion, puede proceder
      expect(result.current.canProceedToNext()).toBe(true);
    });
  });
});

describe("Flujo de Cotizacion - Solo Servicios (Sin Membresia)", () => {
  beforeEach(() => {
    useQuotationStore.setState({
      isOpen: false,
      activeTab: "membership",
      selectedMembership: null,
      selectedContractPlan: null,
      selectedProducts: [],
      selectedServices: [],
      isAuthenticated: false,
      clientData: null,
    });
  });

  it("debe abrir modal de servicios sin membresia", () => {
    const { result } = renderHook(() => useQuotationStore());

    act(() => {
      result.current.openServicesModal();
    });

    expect(result.current.isOpen).toBe(true);
    expect(result.current.selectedMembership).toBeNull();
    expect(result.current.activeTab).toBe("services");
  });

  it("debe requerir al menos un servicio para continuar", () => {
    const { result } = renderHook(() => useQuotationStore());

    act(() => {
      result.current.openServicesModal();
    });

    // Sin servicios, no puede continuar
    expect(result.current.canProceedToNext()).toBe(false);

    act(() => {
      result.current.setSelectedServices([mockServicio1]);
    });

    // Con servicios, puede continuar
    expect(result.current.canProceedToNext()).toBe(true);
  });

  it("debe calcular precio de servicios correctamente", () => {
    const { result } = renderHook(() => useQuotationStore());

    act(() => {
      result.current.openServicesModal();
      result.current.setSelectedServices([mockServicio1, mockServicio2]);
    });

    const pricing = result.current.getPricing();

    // Servicio 1: 200000 * 1 = 200000
    // Servicio 2: 350000 * 2 = 700000
    // Total: 900000
    expect(pricing.subtotalServices).toBe(900000);
    expect(pricing.membershipDiscount).toBe(0); // Sin membresia
    expect(pricing.contractDiscount).toBe(0); // Sin contrato
  });
});

describe("Flujo de Cotizacion - Reseteo", () => {
  it("debe limpiar toda la cotizacion al cerrar", () => {
    const { result } = renderHook(() => useQuotationStore());

    act(() => {
      result.current.openModal(mockMembershipPro);
      result.current.setSelectedContractPlan(mockContractAnual);
      result.current.toggleProduct(mockProducto1);
      result.current.setSelectedServices([mockServicio1]);
      result.current.setAuthenticated(true);
    });

    // Verificar que todo esta configurado
    expect(result.current.selectedMembership).not.toBeNull();
    expect(result.current.selectedContractPlan).not.toBeNull();
    expect(result.current.selectedProducts).toHaveLength(1);
    expect(result.current.selectedServices).toHaveLength(1);

    act(() => {
      result.current.resetQuotation();
    });

    // Verificar que todo se limpio
    expect(result.current.isOpen).toBe(false);
    expect(result.current.selectedMembership).toBeNull();
    expect(result.current.selectedContractPlan).toBeNull();
    expect(result.current.selectedProducts).toEqual([]);
    expect(result.current.selectedServices).toEqual([]);
  });
});

describe("Comparacion de Membresias", () => {
  it("debe mostrar diferencia de descuentos entre membresias", () => {
    const { result } = renderHook(() => useQuotationStore());

    // Probar con membresia basica
    act(() => {
      result.current.openModal(mockMembershipBasica);
      result.current.setSelectedContractPlan(mockContractAnual);
      result.current.toggleProduct(mockProducto1);
    });

    const pricingBasica = result.current.getPricing();

    // Membresia Basica: 480000, descuento 3% = 14400
    expect(pricingBasica.membershipDiscount).toBe(14400);

    // Cambiar a membresia PRO
    act(() => {
      result.current.setSelectedMembership(mockMembershipPro);
    });

    const pricingPro = result.current.getPricing();

    // Membresia PRO: 960000, descuento 5% = 48000
    expect(pricingPro.membershipDiscount).toBe(48000);

    // PRO tiene mayor descuento
    expect(pricingPro.membershipDiscount).toBeGreaterThan(pricingBasica.membershipDiscount);
  });
});

