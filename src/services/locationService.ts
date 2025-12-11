import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export interface Country {
  id: string;
  code: string;
  name: string;
  nameEs: string | null;
  isActive: boolean;
}

export interface State {
  id: string;
  code: string;
  name: string;
  nameEs: string | null;
  countryId: string;
  isActive: boolean;
}

export interface City {
  id: string;
  name: string;
  nameEs: string | null;
  stateId: string;
  isActive: boolean;
}

/**
 * Servicio para manejar datos de ubicación (países, estados, ciudades)
 * Optimizado con índices para consultas rápidas
 */
export class LocationService {
  /**
   * Obtener todos los países activos
   * Optimizado con índice en isActive
   */
  static async getCountries(): Promise<Country[]> {
    try {
      const countries = await prisma.country.findMany({
        where: {
          isActive: true,
        },
        orderBy: {
          nameEs: "asc",
        },
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          isActive: true,
        },
      });

      return countries.map((c) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        nameEs: c.nameEs,
        isActive: c.isActive,
      }));
    } catch (error) {
      logger.error({ error }, "Error fetching countries");
      throw error;
    }
  }

  /**
   * Obtener estados/departamentos por país
   * Optimizado con índice compuesto [countryId, isActive]
   */
  static async getStatesByCountry(countryId: string): Promise<State[]> {
    try {
      const states = await prisma.state.findMany({
        where: {
          countryId,
          isActive: true,
        },
        orderBy: {
          nameEs: "asc",
        },
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          countryId: true,
          isActive: true,
        },
      });

      return states.map((s) => ({
        id: s.id,
        code: s.code,
        name: s.name,
        nameEs: s.nameEs,
        countryId: s.countryId,
        isActive: s.isActive,
      }));
    } catch (error) {
      logger.error({ error, countryId }, "Error fetching states by country");
      throw error;
    }
  }

  /**
   * Obtener ciudades por estado
   * Optimizado con índice compuesto [stateId, isActive]
   */
  static async getCitiesByState(stateId: string): Promise<City[]> {
    try {
      const cities = await prisma.city.findMany({
        where: {
          stateId,
          isActive: true,
        },
        orderBy: {
          nameEs: "asc",
        },
        select: {
          id: true,
          name: true,
          nameEs: true,
          stateId: true,
          isActive: true,
        },
      });

      return cities.map((c) => ({
        id: c.id,
        name: c.name,
        nameEs: c.nameEs,
        stateId: c.stateId,
        isActive: c.isActive,
      }));
    } catch (error) {
      logger.error({ error, stateId }, "Error fetching cities by state");
      throw error;
    }
  }

  /**
   * Buscar país por código ISO
   * Optimizado con índice único en code
   */
  static async getCountryByCode(code: string): Promise<Country | null> {
    try {
      const country = await prisma.country.findUnique({
        where: {
          code: code.toUpperCase(),
        },
        select: {
          id: true,
          code: true,
          name: true,
          nameEs: true,
          isActive: true,
        },
      });

      if (!country) return null;

      return {
        id: country.id,
        code: country.code,
        name: country.name,
        nameEs: country.nameEs,
        isActive: country.isActive,
      };
    } catch (error) {
      logger.error({ error, code }, "Error fetching country by code");
      throw error;
    }
  }

  /**
   * Validar que la jerarquía de ubicación es correcta
   * city.stateId = stateId AND state.countryId = countryId
   */
  static async validateLocationHierarchy(
    countryId: string,
    stateId: string,
    cityId: string
  ): Promise<boolean> {
    try {
      const city = await prisma.city.findUnique({
        where: { id: cityId },
        include: {
          state: {
            include: {
              country: true,
            },
          },
        },
      });

      if (!city) return false;

      return (
        city.stateId === stateId &&
        city.state.countryId === countryId &&
        city.isActive &&
        city.state.isActive &&
        city.state.country.isActive
      );
    } catch (error) {
      logger.error(
        { error, countryId, stateId, cityId },
        "Error validating location hierarchy"
      );
      return false;
    }
  }

  /**
   * Obtener nombre completo de ubicación (país, estado, ciudad)
   * Útil para mostrar en la UI
   */
  static async getLocationDisplayName(
    countryId?: string | null,
    stateId?: string | null,
    cityId?: string | null
  ): Promise<string> {
    try {
      const parts: string[] = [];

      if (cityId) {
        const city = await prisma.city.findUnique({
          where: { id: cityId },
          select: { nameEs: true, name: true },
        });
        if (city) parts.push(city.nameEs || city.name);
      }

      if (stateId) {
        const state = await prisma.state.findUnique({
          where: { id: stateId },
          select: { nameEs: true, name: true },
        });
        if (state) parts.push(state.nameEs || state.name);
      }

      if (countryId) {
        const country = await prisma.country.findUnique({
          where: { id: countryId },
          select: { nameEs: true, name: true },
        });
        if (country) parts.push(country.nameEs || country.name);
      }

      return parts.join(", ");
    } catch (error) {
      logger.error(
        { error, countryId, stateId, cityId },
        "Error getting location display name"
      );
      return "";
    }
  }
}

