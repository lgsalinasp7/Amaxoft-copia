import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

const ciiuDataPath = path.join(process.cwd(), "src/data/ciiu/ciiu-data.json");
const ciiuData = JSON.parse(fs.readFileSync(ciiuDataPath, "utf-8"));

const prisma = new PrismaClient();

interface CiiuData {
  sections: Array<{
    code: string;
    name: string;
    nameEs: string;
    codes: Array<{
      code: string;
      name: string;
      nameEs: string;
    }>;
  }>;
}

async function seedCiiu() {
  console.log("🏭 Iniciando seed de datos CIIU...");

  const data = ciiuData as CiiuData;

  try {
    for (const sectionData of data.sections) {
      console.log(
        `\n📌 Procesando sección: ${sectionData.code} - ${sectionData.nameEs || sectionData.name}`
      );

      const section = await prisma.ciiuSection.upsert({
        where: { code: sectionData.code },
        update: {
          name: sectionData.name,
          nameEs: sectionData.nameEs,
          isActive: true,
        },
        create: {
          code: sectionData.code,
          name: sectionData.name,
          nameEs: sectionData.nameEs,
          isActive: true,
        },
      });

      console.log(
        `  ✅ Sección creada/actualizada: ${section.code} - ${section.nameEs || section.name}`
      );

      for (const codeData of sectionData.codes) {
        await prisma.ciiuCode.upsert({
          where: {
            sectionId_code: {
              sectionId: section.id,
              code: codeData.code,
            },
          },
          update: {
            name: codeData.name,
            nameEs: codeData.nameEs,
            isActive: true,
          },
          create: {
            code: codeData.code,
            name: codeData.name,
            nameEs: codeData.nameEs,
            sectionId: section.id,
            isActive: true,
          },
        });
      }
      console.log(`    ✅ ${sectionData.codes.length} códigos CIIU procesados`);
    }

    console.log("\n✅ Seed de datos CIIU completado exitosamente!");
    const sectionCount = await prisma.ciiuSection.count({ where: { isActive: true } });
    const codeCount = await prisma.ciiuCode.count({ where: { isActive: true } });
    console.log("\n📊 Estadísticas:");
    console.log(`   Secciones CIIU: ${sectionCount}`);
    console.log(`   Códigos CIIU: ${codeCount}`);
  } catch (error) {
    console.error("❌ Error durante el seed:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedCiiu()
  .then(() => {
    console.log("\n✨ Proceso completado");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n💥 Error fatal:", error);
    process.exit(1);
  });
