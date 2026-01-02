/**
 * Tests unitarios para useViewport.tsx
 * Valida detección de dimensiones del viewport
 */

import { renderHook, act } from "@testing-library/react";
import { useViewport } from "../useViewport";

describe("useViewport", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it("debe inicializar correctamente", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 1920,
    });
    Object.defineProperty(window, "innerHeight", {
      writable: true,
      configurable: true,
      value: 1080,
    });

    const { result } = renderHook(() => useViewport());

    expect(result.current).toHaveProperty("width");
    expect(result.current).toHaveProperty("height");
    expect(result.current).toHaveProperty("isMobile");
    expect(result.current).toHaveProperty("isTablet");
    expect(result.current).toHaveProperty("isDesktop");
  });

  it("debe detectar móvil correctamente", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 500,
    });

    const { result } = renderHook(() => useViewport());

    expect(result.current.isMobile).toBe(true);
    expect(result.current.isTablet).toBe(false);
    expect(result.current.isDesktop).toBe(false);
  });

  it("debe detectar tablet correctamente", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 800,
    });

    const { result } = renderHook(() => useViewport());

    expect(result.current.isMobile).toBe(false);
    expect(result.current.isTablet).toBe(true);
    expect(result.current.isDesktop).toBe(false);
  });

  it("debe detectar desktop correctamente", () => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 1200,
    });

    const { result } = renderHook(() => useViewport());

    expect(result.current.isMobile).toBe(false);
    expect(result.current.isTablet).toBe(false);
    expect(result.current.isDesktop).toBe(true);
  });
});
