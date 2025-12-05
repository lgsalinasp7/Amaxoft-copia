import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import * as readline from "readline";

const prisma = new PrismaClient();

// Función para leer input del usuario de forma segura
function askQuestion(query: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) =>
    rl.question(query, (answer) => {
      rl.close();
      resolve(answer);
    })
  );
}

async function main() {
  console.log("🔐 Cambio de contraseña de usuario\n");

  // Solicitar email del usuario
  const email = await askQuestion("📧 Email del usuario: ");

  if (!email || !email.includes("@")) {
    console.error("❌ Email inválido");
    process.exit(1);
  }

  // Buscar usuario
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  if (!user) {
    console.error(`❌ Usuario con email ${email} no encontrado`);
    process.exit(1);
  }

  console.log(`\n✅ Usuario encontrado:`);
  console.log(`   Nombre: ${user.name}`);
  console.log(`   Email: ${user.email}`);
  console.log(`   Rol: ${user.role}\n`);

  // Solicitar nueva contraseña
  const password = await askQuestion("🔑 Nueva contraseña (mínimo 8 caracteres): ");

  if (!password || password.length < 8) {
    console.error("❌ La contraseña debe tener al menos 8 caracteres");
    process.exit(1);
  }

  // Confirmar contraseña
  const confirmPassword = await askQuestion("🔑 Confirmar contraseña: ");

  if (password !== confirmPassword) {
    console.error("❌ Las contraseñas no coinciden");
    process.exit(1);
  }

  // Hashear contraseña
  console.log("\n⏳ Hasheando contraseña...");
  const hashedPassword = await bcrypt.hash(password, 12);

  // Actualizar en la base de datos
  try {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
      },
    });

    console.log("\n✅ Contraseña actualizada exitosamente!");
    console.log(`\n📋 Usuario: ${user.email}`);
    console.log(`🔑 Nueva contraseña: ${password}`);
    console.log("\n⚠️  IMPORTANTE: Guarda esta contraseña de forma segura.");
  } catch (error) {
    console.error("\n❌ Error al actualizar la contraseña:", error);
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

