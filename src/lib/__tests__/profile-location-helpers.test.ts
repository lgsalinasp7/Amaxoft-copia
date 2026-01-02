/**
 * Tests unitarios para profile-location-helpers.ts
 * Valida lógica de obtención de nombres de ubicación desde relaciones
 */

// Mock Prisma antes de importar el módulo
const mockPrisma = {
  city: {
    findUnique: jest.fn(),
  },
  state: {
    findUnique: jest.fn(),
  },
  country: {
    findUnique: jest.fn(),
  },
};

jest.mock("@prisma/client", () => {
  const mockPrismaInstance = {
    city: {
      findUnique: jest.fn(),
    },
    state: {
      findUnique: jest.fn(),
    },
    country: {
      findUnique: jest.fn(),
    },
  };
  return {
    PrismaClient: jest.fn().mockImplementation(() => mockPrismaInstance),
  };
});

import { getLocationNamesFromRelations } from "../profile-location-helpers";
import { PrismaClient } from "@prisma/client";

describe("ProfileLocationHelpers", () => {
  let mockPrismaInstance: any;

  beforeEach(() => {
    jest.clearAllMocks();
    // Obtener la instancia mockeada de PrismaClient
    const prisma = new PrismaClient();
    mockPrismaInstance = prisma as any;
  });

  describe("getLocationNamesFromRelations", () => {
    it("debe retornar nombres legacy si están disponibles", async () => {
      const profile = {
        cityId: null,
        stateId: null,
        countryId: null,
        cityLegacy: "Bogotá",
        departmentLegacy: "Cundinamarca",
        countryLegacy: "Colombia",
      };

      const result = await getLocationNamesFromRelations(profile);

      expect(result).toEqual({
        city: "Bogotá",
        department: "Cundinamarca",
        country: "Colombia",
      });
    });

    it("debe usar Colombia como país por defecto si no hay datos", async () => {
      const profile = {
        cityId: null,
        stateId: null,
        countryId: null,
        cityLegacy: null,
        departmentLegacy: null,
        countryLegacy: null,
      };

      const result = await getLocationNamesFromRelations(profile);

      expect(result.country).toBe("Colombia");
    });
  });
});
