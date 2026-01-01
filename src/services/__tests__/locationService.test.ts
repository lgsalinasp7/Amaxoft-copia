/**
 * Tests unitarios para locationService.ts
 * Valida lógica de ubicaciones (países, estados, ciudades)
 */

import { LocationService } from "../locationService";
import { prisma } from "@/lib/prisma";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    country: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    state: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    city: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    error: jest.fn(),
  },
}));

describe("LocationService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getCountries", () => {
    it("debe obtener países activos ordenados", async () => {
      const mockCountries = [
        {
          id: "country-1",
          code: "CO",
          name: "Colombia",
          nameEs: "Colombia",
          isActive: true,
        },
        {
          id: "country-2",
          code: "US",
          name: "United States",
          nameEs: "Estados Unidos",
          isActive: true,
        },
      ];

      (prisma.country.findMany as jest.Mock).mockResolvedValue(mockCountries);

      const result = await LocationService.getCountries();

      expect(result).toEqual(mockCountries);
      expect(prisma.country.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
        orderBy: { nameEs: "asc" },
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          isActive: true,
        },
      });
    });

    it("debe manejar errores correctamente", async () => {
      (prisma.country.findMany as jest.Mock).mockRejectedValue(new Error("Database error"));

      await expect(LocationService.getCountries()).rejects.toThrow("Database error");
    });
  });

  describe("getStatesByCountry", () => {
    it("debe obtener estados por país", async () => {
      const mockStates = [
        {
          id: "state-1",
          code: "ANT",
          name: "Antioquia",
          nameEs: "Antioquia",
          countryId: "country-1",
          isActive: true,
        },
      ];

      (prisma.state.findMany as jest.Mock).mockResolvedValue(mockStates);

      const result = await LocationService.getStatesByCountry("country-1");

      expect(result).toEqual(mockStates);
      expect(prisma.state.findMany).toHaveBeenCalledWith({
        where: {
          countryId: "country-1",
          isActive: true,
        },
        orderBy: { nameEs: "asc" },
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          countryId: true,
          isActive: true,
        },
      });
    });

    it("debe manejar errores correctamente", async () => {
      (prisma.state.findMany as jest.Mock).mockRejectedValue(new Error("Database error"));

      await expect(LocationService.getStatesByCountry("country-1")).rejects.toThrow(
        "Database error"
      );
    });
  });

  describe("getCitiesByState", () => {
    it("debe obtener ciudades por estado", async () => {
      const mockCities = [
        {
          id: "city-1",
          name: "Medellín",
          nameEs: "Medellín",
          stateId: "state-1",
          isActive: true,
        },
      ];

      (prisma.city.findMany as jest.Mock).mockResolvedValue(mockCities);

      const result = await LocationService.getCitiesByState("state-1");

      expect(result).toEqual(mockCities);
      expect(prisma.city.findMany).toHaveBeenCalledWith({
        where: {
          stateId: "state-1",
          isActive: true,
        },
        orderBy: { nameEs: "asc" },
        select: {
          id: true,
          name: true,
          nameEs: true,
          stateId: true,
          isActive: true,
        },
      });
    });

    it("debe manejar errores correctamente", async () => {
      (prisma.city.findMany as jest.Mock).mockRejectedValue(new Error("Database error"));

      await expect(LocationService.getCitiesByState("state-1")).rejects.toThrow("Database error");
    });
  });

  describe("getCountryByCode", () => {
    it("debe obtener país por código", async () => {
      const mockCountry = {
        id: "country-1",
        code: "CO",
        name: "Colombia",
        nameEs: "Colombia",
        isActive: true,
      };

      (prisma.country.findUnique as jest.Mock).mockResolvedValue(mockCountry);

      const result = await LocationService.getCountryByCode("CO");

      expect(result).toEqual(mockCountry);
      expect(prisma.country.findUnique).toHaveBeenCalledWith({
        where: { code: "CO" },
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          isActive: true,
        },
      });
    });

    it("debe convertir código a mayúsculas", async () => {
      const mockCountry = {
        id: "country-1",
        code: "CO",
        name: "Colombia",
        nameEs: "Colombia",
        isActive: true,
      };

      (prisma.country.findUnique as jest.Mock).mockResolvedValue(mockCountry);

      await LocationService.getCountryByCode("co");

      expect(prisma.country.findUnique).toHaveBeenCalledWith({
        where: { code: "CO" },
        select: expect.any(Object),
      });
    });

    it("debe retornar null si no existe", async () => {
      (prisma.country.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await LocationService.getCountryByCode("XX");

      expect(result).toBeNull();
    });
  });

  describe("validateLocationHierarchy", () => {
    it("debe validar jerarquía correcta", async () => {
      const mockCity = {
        id: "city-1",
        stateId: "state-1",
        isActive: true,
        state: {
          id: "state-1",
          countryId: "country-1",
          isActive: true,
          country: {
            id: "country-1",
            isActive: true,
          },
        },
      };

      (prisma.city.findUnique as jest.Mock).mockResolvedValue(mockCity);

      const result = await LocationService.validateLocationHierarchy(
        "country-1",
        "state-1",
        "city-1"
      );

      expect(result).toBe(true);
    });

    it("debe retornar false si ciudad no existe", async () => {
      (prisma.city.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await LocationService.validateLocationHierarchy(
        "country-1",
        "state-1",
        "nonexistent"
      );

      expect(result).toBe(false);
    });

    it("debe retornar false si jerarquía no coincide", async () => {
      const mockCity = {
        id: "city-1",
        stateId: "state-2",
        isActive: true,
        state: {
          id: "state-2",
          countryId: "country-2",
          isActive: true,
          country: {
            id: "country-2",
            isActive: true,
          },
        },
      };

      (prisma.city.findUnique as jest.Mock).mockResolvedValue(mockCity);

      const result = await LocationService.validateLocationHierarchy(
        "country-1",
        "state-1",
        "city-1"
      );

      expect(result).toBe(false);
    });
  });

  describe("getLocationDisplayName", () => {
    it("debe obtener nombre completo de ubicación", async () => {
      (prisma.city.findUnique as jest.Mock).mockResolvedValue({
        nameEs: "Medellín",
        name: "Medellin",
      });
      (prisma.state.findUnique as jest.Mock).mockResolvedValue({
        nameEs: "Antioquia",
        name: "Antioquia",
      });
      (prisma.country.findUnique as jest.Mock).mockResolvedValue({
        nameEs: "Colombia",
        name: "Colombia",
      });

      const result = await LocationService.getLocationDisplayName("country-1", "state-1", "city-1");

      expect(result).toBe("Medellín, Antioquia, Colombia");
    });

    it("debe usar name si nameEs es null", async () => {
      (prisma.city.findUnique as jest.Mock).mockResolvedValue({
        nameEs: null,
        name: "Medellin",
      });
      (prisma.state.findUnique as jest.Mock).mockResolvedValue({
        nameEs: null,
        name: "Antioquia",
      });
      (prisma.country.findUnique as jest.Mock).mockResolvedValue({
        nameEs: null,
        name: "Colombia",
      });

      const result = await LocationService.getLocationDisplayName("country-1", "state-1", "city-1");

      expect(result).toBe("Medellin, Antioquia, Colombia");
    });

    it("debe retornar string vacío en caso de error", async () => {
      (prisma.city.findUnique as jest.Mock).mockRejectedValue(new Error("Database error"));

      const result = await LocationService.getLocationDisplayName("country-1", "state-1", "city-1");

      expect(result).toBe("");
    });
  });
});
