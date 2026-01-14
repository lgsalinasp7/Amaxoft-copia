/**
 * Quick seed script - creates admin user and tenant
 */
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Quick Seed - Creando datos base...\n");

  try {
    // 1. Crear usuario admin
    console.log("1️⃣ Creando usuario admin...");
    const admin = await prisma.user.upsert({
      where: { email: "admin@amaxoft.com" },
      update: {},
      create: {
        email: "admin@amaxoft.com",
        name: "Administrador",
        role: "ADM1",
        isActive: true,
        customId: "ADM001",
      },
    });
    console.log(`   ✅ Usuario: ${admin.email} (ID: ${admin.id})`);

    // 2. Crear tenant empresa-demo
    console.log("\n2️⃣ Creando tenant empresa-demo...");
    const tenant = await prisma.tenant.upsert({
      where: { slug: "empresa-demo" },
      update: {},
      create: {
        userId: admin.id,
        name: "Empresa Demo S.A.S",
        slug: "empresa-demo",
        email: "demo@empresademo.com",
        phone: "3001234567",
        nit: "900123456-7",
        address: "Calle 123 #45-67, Bogotá",
        city: "Bogotá",
        plan: "PRO",
        maxUsers: 15,
        maxOrdenes: 500,
        status: "ACTIVE",
        branchName: "tenant_empresa-demo",
        connectionUrl: process.env.DATABASE_URL,
        activatedAt: new Date(),
      },
    });
    console.log(`   ✅ Tenant: ${tenant.name} (slug: ${tenant.slug})`);

    console.log("\n" + "═".repeat(50));
    console.log("✅ Seed completado!");
    console.log("═".repeat(50));
    console.log("\n🔗 Acceso:");
    console.log(`   http://localhost:3000/tenant/empresa-demo`);
    console.log(`   http://localhost:3000/tenant/empresa-demo/proyectos`);
  } catch (error) {
    console.error("❌ Error:", error.message);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main();
