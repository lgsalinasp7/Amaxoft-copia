import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🔐 Reseteando contraseña del administrador...\n");

  const adminEmail = "admin.general@amaxoft.com";
  const newPassword = "password123";

  // Buscar usuario
  const user = await prisma.user.findUnique({
    where: { email: adminEmail },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      hasCompletedPurchase: true,
    },
  });

  if (!user) {
    console.error(`❌ Usuario con email ${adminEmail} no encontrado`);
    console.log("\n💡 Ejecuta el seed primero: npm run seed");
    process.exit(1);
  }

  console.log(`✅ Usuario encontrado:`);
  console.log(`   Nombre: ${user.name}`);
  console.log(`   Email: ${user.email}`);
  console.log(`   Rol: ${user.role}`);
  console.log(`   Activo: ${user.isActive}`);
  console.log(`   Acceso Dashboard: ${user.hasCompletedPurchase}\n`);

  // Hashear contraseña (usando el mismo método que el seed)
  console.log("⏳ Hasheando contraseña...");
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Actualizar en la base de datos
  try {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        // Asegurar que tenga acceso al dashboard
        hasCompletedPurchase: true,
        isActive: true,
      },
    });

    console.log("\n✅ Contraseña reseteada exitosamente!");
    console.log(`\n📋 Credenciales del administrador:`);
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: ${newPassword}`);
    console.log(`   Rol: ${user.role}`);
    console.log("\n🎯 Ahora puedes iniciar sesión con estas credenciales.");
  } catch (error) {
    console.error("\n❌ Error al resetear la contraseña:", error);
    process.exit(1);
  }
}

main()
  .catch((e) => {
    console.error("❌ Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

