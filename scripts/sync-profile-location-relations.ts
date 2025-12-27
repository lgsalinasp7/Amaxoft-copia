/**
 * Script para sincronizar relaciones de ubicación desde campos legacy
 * Busca los IDs de relaciones (cityId, stateId, countryId) basándose en los nombres legacy
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🚀 Iniciando sincronización de relaciones de ubicación...\n");

  try {
    // Obtener perfiles que tienen campos legacy pero no relaciones
    const profiles = await prisma.profile.findMany({
      where: {
        OR: [
          // Tiene cityLegacy pero no cityId
          { cityLegacy: { not: null }, cityId: null },
          // Tiene departmentLegacy pero no stateId
          { departmentLegacy: { not: null }, stateId: null },
          // Tiene countryLegacy pero no countryId
          { countryLegacy: { not: null }, countryId: null },
        ],
      },
      select: {
        id: true,
        userId: true,
        cityLegacy: true,
        departmentLegacy: true,
        countryLegacy: true,
        cityId: true,
        stateId: true,
        countryId: true,
      },
    });

    console.log(`📊 Encontrados ${profiles.length} perfiles para sincronizar\n`);

    if (profiles.length === 0) {
      console.log("✅ No hay perfiles que necesiten sincronización.");
      return;
    }

    let updated = 0;
    let errors = 0;
    let skipped = 0;

    for (const profile of profiles) {
      try {
        const updates: {
          cityId?: string | null;
          stateId?: string | null;
          countryId?: string | null;
        } = {};

        // Buscar cityId desde cityLegacy
        if (profile.cityLegacy && !profile.cityId) {
          const city = await prisma.city.findFirst({
            where: {
              OR: [
                { nameEs: { contains: profile.cityLegacy, mode: "insensitive" } },
                { name: { contains: profile.cityLegacy, mode: "insensitive" } },
              ],
            },
            select: { id: true },
          });
          if (city) {
            updates.cityId = city.id;
          } else {
            console.log(`⚠️ No se encontró ciudad para: ${profile.cityLegacy}`);
          }
        }

        // Buscar stateId desde departmentLegacy
        if (profile.departmentLegacy && !profile.stateId) {
          const state = await prisma.state.findFirst({
            where: {
              OR: [
                { nameEs: { contains: profile.departmentLegacy, mode: "insensitive" } },
                { name: { contains: profile.departmentLegacy, mode: "insensitive" } },
              ],
            },
            select: { id: true },
          });
          if (state) {
            updates.stateId = state.id;
          } else {
            console.log(`⚠️ No se encontró departamento para: ${profile.departmentLegacy}`);
          }
        }

        // Buscar countryId desde countryLegacy
        if (profile.countryLegacy && !profile.countryId) {
          const country = await prisma.country.findFirst({
            where: {
              OR: [
                { nameEs: { contains: profile.countryLegacy, mode: "insensitive" } },
                { name: { contains: profile.countryLegacy, mode: "insensitive" } },
              ],
            },
            select: { id: true },
          });
          if (country) {
            updates.countryId = country.id;
          } else {
            console.log(`⚠️ No se encontró país para: ${profile.countryLegacy}`);
          }
        }

        // Solo actualizar si hay cambios
        if (Object.keys(updates).length > 0) {
          await prisma.profile.update({
            where: { id: profile.id },
            data: updates,
          });

          updated++;
          console.log(
            `✅ Perfil ${profile.id} actualizado:`,
            Object.entries(updates)
              .filter(([_, v]) => v !== null && v !== undefined)
              .map(([k, v]) => `${k}=${v}`)
              .join(", ")
          );
        } else {
          skipped++;
        }
      } catch (error) {
        errors++;
        console.error(`❌ Error actualizando perfil ${profile.id}:`, error);
      }
    }

    console.log(`\n📈 Resumen:`);
    console.log(`   ✅ Actualizados: ${updated}`);
    console.log(`   ⏭️  Omitidos: ${skipped}`);
    console.log(`   ❌ Errores: ${errors}`);
    console.log(`\n✨ Sincronización completada!`);
  } catch (error) {
    console.error("❌ Error en la sincronización:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((error) => {
    console.error("❌ Error fatal:", error);
    process.exit(1);
  });

