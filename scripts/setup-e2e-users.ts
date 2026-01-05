import { PrismaClient, UserRole, UserType, DocumentType, TaxRegime } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/**
 * Script para crear usuarios de prueba para tests e2e
 * Solo crea usuarios si no existen, no modifica usuarios existentes
 */
async function main() {
  console.log("🔧 Configurando usuarios de prueba para tests e2e...\n");

  // Hash de contraseña común para usuarios de prueba e2e
  const testPassword = await bcrypt.hash("password123", 10);

  // Usuarios de prueba para e2e
  const e2eUsers = [
    {
      email: "visitante@amaxoft.com",
      name: "Usuario Visitante E2E",
      role: UserRole.USST,
      customId: "E2E001",
      profile: {
        userType: UserType.NATURAL,
        email: "visitante@amaxoft.com",
        phone: "+57 300 123 4567",
        address: "Calle 123 #45-67",
        city: "Bogotá",
        department: "Cundinamarca",
        fullName: "Juan Pérez E2E",
        documentType: DocumentType.CEDULA_CIUDADANIA,
        documentNumber: "12345678",
        taxRegime: TaxRegime.SIMPLIFICADO,
      },
    },
    {
      email: "admin@amaxoft.com",
      name: "Administrador E2E",
      role: UserRole.ADM1,
      customId: "E2E002",
      profile: {
        userType: UserType.JURIDICA,
        email: "admin@amaxoft.com",
        phone: "+57 300 456 7890",
        address: "Calle 100 #15-30",
        city: "Bogotá",
        department: "Cundinamarca",
        companyName: "Empresa Administradora E2E S.A.S",
        nit: "900123456-7",
        companyTaxRegime: "RESPONSABLE_IVA" as any,
        legalRepresentativeName: "Ana Martínez E2E",
        legalRepresentativeDocument: "98765432",
      },
    },
  ];

  for (const userData of e2eUsers) {
    try {
      // Verificar si el usuario ya existe
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email },
      });

      if (existingUser) {
        console.log(
          `⚠️  Usuario ya existe: ${userData.email} - Se omite para no modificar datos existentes`
        );
        continue;
      }

      // Crear usuario solo si no existe
      const { profile, ...userInfo } = userData;

      const user = await prisma.user.create({
        data: {
          ...userInfo,
          password: testPassword,
          isActive: true,
        },
      });

      // Crear perfil
      await prisma.profile.create({
        data: {
          userId: user.id,
          ...profile,
        },
      });

      console.log(`✅ Usuario creado: ${user.email} (${user.role})`);
    } catch (error) {
      console.error(`❌ Error al crear usuario ${userData.email}:`, error);
    }
  }

  console.log("\n🎉 Configuración de usuarios e2e completada!");
  console.log("\n📋 Usuarios disponibles para tests e2e:");
  console.log("   - visitante@amaxoft.com / password123 (USST)");
  console.log("   - admin@amaxoft.com / password123 (ADM1)");
}

main()
  .catch((e) => {
    console.error("❌ Error durante la configuración:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
