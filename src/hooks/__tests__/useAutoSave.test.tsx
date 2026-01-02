/**
 * Tests unitarios para useAutoSave.tsx
 * Valida auto-guardado de cotizaciones
 */

import { renderHook, act } from "@testing-library/react";
import { useAutoSave } from "../useAutoSave";
import { useQuotationStore } from "@/stores/quotation-store";

const mockSaveCurrentMembershipData = jest.fn();

jest.mock("@/stores/quotation-store", () => ({
  useQuotationStore: jest.fn(() => ({
    selectedMembership: { id: "membership-1" },
    selectedProducts: [],
    selectedContractPlan: null,
    clientData: {},
    saveCurrentMembershipData: mockSaveCurrentMembershipData,
  })),
}));

describe("useAutoSave", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it("debe guardar automáticamente después del debounce", async () => {
    renderHook(() => useAutoSave({ debounceMs: 1000 }));

    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(mockSaveCurrentMembershipData).toHaveBeenCalled();
  });

  it("no debe guardar si está deshabilitado", async () => {
    renderHook(() => useAutoSave({ enabled: false }));

    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(mockSaveCurrentMembershipData).not.toHaveBeenCalled();
  });

  it("no debe guardar si no hay membresía seleccionada", async () => {
    const { useQuotationStore } = require("@/stores/quotation-store");
    (useQuotationStore as jest.Mock).mockReturnValueOnce({
      selectedMembership: null,
      selectedProducts: [],
      selectedContractPlan: null,
      clientData: {},
      saveCurrentMembershipData: mockSaveCurrentMembershipData,
    });

    renderHook(() => useAutoSave());

    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(mockSaveCurrentMembershipData).not.toHaveBeenCalled();
  });
});
