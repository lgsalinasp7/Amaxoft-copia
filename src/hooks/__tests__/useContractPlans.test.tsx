/**
 * Tests unitarios para useContractPlans.tsx
 * Valida carga de planes de contrato desde la API
 */

import { renderHook, waitFor } from "@testing-library/react";
import { useContractPlans } from "../useContractPlans";

global.fetch = jest.fn();

const mockFallbackPlans = [
  {
    id: "fallback-1",
    name: "Plan Fallback",
    duration: 12,
    discount: 5,
    description: "Plan de respaldo",
    isActive: true,
  },
];

jest.mock("@/constants/membership", () => ({
  CONTRACT_PLANS: mockFallbackPlans,
}));

describe("useContractPlans", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  it("debe cargar planes de contrato exitosamente", async () => {
    const mockPlans = {
      success: true,
      data: [
        {
          id: "plan-1",
          name: "Plan 12 Meses",
          duration: 12,
          discount: 5,
          description: "Plan de 12 meses",
          isActive: true,
        },
      ],
    };

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => mockPlans,
    });

    const { result } = renderHook(() => useContractPlans());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.contractPlans).toHaveLength(1);
    expect(result.current.contractPlans[0].name).toBe("Plan 12 Meses");
  });

  it("debe manejar errores al cargar planes", async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error("Error de red"));

    const { result } = renderHook(() => useContractPlans());

    await waitFor(
      () => {
        expect(result.current.isLoading).toBe(false);
      },
      { timeout: 3000 }
    );

    // Debe usar fallback estático
    expect(result.current.contractPlans.length).toBeGreaterThan(0);
  });

  it("debe manejar timeout correctamente", async () => {
    const abortError = new Error("Timeout");
    abortError.name = "AbortError";
    (global.fetch as jest.Mock).mockRejectedValue(abortError);

    const { result } = renderHook(() => useContractPlans());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Debe usar fallback estático sin mostrar error
    expect(result.current.contractPlans.length).toBeGreaterThan(0);
    expect(result.current.error).toBeNull();
  });
});
