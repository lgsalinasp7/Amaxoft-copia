/**
 * Tests unitarios para useProducts.tsx
 * Valida carga de productos desde la API
 */

import { renderHook, waitFor } from "@testing-library/react";
import { useProducts } from "../useProducts";

global.fetch = jest.fn();

describe("useProducts", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  it("debe cargar productos exitosamente", async () => {
    const mockProducts = {
      success: true,
      data: {
        products: [
          {
            id: "prod-1",
            name: "Producto 1",
            description: "Descripción",
            basePrice: 100000,
            category: { id: "cat-1", name: "Categoría 1" },
          },
        ],
      },
    };

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => mockProducts,
    });

    const { result } = renderHook(() => useProducts());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.products).toHaveLength(1);
    expect(result.current.products[0].name).toBe("Producto 1");
  });

  it("debe manejar errores al cargar productos", async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error("Error de red"));

    const { result } = renderHook(() => useProducts());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBeTruthy();
  });

  it("debe filtrar por categoría si se proporciona", async () => {
    const mockProducts = {
      success: true,
      data: {
        products: [],
      },
    };

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => mockProducts,
    });

    renderHook(() => useProducts({ categoryId: "cat-1" }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining("categoryId=cat-1"));
    });
  });
});
