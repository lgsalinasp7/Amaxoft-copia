import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🔧 Verificando y corrigiendo usuarios...\n");

  const usersToCheck = ["admin.general@amaxoft.com", "lgsalinasp@gmail.com"];

  for (const email of usersToCheck) {
    try {
      const user = await prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
          hasCompletedPurchase: true,
          purchaseDate: true,
          membershipId: true,
          customId: true,
        },
      });

      if (!user) {
        console.log(`⚠️  ${email} - Usuario no encontrado`);
        continue;
      }

      console.log(`\n📋 Usuario: ${email}`);
      console.log(`   Nombre: ${user.name || "Sin nombre"}`);
      console.log(`   Rol: ${user.role}`);
      console.log(`   Activo: ${user.isActive}`);
      console.log(`   Acceso Dashboard: ${user.hasCompletedPurchase}`);
      console.log(`   Custom ID: ${user.customId}`);

      // Verificar si el nombre tiene caracteres extraños
      if (user.name && (user.name.includes("@") || user.name.includes("node"))) {
        console.log(`   ⚠️  Nombre contiene caracteres extraños: "${user.name}"`);

        // Intentar obtener el nombre del perfil
        const profile = await prisma.profile.findUnique({
          where: { userId: user.id },
          select: { fullName: true },
        });

        if (
          profile?.fullName &&
          !profile.fullName.includes("@") &&
          !profile.fullName.includes("node")
        ) {
          console.log(`   ✅ Corrigiendo nombre desde perfil: "${profile.fullName}"`);
          await prisma.user.update({
            where: { id: user.id },
            data: { name: profile.fullName },
          });
          console.log(`   ✅ Nombre corregido`);
        }
      }

      // Para admin, asegurar acceso al dashboard
      if (email === "admin.general@amaxoft.com" && !user.hasCompletedPurchase) {
        console.log(`   ⚠️  Admin sin acceso al dashboard - Corrigiendo...`);
        await prisma.user.update({
          where: { id: user.id },
          data: {
            hasCompletedPurchase: true,
            purchaseDate: user.purchaseDate || new Date(),
          },
        });
        console.log(`   ✅ Acceso al dashboard activado`);
      }
    } catch (error) {
      console.error(`❌ ${email} - Error:`, error);
    }
  }

  console.log("\n✅ Verificación completada!");
  console.log("\n💡 IMPORTANTE: Los usuarios deben cerrar sesión y volver a iniciar sesión");
  console.log("   para obtener un nuevo token con la información actualizada.");
}

main()
  .catch((e) => {
    console.error("❌ Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
