/**
 * Tests unitarios para prisma-optimizations.ts
 * Valida helpers de optimizacion de queries Prisma
 */

import {
  getPaginationParams,
  buildPaginatedResult,
  buildOrderBy,
  buildSearchCondition,
  buildDateRangeCondition,
  USER_SELECT,
  PRODUCT_SELECT,
  QUOTATION_SELECT,
  ORDER_SELECT,
  SERVICE_SELECT,
} from "../prisma-optimizations";

describe("prisma-optimizations", () => {
  describe("getPaginationParams", () => {
    it("debe calcular parametros de paginacion correctamente", () => {
      const result = getPaginationParams(1, 10);
      expect(result.skip).toBe(0);
      expect(result.take).toBe(10);
    });

    it("debe calcular skip correcto para pagina 2", () => {
      const result = getPaginationParams(2, 10);
      expect(result.skip).toBe(10);
      expect(result.take).toBe(10);
    });

    it("debe usar valores por defecto", () => {
      const result = getPaginationParams();
      expect(result.skip).toBe(0);
      expect(result.take).toBe(10);
    });

    it("debe limitar pagina minima a 1", () => {
      const result = getPaginationParams(0, 10);
      expect(result.skip).toBe(0);
      expect(result.take).toBe(10);
    });

    it("debe limitar limite maximo a 100", () => {
      const result = getPaginationParams(1, 200);
      expect(result.take).toBe(100);
    });

    it("debe limitar limite minimo a 1", () => {
      const result = getPaginationParams(1, 0);
      expect(result.take).toBe(1);
    });
  });

  describe("buildPaginatedResult", () => {
    it("debe construir resultado paginado correctamente", () => {
      const data = [{ id: 1 }, { id: 2 }];
      const result = buildPaginatedResult(data, 20, 1, 10);

      expect(result.data).toEqual(data);
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.limit).toBe(10);
      expect(result.pagination.total).toBe(20);
      expect(result.pagination.totalPages).toBe(2);
      expect(result.pagination.hasMore).toBe(true);
      expect(result.pagination.hasPrev).toBe(false);
    });

    it("debe calcular hasMore correctamente", () => {
      const result1 = buildPaginatedResult([], 10, 1, 10);
      expect(result1.pagination.hasMore).toBe(false);

      const result2 = buildPaginatedResult([], 11, 1, 10);
      expect(result2.pagination.hasMore).toBe(true);
    });

    it("debe calcular hasPrev correctamente", () => {
      const result1 = buildPaginatedResult([], 20, 1, 10);
      expect(result1.pagination.hasPrev).toBe(false);

      const result2 = buildPaginatedResult([], 20, 2, 10);
      expect(result2.pagination.hasPrev).toBe(true);
    });

    it("debe calcular totalPages correctamente", () => {
      const result = buildPaginatedResult([], 25, 1, 10);
      expect(result.pagination.totalPages).toBe(3);
    });
  });

  describe("buildOrderBy", () => {
    it("debe construir orderBy con campo y direccion", () => {
      const result = buildOrderBy("name", "asc");
      expect(result).toEqual({ name: "asc" });
    });

    it("debe usar valores por defecto", () => {
      const result = buildOrderBy();
      expect(result).toEqual({ createdAt: "desc" });
    });

    it("debe aceptar direccion desc", () => {
      const result = buildOrderBy("email", "desc");
      expect(result).toEqual({ email: "desc" });
    });
  });

  describe("buildSearchCondition", () => {
    it("debe construir condicion de busqueda", () => {
      const result = buildSearchCondition("test", ["name", "email"]);

      expect(result).toEqual({
        OR: [
          { name: { contains: "test", mode: "insensitive" } },
          { email: { contains: "test", mode: "insensitive" } },
        ],
      });
    });

    it("debe retornar undefined si search es vacio", () => {
      const result = buildSearchCondition("", ["name"]);
      expect(result).toBeUndefined();
    });

    it("debe retornar undefined si search es undefined", () => {
      const result = buildSearchCondition(undefined, ["name"]);
      expect(result).toBeUndefined();
    });

    it("debe trimear espacios en blanco", () => {
      const result = buildSearchCondition("  test  ", ["name"]) as {
        OR: Array<{ name: { contains: string } }>;
      };
      expect(result?.OR[0].name.contains).toBe("test");
    });

    it("debe manejar multiples campos", () => {
      const result = buildSearchCondition("query", ["field1", "field2", "field3"]) as {
        OR: unknown[];
      };
      expect(result?.OR).toHaveLength(3);
    });
  });

  describe("buildDateRangeCondition", () => {
    it("debe construir condicion de rango de fechas", () => {
      const from = new Date("2024-01-01");
      const to = new Date("2024-12-31");
      const result = buildDateRangeCondition(from, to);

      expect(result).toEqual({
        createdAt: { gte: from, lte: to },
      });
    });

    it("debe construir condicion solo con fecha inicial", () => {
      const from = new Date("2024-01-01");
      const result = buildDateRangeCondition(from);

      expect(result).toEqual({
        createdAt: { gte: from },
      });
    });

    it("debe construir condicion solo con fecha final", () => {
      const to = new Date("2024-12-31");
      const result = buildDateRangeCondition(undefined, to);

      expect(result).toEqual({
        createdAt: { lte: to },
      });
    });

    it("debe retornar undefined si no hay fechas", () => {
      const result = buildDateRangeCondition();
      expect(result).toBeUndefined();
    });

    it("debe usar campo personalizado", () => {
      const from = new Date("2024-01-01");
      const result = buildDateRangeCondition(from, undefined, "updatedAt");

      expect(result).toEqual({
        updatedAt: { gte: from },
      });
    });
  });

  describe("Selects predefinidos", () => {
    it("debe tener USER_SELECT con diferentes niveles", () => {
      expect(USER_SELECT.basic).toBeDefined();
      expect(USER_SELECT.display).toBeDefined();
      expect(USER_SELECT.minimal).toBeDefined();
      expect(USER_SELECT.withProfile).toBeDefined();
    });

    it("debe tener PRODUCT_SELECT con diferentes niveles", () => {
      expect(PRODUCT_SELECT.basic).toBeDefined();
      expect(PRODUCT_SELECT.card).toBeDefined();
      expect(PRODUCT_SELECT.detail).toBeDefined();
    });

    it("debe tener QUOTATION_SELECT con diferentes niveles", () => {
      expect(QUOTATION_SELECT.basic).toBeDefined();
      expect(QUOTATION_SELECT.withUser).toBeDefined();
      expect(QUOTATION_SELECT.detail).toBeDefined();
    });

    it("debe tener ORDER_SELECT con diferentes niveles", () => {
      expect(ORDER_SELECT.basic).toBeDefined();
      expect(ORDER_SELECT.withUser).toBeDefined();
    });

    it("debe tener SERVICE_SELECT con diferentes niveles", () => {
      expect(SERVICE_SELECT.basic).toBeDefined();
      expect(SERVICE_SELECT.withCategory).toBeDefined();
    });
  });
});
