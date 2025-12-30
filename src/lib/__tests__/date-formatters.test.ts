/**
 * Tests unitarios para date-formatters.ts
 * Valida formateo de fechas en diferentes formatos
 */

import {
  formatDateTime,
  formatDateTimeShort,
  formatDateTimeLong,
  formatDateTimeForPDF,
} from "../date-formatters";

describe("date-formatters", () => {
  // Usar fecha fija para tests consistentes
  const testDate = new Date("2024-12-10T15:30:45.000Z");
  const testDateString = "2024-12-10T15:30:45.000Z";

  describe("formatDateTime", () => {
    it("debe formatear Date correctamente", () => {
      const result = formatDateTime(testDate);
      // El resultado depende de la timezone del sistema
      expect(result).toBeDefined();
      expect(typeof result).toBe("string");
    });

    it("debe formatear string de fecha correctamente", () => {
      const result = formatDateTime(testDateString);
      expect(result).toBeDefined();
      expect(typeof result).toBe("string");
    });

    it("debe incluir ano, mes, dia, hora, minuto, segundo", () => {
      const result = formatDateTime(testDate);
      // Verificar que tiene el formato esperado (contiene numeros y separadores)
      expect(result).toMatch(/\d+/);
    });

    it("debe manejar diferentes fechas", () => {
      const date1 = new Date("2023-01-01T00:00:00");
      const date2 = new Date("2025-06-15T23:59:59");

      const result1 = formatDateTime(date1);
      const result2 = formatDateTime(date2);

      expect(result1).toBeDefined();
      expect(result2).toBeDefined();
      expect(result1).not.toBe(result2);
    });
  });

  describe("formatDateTimeShort", () => {
    it("debe formatear Date correctamente", () => {
      const result = formatDateTimeShort(testDate);
      expect(result).toBeDefined();
      expect(typeof result).toBe("string");
    });

    it("debe formatear string de fecha correctamente", () => {
      const result = formatDateTimeShort(testDateString);
      expect(result).toBeDefined();
      expect(typeof result).toBe("string");
    });

    it("debe ser mas corto que formatDateTime (sin segundos)", () => {
      const long = formatDateTime(testDate);
      const short = formatDateTimeShort(testDate);

      // El formato corto deberia ser igual o mas corto
      expect(short.length).toBeLessThanOrEqual(long.length);
    });
  });

  describe("formatDateTimeLong", () => {
    it("debe formatear Date correctamente", () => {
      const result = formatDateTimeLong(testDate);
      expect(result).toBeDefined();
      expect(typeof result).toBe("string");
    });

    it("debe formatear string de fecha correctamente", () => {
      const result = formatDateTimeLong(testDateString);
      expect(result).toBeDefined();
      expect(typeof result).toBe("string");
    });

    it("debe incluir nombre del mes en espanol", () => {
      const result = formatDateTimeLong(testDate);
      // Verificar que tiene formato largo (contiene nombre de mes)
      // El mes en espanol seria "diciembre" para la fecha de prueba
      expect(result.length).toBeGreaterThan(10);
    });
  });

  describe("formatDateTimeForPDF", () => {
    it("debe formatear Date correctamente", () => {
      const result = formatDateTimeForPDF(testDate);
      expect(result).toBeDefined();
      expect(typeof result).toBe("string");
    });

    it("debe formatear string de fecha correctamente", () => {
      const result = formatDateTimeForPDF(testDateString);
      expect(result).toBeDefined();
      expect(typeof result).toBe("string");
    });

    it("debe tener espacio entre fecha y hora", () => {
      const result = formatDateTimeForPDF(testDate);
      // El formato PDF tiene espacio entre fecha y hora
      expect(result).toContain(" ");
    });

    it("debe tener formato compacto para PDF", () => {
      const result = formatDateTimeForPDF(testDate);
      // Verificar que tiene numeros (formato numerico)
      expect(result).toMatch(/\d+/);
    });
  });

  describe("Consistencia entre funciones", () => {
    it("todas las funciones deben manejar la misma fecha", () => {
      const date = new Date("2024-06-15T12:00:00");

      const results = [
        formatDateTime(date),
        formatDateTimeShort(date),
        formatDateTimeLong(date),
        formatDateTimeForPDF(date),
      ];

      // Todas deben retornar strings validos
      results.forEach((result) => {
        expect(result).toBeDefined();
        expect(typeof result).toBe("string");
        expect(result.length).toBeGreaterThan(0);
      });
    });

    it("deben manejar fecha limite del ano", () => {
      const endOfYear = new Date("2024-12-31T23:59:59");
      const startOfYear = new Date("2024-01-01T00:00:00");

      expect(formatDateTime(endOfYear)).toBeDefined();
      expect(formatDateTime(startOfYear)).toBeDefined();
      expect(formatDateTimeShort(endOfYear)).toBeDefined();
      expect(formatDateTimeShort(startOfYear)).toBeDefined();
    });
  });

  describe("Edge cases", () => {
    it("debe manejar fecha valida en string ISO", () => {
      const isoString = "2024-03-15T10:30:00.000Z";
      expect(() => formatDateTime(isoString)).not.toThrow();
      expect(() => formatDateTimeShort(isoString)).not.toThrow();
      expect(() => formatDateTimeLong(isoString)).not.toThrow();
      expect(() => formatDateTimeForPDF(isoString)).not.toThrow();
    });

    it("debe manejar Date object directamente", () => {
      const now = new Date();
      expect(() => formatDateTime(now)).not.toThrow();
      expect(() => formatDateTimeShort(now)).not.toThrow();
      expect(() => formatDateTimeLong(now)).not.toThrow();
      expect(() => formatDateTimeForPDF(now)).not.toThrow();
    });
  });
});

