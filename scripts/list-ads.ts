import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const ads = await prisma.advertisement.findMany({
    orderBy: { displayOrder: "asc" },
  });

  console.log("--- START ADS ---");
  ads.forEach((ad) => {
    console.log(
      `ID: ${ad.id} | Order: ${ad.displayOrder} | Active: ${ad.isActive} | Title: ${ad.title}`
    );
  });
  console.log("--- END ADS ---");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
