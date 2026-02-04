import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const count = await prisma.advertisement.count();
  const ads = await prisma.advertisement.findMany({
    orderBy: { displayOrder: "asc" },
  });
  console.log(`Total advertisements: ${count}`);
  console.log(JSON.stringify(ads, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
