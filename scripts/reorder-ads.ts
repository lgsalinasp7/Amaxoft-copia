import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔄 Reordenando publicidades de manera secuencial (1, 2, 3...)");

  // Obtener todas las publicidades ordenadas por su displayOrder actual o fecha de creación
  const advertisements = await prisma.advertisement.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });

  console.log(`Encontradas ${advertisements.length} publicidades.`);

  // Actualizar cada una con un nuevo displayOrder secuencial
  for (let i = 0; i < advertisements.length; i++) {
    const ad = advertisements[i];
    const newOrder = i + 1; // Empezar en 1 (1, 2, 3...)

    await prisma.advertisement.update({
      where: { id: ad.id },
      data: { displayOrder: newOrder },
    });

    console.log(`✅ Ad [${ad.id.substring(0, 8)}...]: Orden ${ad.displayOrder} ➡️ ${newOrder}`);
  }

  console.log("\n✨ Reordenamiento completado exitosamente.");
}

main()
  .catch((e) => {
    console.error("❌ Error durante el reordenamiento:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
