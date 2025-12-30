/**
 * Tests unitarios para error-utils.ts
 * Valida utilidades para manejo de errores en frontend
 */

import {
  isCriticalError,
  isSimpleError,
  getErrorTitle,
  formatErrorDetails,
  extractErrorMessage,
  extractErrorCode,
  extractStatusCode,
} from "../error-utils";
import { ErrorCode } from "../errors";

describe("error-utils", () => {
  describe("isCriticalError", () => {
    it("debe retornar true para errores 500+", () => {
      expect(isCriticalError(500, ErrorCode.INTERNAL_ERROR)).toBe(true);
      expect(isCriticalError(502, ErrorCode.INTERNAL_ERROR)).toBe(true);
      expect(isCriticalError(503, ErrorCode.INTERNAL_ERROR)).toBe(true);
    });

    it("debe retornar true para errores de servicio externo", () => {
      expect(isCriticalError(400, ErrorCode.EXTERNAL_SERVICE_ERROR)).toBe(true);
    });

    it("debe retornar true para errores de base de datos", () => {
      expect(isCriticalError(400, ErrorCode.DATABASE_ERROR)).toBe(true);
    });

    it("debe retornar true para errores de email", () => {
      expect(isCriticalError(400, ErrorCode.EMAIL_SERVICE_ERROR)).toBe(true);
    });

    it("debe retornar true para errores de pago", () => {
      expect(isCriticalError(400, ErrorCode.PAYMENT_SERVICE_ERROR)).toBe(true);
    });

    it("debe retornar false para errores de validacion", () => {
      expect(isCriticalError(400, ErrorCode.VALIDATION_ERROR)).toBe(false);
    });

    it("debe retornar false para errores de autenticacion", () => {
      expect(isCriticalError(401, ErrorCode.UNAUTHORIZED)).toBe(false);
    });
  });

  describe("isSimpleError", () => {
    it("debe retornar true para errores de validacion", () => {
      expect(isSimpleError(400, ErrorCode.VALIDATION_ERROR)).toBe(true);
    });

    it("debe retornar true para errores de no encontrado", () => {
      expect(isSimpleError(404, ErrorCode.NOT_FOUND)).toBe(true);
    });

    it("debe retornar false para errores criticos", () => {
      expect(isSimpleError(500, ErrorCode.INTERNAL_ERROR)).toBe(false);
      expect(isSimpleError(400, ErrorCode.DATABASE_ERROR)).toBe(false);
    });
  });

  describe("getErrorTitle", () => {
    it("debe retornar titulo para cada codigo de error", () => {
      expect(getErrorTitle(ErrorCode.VALIDATION_ERROR)).toBe("Error de Validación");
      expect(getErrorTitle(ErrorCode.UNAUTHORIZED)).toBe("No Autorizado");
      expect(getErrorTitle(ErrorCode.NOT_FOUND)).toBe("No Encontrado");
      expect(getErrorTitle(ErrorCode.DATABASE_ERROR)).toBe("Error en Base de Datos");
    });

    it("debe retornar 'Error' para codigos desconocidos", () => {
      // Usar un codigo que no existe en el enum
      const unknownCode = "UNKNOWN_CODE" as ErrorCode;
      expect(getErrorTitle(unknownCode)).toBe("Error");
    });
  });

  describe("formatErrorDetails", () => {
    it("debe formatear array de errores", () => {
      const details = [
        { field: "email", message: "Email invalido" },
        { field: "name", message: "Nombre requerido" },
      ];
      const result = formatErrorDetails(details);
      expect(result).toContain("email");
      expect(result).toContain("Email invalido");
      expect(result).toContain("name");
    });

    it("debe formatear strings en array", () => {
      const details = ["Error 1", "Error 2"];
      const result = formatErrorDetails(details);
      expect(result).toContain("Error 1");
      expect(result).toContain("Error 2");
    });

    it("debe formatear objeto de detalles", () => {
      const details = { field1: "value1", field2: "value2" };
      const result = formatErrorDetails(details);
      expect(result).toContain("field1");
      expect(result).toContain("value1");
    });

    it("debe retornar undefined para null", () => {
      expect(formatErrorDetails(null)).toBeUndefined();
    });

    it("debe convertir otros tipos a string", () => {
      expect(formatErrorDetails(123)).toBe("123");
      expect(formatErrorDetails(true)).toBe("true");
    });
  });

  describe("extractErrorMessage", () => {
    it("debe extraer mensaje de string", () => {
      expect(extractErrorMessage("Error simple")).toBe("Error simple");
    });

    it("debe extraer mensaje de objeto con error", () => {
      const error = { error: "Error de API" };
      expect(extractErrorMessage(error)).toBe("Error de API");
    });

    it("debe extraer mensaje de Error estandar", () => {
      const error = new Error("Error estandar");
      expect(extractErrorMessage(error)).toBe("Error estandar");
    });

    it("debe retornar mensaje por defecto para errores desconocidos", () => {
      expect(extractErrorMessage(null)).toBe("Ha ocurrido un error inesperado");
      expect(extractErrorMessage({})).toBe("Ha ocurrido un error inesperado");
    });
  });

  describe("extractErrorCode", () => {
    it("debe extraer codigo de error de objeto", () => {
      const error = { errorCode: ErrorCode.VALIDATION_ERROR };
      expect(extractErrorCode(error)).toBe(ErrorCode.VALIDATION_ERROR);
    });

    it("debe retornar undefined si no hay codigo", () => {
      expect(extractErrorCode({})).toBeUndefined();
      expect(extractErrorCode(null)).toBeUndefined();
      expect(extractErrorCode("string")).toBeUndefined();
    });
  });

  describe("extractStatusCode", () => {
    it("debe extraer statusCode de objeto", () => {
      const error = { statusCode: 404 };
      expect(extractStatusCode(error)).toBe(404);
    });

    it("debe extraer status de objeto", () => {
      const error = { status: 500 };
      expect(extractStatusCode(error)).toBe(500);
    });

    it("debe retornar 500 por defecto", () => {
      expect(extractStatusCode({})).toBe(500);
      expect(extractStatusCode(null)).toBe(500);
      expect(extractStatusCode("string")).toBe(500);
    });
  });
});

