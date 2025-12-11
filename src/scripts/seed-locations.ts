import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

// Cargar datos desde JSON
const locationsDataPath = path.join(process.cwd(), "src/data/locations/locations-data.json");
const locationsData = JSON.parse(fs.readFileSync(locationsDataPath, "utf-8"));

const prisma = new PrismaClient();

interface LocationData {
  countries: Array<{
    code: string;
    name: string;
    nameEs: string;
    states: Array<{
      code: string;
      name: string;
      nameEs: string;
      cities: string[];
    }>;
  }>;
}

/**
 * Script para poblar la base de datos con datos de ubicación
 * Idempotente: puede ejecutarse múltiples veces sin duplicar datos
 */
async function seedLocations() {
  console.log("🌍 Iniciando seed de ubicaciones...");

  const data = locationsData as LocationData;

  try {
    // Procesar cada país
    for (const countryData of data.countries) {
      console.log(`\n📌 Procesando país: ${countryData.nameEs || countryData.name}`);

      // Crear o actualizar país
      const country = await prisma.country.upsert({
        where: { code: countryData.code },
        update: {
          name: countryData.name,
          nameEs: countryData.nameEs,
          isActive: true,
        },
        create: {
          code: countryData.code,
          name: countryData.name,
          nameEs: countryData.nameEs,
          isActive: true,
        },
      });

      console.log(`  ✅ País creado/actualizado: ${country.nameEs || country.name}`);

      // Procesar estados/departamentos del país
      for (const stateData of countryData.states) {
        // Crear o actualizar estado
        const state = await prisma.state.upsert({
          where: {
            countryId_code: {
              countryId: country.id,
              code: stateData.code,
            },
          },
          update: {
            name: stateData.name,
            nameEs: stateData.nameEs,
            isActive: true,
          },
          create: {
            code: stateData.code,
            name: stateData.name,
            nameEs: stateData.nameEs,
            countryId: country.id,
            isActive: true,
          },
        });

        console.log(`    ✅ Estado creado/actualizado: ${state.nameEs || state.name}`);

        // Procesar ciudades del estado
        for (const cityName of stateData.cities) {
          await prisma.city.upsert({
            where: {
              stateId_name: {
                stateId: state.id,
                name: cityName,
              },
            },
            update: {
              nameEs: cityName,
              isActive: true,
            },
            create: {
              name: cityName,
              nameEs: cityName,
              stateId: state.id,
              isActive: true,
            },
          });
        }

        console.log(`      ✅ ${stateData.cities.length} ciudades procesadas`);
      }
    }

    console.log("\n✅ Seed de ubicaciones completado exitosamente!");

    // Mostrar estadísticas
    const countryCount = await prisma.country.count({ where: { isActive: true } });
    const stateCount = await prisma.state.count({ where: { isActive: true } });
    const cityCount = await prisma.city.count({ where: { isActive: true } });

    console.log("\n📊 Estadísticas:");
    console.log(`   Países: ${countryCount}`);
    console.log(`   Estados/Departamentos: ${stateCount}`);
    console.log(`   Ciudades: ${cityCount}`);
  } catch (error) {
    console.error("❌ Error durante el seed:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar seed
seedLocations()
  .then(() => {
    console.log("\n✨ Proceso completado");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n💥 Error fatal:", error);
    process.exit(1);
  });

