/**
 * Tests unitarios para useServices.tsx
 * Valida carga de servicios desde la API
 */

import { renderHook, waitFor } from "@testing-library/react";
import { useServices } from "../useServices";

global.fetch = jest.fn();

describe("useServices", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  it("debe cargar servicios exitosamente", async () => {
    const mockServices = {
      success: true,
      data: [
        {
          id: "cat-1",
          name: "Categoría 1",
          description: "Descripción",
          image: null,
          color: "#166099",
          icon: null,
          items: [
            {
              id: "service-1",
              name: "Servicio 1",
              description: "Descripción",
              price: 50000,
              pricingType: "FIXED",
              minQuantity: null,
              maxQuantity: null,
              quantity: 1,
            },
          ],
        },
      ],
    };

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => mockServices,
    });

    const { result } = renderHook(() => useServices());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.serviceCategories).toHaveLength(1);
    expect(result.current.serviceCategories[0].name).toBe("Categoría 1");
  });

  it("debe manejar errores al cargar servicios", async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error("Error de red"));

    const { result } = renderHook(() => useServices());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBeTruthy();
  });

  it("debe obtener servicio por ID", async () => {
    const mockServices = {
      success: true,
      data: [
        {
          id: "cat-1",
          name: "Categoría 1",
          description: null,
          image: null,
          color: null,
          icon: null,
          items: [
            {
              id: "service-1",
              name: "Servicio 1",
              description: null,
              price: 50000,
              pricingType: "FIXED",
              minQuantity: null,
              maxQuantity: null,
              quantity: 1,
            },
          ],
        },
      ],
    };

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => mockServices,
    });

    const { result } = renderHook(() => useServices());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const service = result.current.getServiceById("service-1");
    expect(service).toBeDefined();
    expect(service?.name).toBe("Servicio 1");
  });

  it("debe obtener categoría por ID", async () => {
    const mockServices = {
      success: true,
      data: [
        {
          id: "cat-1",
          name: "Categoría 1",
          description: null,
          image: null,
          color: null,
          icon: null,
          items: [],
        },
      ],
    };

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => mockServices,
    });

    const { result } = renderHook(() => useServices());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const category = result.current.getCategoryById("cat-1");
    expect(category).toBeDefined();
    expect(category?.name).toBe("Categoría 1");
  });
});
