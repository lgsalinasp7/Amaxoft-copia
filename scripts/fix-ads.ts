import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting ads fix...");

  // 1. Get existing ads
  const existingAds = await prisma.advertisement.findMany({
    orderBy: { displayOrder: "asc" },
  });

  console.log(`Found ${existingAds.length} existing ads.`);

  // 2. Reorder existing ads (add 2 to their current order or just assign 3, 4, 5)
  for (let i = 0; i < existingAds.length; i++) {
    const ad = existingAds[i];
    const newOrder = i + 3;
    await prisma.advertisement.update({
      where: { id: ad.id },
      data: { displayOrder: newOrder },
    });
    console.log(`Updated Ad ${ad.id} to order ${newOrder}`);
  }

  // 3. Create the 2 fallback ads as active in DB
  const fallbackAds = [
    {
      title: "Sistema POS Restaurantes",
      description:
        "Revoluciona tu restaurante con nuestro sistema POS de última generación. Control inteligente de mesas, inventario automatizado y análisis predictivo en tiempo real.",
      image: "/publicidadPpal.png",
      icon: "ShoppingCart",
      color: "#166099",
      bgColor: "linear-gradient(135deg, #166099 0%, #3698d0 100%)",
      features: [
        "Control Inteligente de Mesas",
        "Inventario con IA",
        "Analytics Avanzado",
        "Integración Cloud",
      ],
      displayOrder: 1,
      isActive: true,
    },
    {
      title: "Contabilidad Empresarial",
      description:
        "Plataforma contable de clase empresarial con automatización completa, cumplimiento fiscal garantizado y reportes ejecutivos en tiempo real.",
      image: "/publicidad2.jpg",
      icon: "TrendingUp",
      color: "#cc131c",
      bgColor: "linear-gradient(135deg, #cc131c 0%, #a01824 100%)",
      features: [
        "Automatización Total",
        "Cumplimiento Fiscal",
        "Reportes Ejecutivos",
        "Auditoría Digital",
      ],
      displayOrder: 2,
      isActive: true,
    },
  ];

  for (const adData of fallbackAds) {
    const created = await prisma.advertisement.create({
      data: adData,
    });
    console.log(`Created new active ad: ${created.title} with order ${created.displayOrder}`);
  }

  console.log("Ads fix completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
