/**
 * Tests unitarios para hybridStorageService.ts
 * Valida lógica de almacenamiento híbrido de cotizaciones
 */

import { hybridStorageService } from "../hybridStorageService";

// Mock localStorage con soporte para Object.keys()
let localStorageStore: { [key: string]: string } = {};

const localStorageMock = {
  getItem: jest.fn((key: string) => localStorageStore[key] || null),
  setItem: jest.fn((key: string, value: string) => {
    localStorageStore[key] = value.toString();
  }),
  removeItem: jest.fn((key: string) => {
    delete localStorageStore[key];
  }),
  clear: jest.fn(() => {
    localStorageStore = {};
  }),
  get length() {
    return Object.keys(localStorageStore).length;
  },
  key: jest.fn((index: number) => Object.keys(localStorageStore)[index] || null),
};

// Hacer que Object.keys funcione con localStorage
Object.defineProperty(window, "localStorage", {
  value: new Proxy(localStorageMock, {
    ownKeys: () => Reflect.ownKeys(localStorageStore),
    getOwnPropertyDescriptor: (target, prop) => {
      if (prop in localStorageStore) {
        return {
          enumerable: true,
          configurable: true,
          value: localStorageStore[prop as string],
        };
      }
      return undefined;
    },
  }),
  writable: true,
  configurable: true,
});

describe("HybridStorageService", () => {
  beforeEach(() => {
    // Limpiar store manualmente
    localStorageStore = {};
    jest.clearAllMocks();
  });

  describe("saveMembershipData", () => {
    it("debe guardar datos de membresía exitosamente", () => {
      const membershipId = "membership-1";
      const data = {
        selectedProducts: [{ id: "product-1" }],
        selectedContractPlan: { id: "plan-1" },
        clientData: { name: "Cliente Test" },
      };

      hybridStorageService.saveMembershipData(membershipId, data);

      expect(localStorageMock.setItem).toHaveBeenCalled();
      const savedData = JSON.parse(localStorageMock.getItem(`quotation_${membershipId}`) || "{}");
      expect(savedData.membershipId).toBe(membershipId);
      expect(savedData.selectedProducts).toEqual(data.selectedProducts);
    });

    it("debe actualizar datos existentes parcialmente", () => {
      const membershipId = "membership-1";
      const initialData = {
        selectedProducts: [{ id: "product-1" }],
        selectedContractPlan: null,
        clientData: null,
      };

      hybridStorageService.saveMembershipData(membershipId, initialData);

      const updateData = {
        selectedContractPlan: { id: "plan-1" },
      };

      hybridStorageService.saveMembershipData(membershipId, updateData);

      const savedData = JSON.parse(localStorageMock.getItem(`quotation_${membershipId}`) || "{}");
      expect(savedData.selectedProducts).toEqual(initialData.selectedProducts);
      expect(savedData.selectedContractPlan).toEqual(updateData.selectedContractPlan);
    });
  });

  describe("getMembershipData", () => {
    it("debe obtener datos de membresía exitosamente", () => {
      const membershipId = "membership-1";
      const data = {
        membershipId,
        selectedProducts: [{ id: "product-1" }],
        selectedContractPlan: { id: "plan-1" },
        clientData: { name: "Cliente Test" },
        timestamp: Date.now(),
        sessionId: "session-1",
      };

      localStorageMock.setItem(`quotation_${membershipId}`, JSON.stringify(data));

      const result = hybridStorageService.getMembershipData(membershipId);

      expect(result).toEqual(expect.objectContaining({ membershipId }));
      expect(result?.selectedProducts).toEqual(data.selectedProducts);
    });

    it("debe retornar null si no hay datos", () => {
      const result = hybridStorageService.getMembershipData("membership-nonexistent");
      expect(result).toBeNull();
    });

    it("debe retornar null si los datos han expirado", () => {
      const membershipId = "membership-1";
      const expiredData = {
        membershipId,
        selectedProducts: [],
        selectedContractPlan: null,
        clientData: null,
        timestamp: Date.now() - 25 * 60 * 60 * 1000, // 25 horas atrás
        sessionId: "session-1",
      };

      localStorageMock.setItem(`quotation_${membershipId}`, JSON.stringify(expiredData));

      const result = hybridStorageService.getMembershipData(membershipId);

      expect(result).toBeNull();
      expect(localStorageMock.removeItem).toHaveBeenCalledWith(`quotation_${membershipId}`);
    });
  });

  describe("clearMembershipData", () => {
    it("debe limpiar datos de membresía específica", () => {
      const membershipId = "membership-1";
      const data = {
        membershipId,
        selectedProducts: [],
        selectedContractPlan: null,
        clientData: null,
        timestamp: Date.now(),
        sessionId: "session-1",
      };

      localStorageMock.setItem(`quotation_${membershipId}`, JSON.stringify(data));

      hybridStorageService.clearMembershipData(membershipId);

      expect(localStorageMock.removeItem).toHaveBeenCalledWith(`quotation_${membershipId}`);
    });
  });

  describe("clearAllQuotationData", () => {
    it("debe limpiar todos los datos de cotizaciones", () => {
      localStorageMock.setItem("quotation_membership-1", JSON.stringify({}));
      localStorageMock.setItem("quotation_membership-2", JSON.stringify({}));
      localStorageMock.setItem("other_key", "value");

      hybridStorageService.clearAllQuotationData();

      expect(localStorageMock.getItem("quotation_membership-1")).toBeNull();
      expect(localStorageMock.getItem("quotation_membership-2")).toBeNull();
      expect(localStorageMock.getItem("other_key")).toBe("value");
    });
  });

  describe("cleanupExpiredData", () => {
    it("debe limpiar datos expirados automáticamente", () => {
      const expiredData = {
        membershipId: "membership-1",
        selectedProducts: [],
        selectedContractPlan: null,
        clientData: null,
        timestamp: Date.now() - 25 * 60 * 60 * 1000,
        sessionId: "session-1",
      };

      const validData = {
        membershipId: "membership-2",
        selectedProducts: [],
        selectedContractPlan: null,
        clientData: null,
        timestamp: Date.now(),
        sessionId: "session-2",
      };

      localStorageMock.setItem("quotation_membership-1", JSON.stringify(expiredData));
      localStorageMock.setItem("quotation_membership-2", JSON.stringify(validData));

      hybridStorageService.cleanupExpiredData();

      expect(localStorageMock.getItem("quotation_membership-1")).toBeNull();
      expect(localStorageMock.getItem("quotation_membership-2")).not.toBeNull();
    });
  });

  describe("getStorageStats", () => {
    it("debe obtener estadísticas de almacenamiento", () => {
      const data1 = {
        membershipId: "membership-1",
        selectedProducts: [],
        selectedContractPlan: null,
        clientData: null,
        timestamp: Date.now(),
        sessionId: "session-1",
      };

      const data2 = {
        membershipId: "membership-2",
        selectedProducts: [],
        selectedContractPlan: null,
        clientData: null,
        timestamp: Date.now() - 25 * 60 * 60 * 1000,
        sessionId: "session-2",
      };

      localStorageMock.setItem("quotation_membership-1", JSON.stringify(data1));
      localStorageMock.setItem("quotation_membership-2", JSON.stringify(data2));

      const stats = hybridStorageService.getStorageStats();

      expect(stats.totalMemberships).toBe(2);
      expect(stats.expiredMemberships).toBe(1);
      expect(stats.totalSize).toBeGreaterThanOrEqual(0);
    });
  });

  describe("exportAllData", () => {
    it("debe exportar todos los datos", () => {
      const data1 = {
        membershipId: "membership-1",
        selectedProducts: [],
        selectedContractPlan: null,
        clientData: null,
        timestamp: Date.now(),
        sessionId: "session-1",
      };

      const data2 = {
        membershipId: "membership-2",
        selectedProducts: [],
        selectedContractPlan: null,
        clientData: null,
        timestamp: Date.now(),
        sessionId: "session-2",
      };

      localStorageMock.setItem("quotation_membership-1", JSON.stringify(data1));
      localStorageMock.setItem("quotation_membership-2", JSON.stringify(data2));

      const exported = hybridStorageService.exportAllData();

      expect(exported["membership-1"]).toBeDefined();
      expect(exported["membership-2"]).toBeDefined();
      expect(Object.keys(exported).length).toBe(2);
    });
  });
});
