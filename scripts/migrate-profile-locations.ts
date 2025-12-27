/**
 * Script de migración para llenar campos legacy de ubicación
 * desde las relaciones (cityId, stateId, countryId) en perfiles existentes
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🚀 Iniciando migración de campos legacy de ubicación...\n");

  try {
    // Obtener todos los perfiles que tienen relaciones pero campos legacy null
    const profiles = await prisma.profile.findMany({
      where: {
        OR: [
          // Tiene cityId pero cityLegacy es null
          { cityId: { not: null }, cityLegacy: null },
          // Tiene stateId pero departmentLegacy es null
          { stateId: { not: null }, departmentLegacy: null },
          // Tiene countryId pero countryLegacy es null
          { countryId: { not: null }, countryLegacy: null },
        ],
      },
      include: {
        cityRelation: {
          select: {
            nameEs: true,
            name: true,
          },
        },
        state: {
          select: {
            nameEs: true,
            name: true,
          },
        },
        country: {
          select: {
            nameEs: true,
            name: true,
          },
        },
      },
    });

    console.log(`📊 Encontrados ${profiles.length} perfiles para actualizar\n`);

    if (profiles.length === 0) {
      console.log("✅ No hay perfiles que necesiten migración.");
      return;
    }

    let updated = 0;
    let errors = 0;

    for (const profile of profiles) {
      try {
        const updates: {
          cityLegacy?: string | null;
          departmentLegacy?: string | null;
          countryLegacy?: string | null;
        } = {};

        // Actualizar cityLegacy desde cityRelation
        if (profile.cityId && !profile.cityLegacy && profile.cityRelation) {
          updates.cityLegacy = profile.cityRelation.nameEs || profile.cityRelation.name || null;
        }

        // Actualizar departmentLegacy desde state
        if (profile.stateId && !profile.departmentLegacy && profile.state) {
          updates.departmentLegacy = profile.state.nameEs || profile.state.name || null;
        }

        // Actualizar countryLegacy desde country
        if (profile.countryId && !profile.countryLegacy && profile.country) {
          updates.countryLegacy = profile.country.nameEs || profile.country.name || "Colombia";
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
        }
      } catch (error) {
        errors++;
        console.error(`❌ Error actualizando perfil ${profile.id}:`, error);
      }
    }

    console.log(`\n📈 Resumen:`);
    console.log(`   ✅ Actualizados: ${updated}`);
    console.log(`   ❌ Errores: ${errors}`);
    console.log(`\n✨ Migración completada!`);
  } catch (error) {
    console.error("❌ Error en la migración:", error);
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

