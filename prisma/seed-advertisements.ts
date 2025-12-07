import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Creando publicidades del hero...");

  // Eliminar publicidades existentes para recrearlas
  await prisma.advertisement.deleteMany({});

  // Crear las 2 publicidades del hero - SOLO imagen y orden
  const advertisements = [
    {
      title: "",
      description: "",
      image: "/publicidadPpal.png",
      icon: undefined,
      color: "#166099",
      bgColor: undefined,
      features: [],
      displayOrder: 0,
      isActive: true,
    },
    {
      title: "",
      description: "",
      image: "/publicidad2.jpg",
      icon: undefined,
      color: "#166099",
      bgColor: undefined,
      features: [],
      displayOrder: 1,
      isActive: true,
    },
  ];

  for (const adData of advertisements) {
    const ad = await prisma.advertisement.create({
      data: adData,
    });
    console.log(`✅ Publicidad creada: ${ad.title} (Orden: ${ad.displayOrder})`);
  }

  console.log("✅ Publicidades del hero creadas exitosamente");
}

main()
  .catch((e) => {
    console.error("❌ Error creando publicidades:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

