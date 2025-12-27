import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Verificando estado de perfiles...\n");

  try {
    const profiles = await prisma.profile.findMany({
      select: {
        id: true,
        userId: true,
        cityId: true,
        stateId: true,
        countryId: true,
        cityLegacy: true,
        departmentLegacy: true,
        countryLegacy: true,
      },
      take: 10,
    });

    console.log(`📊 Total de perfiles encontrados: ${profiles.length}\n`);

    if (profiles.length === 0) {
      console.log("⚠️ No hay perfiles en la base de datos.");
      return;
    }

    console.log("Estado de los primeros perfiles:\n");
    profiles.forEach((profile, index) => {
      console.log(`Perfil ${index + 1} (ID: ${profile.id}):`);
      console.log(`  - cityId: ${profile.cityId || "null"}`);
      console.log(`  - cityLegacy: ${profile.cityLegacy || "null"}`);
      console.log(`  - stateId: ${profile.stateId || "null"}`);
      console.log(`  - departmentLegacy: ${profile.departmentLegacy || "null"}`);
      console.log(`  - countryId: ${profile.countryId || "null"}`);
      console.log(`  - countryLegacy: ${profile.countryLegacy || "null"}`);
      console.log("");
    });

    // Contar perfiles que necesitan migración
    const needsMigration = await prisma.profile.count({
      where: {
        OR: [
          { cityId: { not: null }, cityLegacy: null },
          { stateId: { not: null }, departmentLegacy: null },
          { countryId: { not: null }, countryLegacy: null },
        ],
      },
    });

    console.log(`\n📈 Perfiles que necesitan migración: ${needsMigration}`);
  } catch (error) {
    console.error("❌ Error:", error);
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

