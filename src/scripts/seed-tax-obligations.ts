import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

const taxObligationsDataPath = path.join(
  process.cwd(),
  "src/data/tax-obligations/tax-obligations-data.json"
);
const taxObligationsData = JSON.parse(fs.readFileSync(taxObligationsDataPath, "utf-8"));

const prisma = new PrismaClient();

interface TaxObligationsData {
  obligations: Array<{
    code: string;
    name: string;
    nameEs: string;
    description?: string;
  }>;
}

async function seedTaxObligations() {
  console.log("📋 Iniciando seed de obligaciones tributarias...");

  const data = taxObligationsData as TaxObligationsData;

  try {
    for (const obligationData of data.obligations) {
      console.log(
        `\n📌 Procesando obligación: ${obligationData.code} - ${obligationData.nameEs || obligationData.name}`
      );

      await prisma.taxObligation.upsert({
        where: { code: obligationData.code },
        update: {
          name: obligationData.name,
          nameEs: obligationData.nameEs,
          description: obligationData.description || null,
          isActive: true,
        },
        create: {
          code: obligationData.code,
          name: obligationData.name,
          nameEs: obligationData.nameEs,
          description: obligationData.description || null,
          isActive: true,
        },
      });

      console.log(
        `  ✅ Obligación creada/actualizada: ${obligationData.code} - ${obligationData.nameEs || obligationData.name}`
      );
    }

    console.log("\n✅ Seed de obligaciones tributarias completado exitosamente!");
    const obligationCount = await prisma.taxObligation.count({ where: { isActive: true } });
    console.log("\n📊 Estadísticas:");
    console.log(`   Obligaciones tributarias: ${obligationCount}`);
  } catch (error) {
    console.error("❌ Error durante el seed:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedTaxObligations()
  .then(() => {
    console.log("\n✨ Proceso completado");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n💥 Error fatal:", error);
    process.exit(1);
  });
