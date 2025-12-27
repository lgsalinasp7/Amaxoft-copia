/**
 * Helpers para manejar ubicaciones en perfiles
 * Obtiene nombres desde relaciones cuando los campos legacy están null
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export interface LocationNames {
  city: string | null;
  department: string | null;
  country: string | null;
}

/**
 * Obtiene los nombres de ubicación desde las relaciones si los campos legacy están null
 * @param profile - Perfil con relaciones incluidas
 * @returns Nombres de ubicación (city, department, country)
 */
export async function getLocationNamesFromRelations(profile: {
  cityId: string | null;
  stateId: string | null;
  countryId: string | null;
  cityLegacy: string | null;
  departmentLegacy: string | null;
  countryLegacy: string | null;
}): Promise<LocationNames> {
  let city = profile.cityLegacy;
  let department = profile.departmentLegacy;
  let country = profile.countryLegacy || "Colombia";

  // Si los campos legacy están null pero hay relaciones, obtener nombres desde las relaciones
  if (!city && profile.cityId) {
    const cityRecord = await prisma.city.findUnique({
      where: { id: profile.cityId },
      select: { nameEs: true, name: true },
    });
    if (cityRecord) {
      city = cityRecord.nameEs || cityRecord.name || null;
    }
  }

  if (!department && profile.stateId) {
    const stateRecord = await prisma.state.findUnique({
      where: { id: profile.stateId },
      select: { nameEs: true, name: true },
    });
    if (stateRecord) {
      department = stateRecord.nameEs || stateRecord.name || null;
    }
  }

  if (!country && profile.countryId) {
    const countryRecord = await prisma.country.findUnique({
      where: { id: profile.countryId },
      select: { nameEs: true, name: true },
    });
    if (countryRecord) {
      country = countryRecord.nameEs || countryRecord.name || "Colombia";
    }
  }

  return { city, department, country };
}

/**
 * Sincroniza campos legacy desde relaciones si están null
 * Útil para actualizar perfiles existentes
 */
export async function syncLegacyFieldsFromRelations(profileId: string): Promise<void> {
  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    select: {
      id: true,
      cityId: true,
      stateId: true,
      countryId: true,
      cityLegacy: true,
      departmentLegacy: true,
      countryLegacy: true,
    },
  });

  if (!profile) {
    throw new Error("Perfil no encontrado");
  }

  const locationNames = await getLocationNamesFromRelations(profile);

  // Actualizar solo si hay cambios
  const updates: {
    cityLegacy?: string | null;
    departmentLegacy?: string | null;
    countryLegacy?: string | null;
  } = {};

  if (!profile.cityLegacy && locationNames.city) {
    updates.cityLegacy = locationNames.city;
  }

  if (!profile.departmentLegacy && locationNames.department) {
    updates.departmentLegacy = locationNames.department;
  }

  if (!profile.countryLegacy && locationNames.country) {
    updates.countryLegacy = locationNames.country;
  }

  if (Object.keys(updates).length > 0) {
    await prisma.profile.update({
      where: { id: profileId },
      data: updates,
    });
  }
}

