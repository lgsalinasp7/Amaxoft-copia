/**
 * Tests unitarios para useDebounce.ts
 * Valida debounce de valores y callbacks
 */

import { renderHook, waitFor, act } from "@testing-library/react";
import { useDebounce, useDebouncedCallback } from "../useDebounce";

// Mock de timers
jest.useFakeTimers();

describe("useDebounce", () => {
  afterEach(() => {
    jest.clearAllTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it("debe retornar valor inicial inmediatamente", () => {
    const { result } = renderHook(() => useDebounce("initial", 300));

    expect(result.current).toBe("initial");
  });

  it("debe mantener valor anterior durante delay", () => {
    const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
      initialProps: { value: "initial", delay: 300 },
    });

    rerender({ value: "updated", delay: 300 });

    // Valor aun no ha cambiado
    expect(result.current).toBe("initial");

    // Avanzar timers pero no completar delay
    act(() => {
      jest.advanceTimersByTime(299);
    });

    expect(result.current).toBe("initial");
  });

  it("debe actualizar valor despues del delay", async () => {
    const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
      initialProps: { value: "initial", delay: 300 },
    });

    rerender({ value: "updated", delay: 300 });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(result.current).toBe("updated");
    });
  });

  it("debe resetear delay si valor cambia antes de completarse", () => {
    const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
      initialProps: { value: "initial", delay: 300 },
    });

    rerender({ value: "first", delay: 300 });

    act(() => {
      jest.advanceTimersByTime(200);
    });

    // Cambiar valor antes de completar delay
    rerender({ value: "second", delay: 300 });

    act(() => {
      jest.advanceTimersByTime(200);
    });

    // Aun no debe haber cambiado
    expect(result.current).toBe("initial");

    act(() => {
      jest.advanceTimersByTime(100);
    });

    expect(result.current).toBe("second");
  });

  it("debe usar delay personalizado", async () => {
    const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
      initialProps: { value: "initial", delay: 500 },
    });

    rerender({ value: "updated", delay: 500 });

    act(() => {
      jest.advanceTimersByTime(500);
    });

    await waitFor(() => {
      expect(result.current).toBe("updated");
    });
  });

  it("debe usar delay por defecto de 300ms", async () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value), {
      initialProps: { value: "initial" },
    });

    rerender({ value: "updated" });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(result.current).toBe("updated");
    });
  });

  it("debe funcionar con numeros", async () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), {
      initialProps: { value: 0 },
    });

    rerender({ value: 100 });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(result.current).toBe(100);
    });
  });

  it("debe funcionar con objetos", async () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), {
      initialProps: { value: { id: 1, name: "Test" } },
    });

    rerender({ value: { id: 2, name: "Updated" } });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(result.current).toEqual({ id: 2, name: "Updated" });
    });
  });

  it("debe limpiar timer al desmontar", () => {
    const { unmount } = renderHook(() => useDebounce("test", 300));

    unmount();

    // No debe haber errores de timers no limpiados
    expect(() => {
      jest.advanceTimersByTime(300);
    }).not.toThrow();
  });
});

describe("useDebouncedCallback", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it("debe ejecutar callback despues del delay", () => {
    const callback = jest.fn();
    const { result } = renderHook(() => useDebouncedCallback(callback, 300));

    act(() => {
      result.current("arg1", "arg2");
    });

    // Callback no debe ejecutarse inmediatamente
    expect(callback).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(callback).toHaveBeenCalledWith("arg1", "arg2");
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("debe cancelar ejecucion anterior si se llama de nuevo", () => {
    const callback = jest.fn();
    const { result } = renderHook(() => useDebouncedCallback(callback, 300));

    act(() => {
      result.current("first");
    });

    act(() => {
      jest.advanceTimersByTime(200);
    });

    act(() => {
      result.current("second");
    });

    act(() => {
      jest.advanceTimersByTime(200);
    });

    // Primera llamada no debe ejecutarse
    expect(callback).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(100);
    });

    // Solo segunda llamada debe ejecutarse
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith("second");
  });

  it("debe usar callback actualizado si cambia", () => {
    const callback1 = jest.fn();
    const callback2 = jest.fn();

    const { result, rerender } = renderHook(
      ({ callback, delay }) => useDebouncedCallback(callback, delay),
      {
        initialProps: { callback: callback1, delay: 300 },
      }
    );

    act(() => {
      result.current("test");
    });

    rerender({ callback: callback2, delay: 300 });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    // Debe usar callback2, no callback1
    expect(callback2).toHaveBeenCalledWith("test");
    expect(callback1).not.toHaveBeenCalled();
  });

  it("debe limpiar timer al desmontar", () => {
    const callback = jest.fn();
    const { result, unmount } = renderHook(() => useDebouncedCallback(callback, 300));

    act(() => {
      result.current("test");
    });

    unmount();

    act(() => {
      jest.advanceTimersByTime(300);
    });

    // Callback no debe ejecutarse despues de desmontar
    expect(callback).not.toHaveBeenCalled();
  });

  it("debe usar delay por defecto de 300ms", () => {
    const callback = jest.fn();
    const { result } = renderHook(() => useDebouncedCallback(callback));

    act(() => {
      result.current();
    });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(callback).toHaveBeenCalled();
  });

  it("debe manejar multiples llamadas rapidas", () => {
    const callback = jest.fn();
    const { result } = renderHook(() => useDebouncedCallback(callback, 300));

    act(() => {
      result.current("call1");
      result.current("call2");
      result.current("call3");
    });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    // Solo ultima llamada debe ejecutarse
    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith("call3");
  });
});
