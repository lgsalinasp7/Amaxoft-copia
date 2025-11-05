import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔓 Activando acceso al dashboard para usuarios de prueba...\n");

  // Lista de usuarios a activar
  const usersToActivate = [
    "admin.general@amaxoft.com",
    "admin.comercial@amaxoft.com",
    "director.general@amaxoft.com",
    "director.financiero@amaxoft.com",
    "gerente.general@amaxoft.com",
    "juan.perez@email.com",
    "ana.martinez@laterraza.com",
    "laura.sanchez@saludtotal.com",
    "sofia.ramirez@amaxoft.com",
    "roberto.mendoza@freelance.com",
  ];

  for (const email of usersToActivate) {
    try {
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: {
            hasCompletedPurchase: true,
            purchaseDate: new Date(),
            membershipId: user.currentMembershipId || "BASICO",
          },
        });
        console.log(`✅ ${email} - Acceso al dashboard activado`);
      } else {
        console.log(`⚠️  ${email} - Usuario no encontrado`);
      }
    } catch (error) {
      console.error(`❌ ${email} - Error:`, error);
    }
  }

  console.log("\n🎉 Proceso completado!");
  console.log("\n📋 Usuarios listos para probar el dashboard:");
  console.log("   - admin.general@amaxoft.com (ADM1)");
  console.log("   - director.general@amaxoft.com (CEO1)");
  console.log("   - sofia.ramirez@amaxoft.com (ASIN)");
  console.log("   - juan.perez@email.com (USST)");
  console.log("\n🔑 Password para todos: password123");
}

main()
  .catch((e) => {
    console.error("❌ Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
