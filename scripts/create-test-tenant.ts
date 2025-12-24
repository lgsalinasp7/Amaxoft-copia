/**
 * Script para crear un Tenant de Prueba
 *
 * Ejecutar: npx ts-node --skip-project scripts/create-test-tenant.ts
 *
 * Esto crea un tenant de prueba para poder probar el flujo
 * sin necesidad de configurar Neon.
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🚀 Creando Tenant de Prueba...\n");

  try {
    // Buscar un usuario admin existente
    const adminUser = await prisma.user.findFirst({
      where: {
        role: { in: ["ADM1", "ADM2", "CEO1", "CEOM"] },
        isActive: true,
      },
    });

    if (!adminUser) {
      console.log("❌ No se encontró un usuario admin para asociar al tenant");
      console.log("   Por favor crea primero un usuario con rol ADM1 o superior");
      process.exit(1);
    }

    console.log(`📋 Usuario admin encontrado: ${adminUser.name} (${adminUser.email})`);

    // Verificar si ya existe un tenant de prueba
    const existingTenant = await prisma.tenant.findUnique({
      where: { slug: "empresa-demo" },
    });

    if (existingTenant) {
      console.log("\n⚠️ Ya existe un tenant de prueba con slug 'empresa-demo'");
      console.log(`   ID: ${existingTenant.id}`);
      console.log(`   Estado: ${existingTenant.status}`);
      console.log(`\n✅ Puedes acceder al tenant en:`);
      console.log(`   http://localhost:3000/tenant/empresa-demo`);
      await prisma.$disconnect();
      return;
    }

    // Crear el tenant de prueba
    const tenant = await prisma.tenant.create({
      data: {
        userId: adminUser.id,
        name: "Empresa Demo S.A.S",
        slug: "empresa-demo",
        email: "demo@empresademo.com",
        phone: "3001234567",
        nit: "900123456-7",
        address: "Calle 123 #45-67, Bogotá",
        city: "Bogotá",
        plan: "PRO", // TenantPlan enum
        maxUsers: 15,
        maxOrdenes: 500,
        status: "ACTIVE", // TenantStatus enum
        branchName: "tenant_empresa-demo_test",
        // En desarrollo, usamos la misma BD principal
        connectionUrl: process.env.DATABASE_URL || "",
        activatedAt: new Date(),
      },
    });

    console.log("\n✅ Tenant creado exitosamente!\n");
    console.log("═".repeat(50));
    console.log("📋 Datos del Tenant:");
    console.log("═".repeat(50));
    console.log(`   ID:          ${tenant.id}`);
    console.log(`   Nombre:      ${tenant.name}`);
    console.log(`   Slug:        ${tenant.slug}`);
    console.log(`   NIT:         ${tenant.nit}`);
    console.log(`   Email:       ${tenant.email}`);
    console.log(`   Plan:        ${tenant.plan}`);
    console.log(`   Estado:      ${tenant.status}`);
    console.log(`   Propietario: ${adminUser.name}`);
    console.log("═".repeat(50));

    console.log("\n🔗 URLs de Acceso:");
    console.log("═".repeat(50));
    console.log(`   Dashboard Tenant:     http://localhost:3000/tenant/${tenant.slug}`);
    console.log(`   Lista de Órdenes:     http://localhost:3000/tenant/${tenant.slug}/ordenes`);
    console.log(`   Panel Admin (Tenants): http://localhost:3000/dashboard/empresas`);
    console.log("═".repeat(50));

    console.log("\n📝 Próximos pasos:");
    console.log("   1. Accede al dashboard del tenant");
    console.log("   2. Explora las órdenes de trabajo");
    console.log("   3. Prueba crear una nueva orden");
    console.log("   4. Revisa las vistas Kanban y Tabla");
    console.log("");
  } catch (error) {
    console.error("❌ Error creando tenant:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
