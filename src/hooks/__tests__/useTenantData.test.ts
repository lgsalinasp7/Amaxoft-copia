/**
 * Tests unitarios para useTenantData.ts
 * Valida carga y cache de datos de tenant
 */

import { renderHook, waitFor, act } from "@testing-library/react";
import { useTenantData, useActiveTenant, clearTenantCache } from "../useTenantData";
import { httpService } from "@/lib/http";

jest.mock("@/lib/http");

const mockHttpService = httpService as jest.Mocked<typeof httpService>;

describe("useTenantData", () => {
  beforeEach(() => {
    clearTenantCache();
    jest.clearAllMocks();
  });

  describe("Carga inicial", () => {
    it("debe cargar datos del tenant al montar", async () => {
      const mockTenant = {
        id: "tenant-1",
        slug: "test-tenant",
        name: "Test Tenant",
        status: "ACTIVE" as const,
        createdAt: "2024-01-01",
        updatedAt: "2024-01-01",
      };

      mockHttpService.get.mockResolvedValue({
        success: true,
        data: mockTenant,
      });

      const { result } = renderHook(() => useTenantData("test-tenant"));

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.tenant).toEqual(mockTenant);
      expect(result.current.isActive).toBe(true);
      expect(result.current.isFromCache).toBe(false);
    });

    it("debe retornar null si slug es null", () => {
      const { result } = renderHook(() => useTenantData(null));

      expect(result.current.tenant).toBeNull();
      expect(result.current.isLoading).toBe(false);
      expect(mockHttpService.get).not.toHaveBeenCalled();
    });

    it("debe manejar error de carga", async () => {
      mockHttpService.get.mockRejectedValue(new Error("Network error"));

      const { result } = renderHook(() => useTenantData("test-tenant"));

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.error).toBe("Network error");
      expect(result.current.tenant).toBeNull();
    });
  });

  describe("Cache", () => {
    it("debe usar cache si datos estan frescos", async () => {
      const mockTenant = {
        id: "tenant-1",
        slug: "test-tenant",
        name: "Test Tenant",
        status: "ACTIVE" as const,
        createdAt: "2024-01-01",
        updatedAt: "2024-01-01",
      };

      mockHttpService.get.mockResolvedValue({
        success: true,
        data: mockTenant,
      });

      // Primera carga
      const { result: result1 } = renderHook(() =>
        useTenantData("test-tenant", { cacheMs: 60000 })
      );

      await waitFor(() => {
        expect(result1.current.isLoading).toBe(false);
      });

      // Segunda carga - debe usar cache
      const { result: result2 } = renderHook(() =>
        useTenantData("test-tenant", { cacheMs: 60000 })
      );

      expect(result2.current.isFromCache).toBe(true);
      expect(mockHttpService.get).toHaveBeenCalledTimes(1);
    });

    it("debe invalidar cache y recargar", async () => {
      const mockTenant = {
        id: "tenant-1",
        slug: "test-tenant",
        name: "Test Tenant",
        status: "ACTIVE" as const,
        createdAt: "2024-01-01",
        updatedAt: "2024-01-01",
      };

      mockHttpService.get.mockResolvedValue({
        success: true,
        data: mockTenant,
      });

      const { result } = renderHook(() => useTenantData("test-tenant"));

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      act(() => {
        result.current.invalidateCache();
      });

      await act(async () => {
        await result.current.refetch();
      });

      expect(mockHttpService.get).toHaveBeenCalledTimes(2);
    });
  });

  describe("includeStats", () => {
    it("debe incluir stats si se solicita", async () => {
      const mockTenant = {
        id: "tenant-1",
        slug: "test-tenant",
        name: "Test Tenant",
        status: "ACTIVE" as const,
        stats: {
          usersCount: 10,
          projectsCount: 5,
          ordersCount: 20,
        },
        createdAt: "2024-01-01",
        updatedAt: "2024-01-01",
      };

      mockHttpService.get.mockResolvedValue({
        success: true,
        data: mockTenant,
      });

      renderHook(() => useTenantData("test-tenant", { includeStats: true }));

      await waitFor(() => {
        expect(mockHttpService.get).toHaveBeenCalled();
      });

      expect(mockHttpService.get).toHaveBeenCalledWith("/api/tenant/test-tenant?includeStats=true");
    });
  });

  describe("autoFetch", () => {
    it("debe cargar automaticamente si autoFetch es true", async () => {
      mockHttpService.get.mockResolvedValue({
        success: true,
        data: {
          id: "tenant-1",
          slug: "test-tenant",
          name: "Test",
          status: "ACTIVE" as const,
          createdAt: "2024-01-01",
          updatedAt: "2024-01-01",
        },
      });

      renderHook(() => useTenantData("test-tenant", { autoFetch: true }));

      await waitFor(() => {
        expect(mockHttpService.get).toHaveBeenCalled();
      });
    });

    it("no debe cargar si autoFetch es false", () => {
      renderHook(() => useTenantData("test-tenant", { autoFetch: false }));

      expect(mockHttpService.get).not.toHaveBeenCalled();
    });
  });

  describe("isActive", () => {
    it("debe retornar true si tenant esta activo", async () => {
      mockHttpService.get.mockResolvedValue({
        success: true,
        data: {
          id: "tenant-1",
          slug: "test-tenant",
          name: "Test",
          status: "ACTIVE" as const,
          createdAt: "2024-01-01",
          updatedAt: "2024-01-01",
        },
      });

      const { result } = renderHook(() => useTenantData("test-tenant"));

      await waitFor(() => {
        expect(result.current.isActive).toBe(true);
      });
    });

    it("debe retornar false si tenant no esta activo", async () => {
      mockHttpService.get.mockResolvedValue({
        success: true,
        data: {
          id: "tenant-1",
          slug: "test-tenant",
          name: "Test",
          status: "SUSPENDED" as const,
          createdAt: "2024-01-01",
          updatedAt: "2024-01-01",
        },
      });

      const { result } = renderHook(() => useTenantData("test-tenant"));

      await waitFor(() => {
        expect(result.current.isActive).toBe(false);
      });
    });
  });
});

describe("useActiveTenant", () => {
  beforeEach(() => {
    clearTenantCache();
    jest.clearAllMocks();
  });

  it("debe retornar tenant solo si esta activo", async () => {
    mockHttpService.get.mockResolvedValue({
      success: true,
      data: {
        id: "tenant-1",
        slug: "test-tenant",
        name: "Test",
        status: "ACTIVE" as const,
        createdAt: "2024-01-01",
        updatedAt: "2024-01-01",
      },
    });

    const { result } = renderHook(() => useActiveTenant("test-tenant"));

    await waitFor(() => {
      expect(result.current.tenant).not.toBeNull();
    });

    expect(result.current.tenant?.status).toBe("ACTIVE");
  });

  it("debe retornar null si tenant no esta activo", async () => {
    mockHttpService.get.mockResolvedValue({
      success: true,
      data: {
        id: "tenant-1",
        slug: "test-tenant",
        name: "Test",
        status: "SUSPENDED" as const,
        createdAt: "2024-01-01",
        updatedAt: "2024-01-01",
      },
    });

    const { result } = renderHook(() => useActiveTenant("test-tenant"));

    await waitFor(() => {
      expect(result.current.tenant).toBeNull();
    });

    // useActiveTenant retorna error solo si tenant existe pero no esta activo
    // Si hay error de carga, retorna ese error
    expect(result.current.tenant).toBeNull();
  });
});

describe("clearTenantCache", () => {
  it("debe limpiar todo el cache", async () => {
    const mockTenant = {
      id: "tenant-1",
      slug: "test-tenant",
      name: "Test",
      status: "ACTIVE" as const,
      createdAt: "2024-01-01",
      updatedAt: "2024-01-01",
    };

    mockHttpService.get.mockResolvedValue({
      success: true,
      data: mockTenant,
    });

    // Cargar datos para poblar cache
    const { result } = renderHook(() => useTenantData("test-tenant"));

    await waitFor(() => {
      expect(result.current.tenant).not.toBeNull();
    });

    const initialCallCount = mockHttpService.get.mock.calls.length;

    // Limpiar cache
    clearTenantCache();

    // Recargar - debe hacer nueva peticion
    await act(async () => {
      await result.current.refetch();
    });

    // Debe haber hecho al menos una llamada adicional
    expect(mockHttpService.get.mock.calls.length).toBeGreaterThan(initialCallCount);
  });
});
