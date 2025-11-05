import { PrismaClient, MembershipStatus, DiscountType } from "@prisma/client";

const prisma = new PrismaClient();

async function seedReferenceData() {
  console.log("🌱 Iniciando seed de datos de referencia...");

  try {
    // 1. Crear Membresías
    console.log("📦 Creando membresías...");
    const memberships = await prisma.membership.createMany({
      data: [
        {
          id: "mem-basic",
          name: "Membresía Básica",
          price: 50000,
          period: "MONTHLY",
          discount: 0,
          features: ["Funcionalidades básicas", "Soporte por email", "Actualizaciones mensuales"],
          color: "#3B82F6",
          bgGradient: "from-blue-500 to-blue-600",
          popular: false,
          isActive: true,
        },
        {
          id: "mem-pro",
          name: "Membresía Pro",
          price: 150000,
          period: "MONTHLY",
          discount: 0,
          features: [
            "Todas las funcionalidades básicas",
            "Soporte prioritario",
            "Actualizaciones semanales",
            "Más usuarios",
          ],
          color: "#10B981",
          bgGradient: "from-green-500 to-green-600",
          popular: true,
          isActive: true,
        },
        {
          id: "mem-plus",
          name: "Membresía Plus",
          price: 300000,
          period: "MONTHLY",
          discount: 0,
          features: [
            "Todas las funcionalidades Pro",
            "Soporte 24/7",
            "Actualizaciones diarias",
            "Usuarios ilimitados",
          ],
          color: "#F59E0B",
          bgGradient: "from-yellow-500 to-yellow-600",
          popular: false,
          isActive: true,
        },
      ],
      skipDuplicates: true,
    });
    console.log(`✅ ${memberships.count} membresías creadas`);

    // 2. Crear Planes de Contrato
    console.log("📋 Creando planes de contrato...");
    const contractPlans = await prisma.contractPlan.createMany({
      data: [
        {
          id: "plan-monthly",
          name: "Plan Mensual",
          duration: 1,
          discount: 0,
          description: "Plan de contrato mensual",
          isActive: true,
        },
        {
          id: "plan-quarterly",
          name: "Plan Trimestral",
          duration: 3,
          discount: 5,
          description: "Plan de contrato trimestral con descuento",
          isActive: true,
        },
        {
          id: "plan-annual",
          name: "Plan Anual",
          duration: 12,
          discount: 15,
          description: "Plan de contrato anual con descuento significativo",
          isActive: true,
        },
      ],
      skipDuplicates: true,
    });
    console.log(`✅ ${contractPlans.count} planes de contrato creados`);

    // 3. Crear Categorías de Productos
    console.log("🏷️ Creando categorías de productos...");
    const categories = await prisma.category.createMany({
      data: [
        {
          id: "cat-software",
          name: "Software",
          description: "Software empresarial y aplicaciones",
          isActive: true,
        },
        {
          id: "cat-consulting",
          name: "Consultoría",
          description: "Servicios de consultoría y asesoría",
          isActive: true,
        },
        {
          id: "cat-training",
          name: "Capacitación",
          description: "Servicios de capacitación y entrenamiento",
          isActive: true,
        },
        {
          id: "cat-support",
          name: "Soporte",
          description: "Servicios de soporte técnico",
          isActive: true,
        },
      ],
      skipDuplicates: true,
    });
    console.log(`✅ ${categories.count} categorías creadas`);

    // 4. Crear Productos Básicos
    console.log("📦 Creando productos básicos...");
    const products = await prisma.product.createMany({
      data: [
        {
          id: "prod-admin",
          sku: "ADM-001",
          name: "Sistema Administrativo",
          description: "Sistema completo de administración empresarial",
          price: 200000,
          categoryId: "cat-software",
          isActive: true,
          stock: 999,
          images: "admin-product.png",
        },
        {
          id: "prod-pos",
          sku: "POS-001",
          name: "Sistema POS",
          description: "Sistema de punto de venta completo",
          price: 150000,
          categoryId: "cat-software",
          isActive: true,
          stock: 999,
          images: "pos-product.png",
        },
        {
          id: "prod-inventory",
          sku: "INV-001",
          name: "Sistema de Inventario",
          description: "Gestión completa de inventario",
          price: 120000,
          categoryId: "cat-software",
          isActive: true,
          stock: 999,
          images: "inventory-product.png",
        },
        {
          id: "prod-consulting",
          sku: "CON-001",
          name: "Consultoría Empresarial",
          description: "Servicio de consultoría empresarial",
          price: 500000,
          categoryId: "cat-consulting",
          isActive: true,
          stock: 999,
          images: "consulting-product.png",
        },
      ],
      skipDuplicates: true,
    });
    console.log(`✅ ${products.count} productos creados`);

    // 5. Crear Configuración Bancaria
    console.log("🏦 Creando configuración bancaria...");
    const bankConfig = await prisma.bankAccountConfig.createMany({
      data: [
        {
          id: "bank-main",
          bankName: "Banco Principal",
          accountType: "CORRIENTE",
          accountNumber: "1234567890",
          accountHolder: "AMAXOFT SAS",
          identificationType: "NIT",
          identificationNumber: "900123456-1",
          isActive: true,
          displayOrder: 1,
        },
      ],
      skipDuplicates: true,
    });
    console.log(`✅ ${bankConfig.count} configuraciones bancarias creadas`);

    console.log("🎉 Seed de datos de referencia completado exitosamente!");
  } catch (error) {
    console.error("❌ Error durante el seed de datos de referencia:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar el seed
seedReferenceData()
  .then(() => {
    console.log("✅ Proceso completado");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  });
