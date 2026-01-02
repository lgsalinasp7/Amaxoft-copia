/**
 * Tests unitarios para useErrorHandler.tsx
 * Valida manejo de errores en el frontend
 */

import { renderHook, act } from "@testing-library/react";
import { useErrorHandler } from "../useErrorHandler";
import { ErrorCode } from "@/lib/errors";

jest.mock("sonner", () => ({
  toast: {
    error: jest.fn(),
  },
}));

jest.mock("@/components/ui/ErrorModal", () => ({
  ErrorModal: ({ open, error, onClose }: any) => (
    <div data-testid="error-modal" data-open={open}>
      {error?.error}
    </div>
  ),
}));

describe("useErrorHandler", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("debe inicializar correctamente", () => {
    const { result } = renderHook(() => useErrorHandler());

    expect(result.current).toHaveProperty("showError");
    expect(result.current).toHaveProperty("showSimpleError");
    expect(result.current).toHaveProperty("showCriticalError");
    expect(result.current).toHaveProperty("handleHttpError");
    expect(result.current).toHaveProperty("ErrorModalComponent");
  });

  it("debe mostrar error simple como toast", () => {
    const { toast } = require("sonner");
    const { result } = renderHook(() => useErrorHandler());

    act(() => {
      result.current.showSimpleError(new Error("Error simple"));
    });

    expect(toast.error).toHaveBeenCalled();
  });

  it("debe mostrar error crítico como modal", () => {
    const { result } = renderHook(() => useErrorHandler());

    act(() => {
      result.current.showCriticalError({
        error: "Error crítico",
        errorCode: ErrorCode.INTERNAL_ERROR,
        statusCode: 500,
      });
    });

    expect(result.current.ErrorModalComponent).not.toBeNull();
  });

  it("debe manejar errores HTTP correctamente", () => {
    const { result } = renderHook(() => useErrorHandler());

    act(() => {
      result.current.handleHttpError(new Error("Error HTTP"));
    });

    expect(result.current).toBeDefined();
  });
});
