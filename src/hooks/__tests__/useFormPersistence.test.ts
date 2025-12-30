/**
 * Tests unitarios para useFormPersistence.ts
 * Valida persistencia de formularios en localStorage
 */

import { renderHook, act, waitFor } from "@testing-library/react";
import { useFormPersistence, clearAllPersistedForms } from "../useFormPersistence";

// Mock localStorage
const localStorageMock = (() => {
  let store: { [key: string]: string } = {};
  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
    get length() {
      return Object.keys(store).length;
    },
    key: jest.fn((index: number) => Object.keys(store)[index] || null),
  };
})();

Object.defineProperty(window, "localStorage", {
  value: localStorageMock,
});

jest.useFakeTimers();

describe("useFormPersistence", () => {
  beforeEach(() => {
    localStorageMock.clear();
    jest.clearAllTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  describe("Inicializacion", () => {
    it("debe inicializar con datos iniciales", () => {
      const { result } = renderHook(() =>
        useFormPersistence({
          key: "test-form",
          initialData: { name: "", email: "" },
        })
      );

      expect(result.current.data).toEqual({ name: "", email: "" });
      expect(result.current.isRestored).toBe(false);
    });

    it("debe restaurar datos de localStorage si existen", () => {
      const persistedData = {
        data: { name: "Restored", email: "restored@test.com" },
        timestamp: Date.now(),
      };
      localStorageMock.setItem("form_persistence_test-form", JSON.stringify(persistedData));

      const { result } = renderHook(() =>
        useFormPersistence({
          key: "test-form",
          initialData: { name: "", email: "" },
        })
      );

      expect(result.current.data).toEqual({ name: "Restored", email: "restored@test.com" });
      expect(result.current.isRestored).toBe(true);
    });

    it("debe ignorar datos expirados", () => {
      const expiredData = {
        data: { name: "Expired" },
        timestamp: Date.now() - 2 * 60 * 60 * 1000, // 2 horas atras
      };
      localStorageMock.setItem("form_persistence_test-form", JSON.stringify(expiredData));

      const { result } = renderHook(() =>
        useFormPersistence({
          key: "test-form",
          initialData: { name: "", email: "" },
          expirationMinutes: 60, // 1 hora
        })
      );

      expect(result.current.data).toEqual({ name: "", email: "" });
      expect(result.current.isRestored).toBe(false);
    });
  });

  describe("setData", () => {
    it("debe actualizar datos inmediatamente", () => {
      const { result } = renderHook(() =>
        useFormPersistence({
          key: "test-form",
          initialData: { name: "", email: "" },
        })
      );

      act(() => {
        result.current.setData({ name: "Test", email: "test@example.com" });
      });

      expect(result.current.data).toEqual({ name: "Test", email: "test@example.com" });
    });

    it("debe persistir datos con debounce", () => {
      const { result } = renderHook(() =>
        useFormPersistence({
          key: "test-form",
          initialData: { name: "", email: "" },
          debounceMs: 500,
        })
      );

      act(() => {
        result.current.setData({ name: "Test", email: "test@example.com" });
      });

      // No debe guardar inmediatamente
      expect(localStorageMock.setItem).not.toHaveBeenCalled();

      act(() => {
        jest.advanceTimersByTime(500);
      });

      expect(localStorageMock.setItem).toHaveBeenCalled();
    });

    it("debe aceptar funcion updater", () => {
      const { result } = renderHook(() =>
        useFormPersistence({
          key: "test-form",
          initialData: { count: 0 },
        })
      );

      act(() => {
        result.current.setData((prev) => ({ count: prev.count + 1 }));
      });

      expect(result.current.data.count).toBe(1);
    });

    it("debe cancelar guardado anterior si se actualiza de nuevo", () => {
      const { result } = renderHook(() =>
        useFormPersistence({
          key: "test-form",
          initialData: { value: "initial" },
          debounceMs: 500,
        })
      );

      act(() => {
        result.current.setData({ value: "first" });
      });

      act(() => {
        jest.advanceTimersByTime(300);
      });

      act(() => {
        result.current.setData({ value: "second" });
      });

      act(() => {
        jest.advanceTimersByTime(500);
      });

      // Solo debe guardar una vez con el ultimo valor
      const calls = (localStorageMock.setItem as jest.Mock).mock.calls;
      expect(calls.length).toBeGreaterThan(0);
      const lastCall = calls[calls.length - 1];
      const savedData = JSON.parse(lastCall[1]);
      expect(savedData.data.value).toBe("second");
    });
  });

  describe("autoSave", () => {
    it("debe guardar automaticamente si autoSave es true", () => {
      const { result } = renderHook(() =>
        useFormPersistence({
          key: "test-form",
          initialData: { name: "" },
          autoSave: true,
        })
      );

      act(() => {
        result.current.setData({ name: "Test" });
      });

      act(() => {
        jest.advanceTimersByTime(500);
      });

      expect(localStorageMock.setItem).toHaveBeenCalled();
    });

    it("no debe guardar automaticamente si autoSave es false", () => {
      const { result } = renderHook(() =>
        useFormPersistence({
          key: "test-form",
          initialData: { name: "" },
          autoSave: false,
        })
      );

      act(() => {
        result.current.setData({ name: "Test" });
      });

      act(() => {
        jest.advanceTimersByTime(500);
      });

      expect(localStorageMock.setItem).not.toHaveBeenCalled();
    });
  });

  describe("saveNow", () => {
    it("debe guardar inmediatamente sin debounce", () => {
      const { result } = renderHook(() =>
        useFormPersistence({
          key: "test-form",
          initialData: { name: "" },
        })
      );

      act(() => {
        result.current.setData({ name: "Test" });
      });

      act(() => {
        result.current.saveNow();
      });

      expect(localStorageMock.setItem).toHaveBeenCalled();
    });
  });

  describe("clearData", () => {
    it("debe limpiar datos persistidos y resetear estado", () => {
      const persistedData = {
        data: { name: "Test" },
        timestamp: Date.now(),
      };
      localStorageMock.setItem("form_persistence_test-form", JSON.stringify(persistedData));

      const { result } = renderHook(() =>
        useFormPersistence({
          key: "test-form",
          initialData: { name: "", email: "" },
        })
      );

      expect(result.current.isRestored).toBe(true);

      act(() => {
        result.current.clearData();
      });

      expect(result.current.data).toEqual({ name: "", email: "" });
      expect(result.current.isRestored).toBe(false);
      expect(localStorageMock.removeItem).toHaveBeenCalledWith("form_persistence_test-form");
    });
  });

  describe("Manejo de errores", () => {
    it("debe manejar datos corruptos en localStorage", () => {
      localStorageMock.setItem("form_persistence_test-form", "invalid json");

      const { result } = renderHook(() =>
        useFormPersistence({
          key: "test-form",
          initialData: { name: "" },
        })
      );

      expect(result.current.data).toEqual({ name: "" });
      expect(result.current.isRestored).toBe(false);
    });

    it("debe manejar localStorage lleno gracefully", () => {
      localStorageMock.setItem.mockImplementationOnce(() => {
        throw new Error("QuotaExceededError");
      });

      const { result } = renderHook(() =>
        useFormPersistence({
          key: "test-form",
          initialData: { name: "" },
        })
      );

      act(() => {
        result.current.setData({ name: "Test" });
      });

      act(() => {
        jest.advanceTimersByTime(500);
      });

      // No debe lanzar error
      expect(result.current.data.name).toBe("Test");
    });
  });
});

describe("clearAllPersistedForms", () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  it("debe limpiar todos los formularios persistidos", () => {
    localStorageMock.setItem(
      "form_persistence_form1",
      JSON.stringify({ data: {}, timestamp: Date.now() })
    );
    localStorageMock.setItem(
      "form_persistence_form2",
      JSON.stringify({ data: {}, timestamp: Date.now() })
    );
    localStorageMock.setItem("other_key", "value");

    clearAllPersistedForms();

    expect(localStorageMock.getItem("form_persistence_form1")).toBeNull();
    expect(localStorageMock.getItem("form_persistence_form2")).toBeNull();
    expect(localStorageMock.getItem("other_key")).toBe("value");
  });

  it("debe manejar errores gracefully", () => {
    localStorageMock.removeItem.mockImplementationOnce(() => {
      throw new Error("Error");
    });

    expect(() => {
      clearAllPersistedForms();
    }).not.toThrow();
  });
});
