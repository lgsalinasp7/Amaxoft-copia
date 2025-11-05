import { PrismaClient, UserRole, QuotationStatus } from "@prisma/client";

const prisma = new PrismaClient();

// Datos mock para desarrollo
const mockData = {
  users: [
    {
      email: "admin@amaxoft.com",
      name: "Administrador AMAXOFT",
      role: UserRole.ADM1,
      customId: "ADM001",
      isActive: true,
      companyName: "AMAXOFT Colombia",
      profilePhoto: "https://via.placeholder.com/150",
    },
    {
      email: "desarrollador@amaxoft.com",
      name: "Desarrollador Test",
      role: UserRole.USPR,
      customId: "DEV001",
      isActive: true,
      companyName: "AMAXOFT Colombia",
      profilePhoto: "https://via.placeholder.com/150",
    },
    {
      email: "cliente@ejemplo.com",
      name: "Cliente de Prueba",
      role: UserRole.USST,
      customId: "CLI001",
      isActive: true,
      companyName: "Empresa de Prueba",
      profilePhoto: "https://via.placeholder.com/150",
    },
  ],
  memberships: [
    {
      name: "Básica",
      price: 600000,
      period: "ANNUAL",
      discount: 0,
      features: ["Soporte básico", "Actualizaciones menores"],
      color: "#166099",
      bgGradient: "linear-gradient(135deg, #166099 0%, #3698d0 100%)",
      popular: false,
      isActive: true,
    },
    {
      name: "Pro",
      price: 960000,
      period: "ANNUAL",
      discount: 5,
      features: ["Soporte prioritario", "Actualizaciones completas", "Descuento 5%"],
      color: "#cc131c",
      bgGradient: "linear-gradient(135deg, #cc131c 0%, #ff6b6b 100%)",
      popular: true,
      isActive: true,
    },
    {
      name: "Plus",
      price: 1200000,
      period: "ANNUAL",
      discount: 10,
      features: ["Soporte premium", "Actualizaciones completas", "Descuento 10%", "Consultoría"],
      color: "#28a745",
      bgGradient: "linear-gradient(135deg, #28a745 0%, #20c997 100%)",
      popular: false,
      isActive: true,
    },
  ],
  contractPlans: [
    {
      name: "Plan 1 - 3 meses",
      duration: 3,
      discount: 0,
      description: "Contrato de 3 meses sin descuento",
      isActive: true,
    },
    {
      name: "Plan 2 - 6 meses",
      duration: 6,
      discount: 3,
      description: "Contrato de 6 meses con 3% de descuento",
      isActive: true,
    },
    {
      name: "Plan 3 - 12 meses",
      duration: 12,
      discount: 5,
      description: "Contrato de 12 meses con 5% de descuento",
      isActive: true,
    },
    {
      name: "Plan 4 - 24 meses",
      duration: 24,
      discount: 10,
      description: "Contrato de 24 meses con 10% de descuento",
      isActive: true,
    },
  ],
  categories: [
    {
      name: "Sistemas Contables",
      description: "Software de gestión contable y financiera",
      image: "/images/categories/contable.jpg",
      isActive: true,
    },
    {
      name: "POS Restaurantes",
      description: "Sistemas de punto de venta para restaurantes",
      image: "/images/categories/restaurante.jpg",
      isActive: true,
    },
    {
      name: "Gestión Empresarial",
      description: "Software de gestión empresarial integral",
      image: "/images/categories/empresarial.jpg",
      isActive: true,
    },
    {
      name: "POS Almacén",
      description: "Sistemas de punto de venta para almacenes",
      image: "/images/categories/almacen.jpg",
      isActive: true,
    },
  ],
  products: [
    {
      name: "Sistema Contable AMAXOFT",
      description: "Software completo de gestión contable y financiera",
      price: 500000,
      stock: 100,
      sku: "CONT-001",
      images: "/images/products/contable.jpg",
      isActive: true,
      categoryId: "", // Se asignará después
    },
    {
      name: "POS Bar-Restaurante",
      description: "Sistema de punto de venta especializado para restaurantes",
      price: 800000,
      stock: 50,
      sku: "POS-REST-001",
      images: "/images/products/restaurante.jpg",
      isActive: true,
      categoryId: "", // Se asignará después
    },
    {
      name: "Gestión Empresarial ADM",
      description: "Software integral de gestión empresarial",
      price: 1200000,
      stock: 25,
      sku: "ADM-001",
      images: "/images/products/empresarial.jpg",
      isActive: true,
      categoryId: "", // Se asignará después
    },
    {
      name: "POS Almacén-Tiendas",
      description: "Sistema de punto de venta para almacenes y tiendas",
      price: 600000,
      stock: 75,
      sku: "POS-ALM-001",
      images: "/images/products/almacen.jpg",
      isActive: true,
      categoryId: "", // Se asignará después
    },
  ],
};

async function seedMockData() {
  try {
    console.log("🌱 Iniciando seed de datos mock...");

    // Limpiar datos existentes (solo en desarrollo)
    if (process.env.NODE_ENV === "development") {
      console.log("🧹 Limpiando datos existentes...");
      await prisma.quotationItem.deleteMany();
      await prisma.quotation.deleteMany();
      await prisma.product.deleteMany();
      await prisma.category.deleteMany();
      await prisma.contractPlan.deleteMany();
      await prisma.membership.deleteMany();
      await prisma.user.deleteMany();
    }

    // Crear usuarios
    console.log("👥 Creando usuarios...");
    const createdUsers = [];
    for (const userData of mockData.users) {
      const user = await prisma.user.create({
        data: userData,
      });
      createdUsers.push(user);
      console.log(`✅ Usuario creado: ${user.name} (${user.email})`);
    }

    // Crear membresías
    console.log("💳 Creando membresías...");
    const createdMemberships = [];
    for (const membershipData of mockData.memberships) {
      const membership = await prisma.membership.create({
        data: membershipData,
      });
      createdMemberships.push(membership);
      console.log(`✅ Membresía creada: ${membership.name}`);
    }

    // Crear planes de contrato
    console.log("📋 Creando planes de contrato...");
    const createdContractPlans = [];
    for (const planData of mockData.contractPlans) {
      const plan = await prisma.contractPlan.create({
        data: planData,
      });
      createdContractPlans.push(plan);
      console.log(`✅ Plan creado: ${plan.name}`);
    }

    // Crear categorías
    console.log("📁 Creando categorías...");
    const createdCategories = [];
    for (const categoryData of mockData.categories) {
      const category = await prisma.category.create({
        data: categoryData,
      });
      createdCategories.push(category);
      console.log(`✅ Categoría creada: ${category.name}`);
    }

    // Crear productos
    console.log("📦 Creando productos...");
    const createdProducts = [];
    for (let i = 0; i < mockData.products.length; i++) {
      const productData = {
        ...mockData.products[i],
        categoryId: createdCategories[i].id,
      };
      const product = await prisma.product.create({
        data: productData,
      });
      createdProducts.push(product);
      console.log(`✅ Producto creado: ${product.name}`);
    }

    // Crear cotizaciones de ejemplo
    console.log("📄 Creando cotizaciones de ejemplo...");
    const quotations = [];
    for (let i = 0; i < 5; i++) {
      const user = createdUsers[i % createdUsers.length];
      const membership = createdMemberships[i % createdMemberships.length];
      const contractPlan = createdContractPlans[i % createdContractPlans.length];
      const product = createdProducts[i % createdProducts.length];

      const subtotal = product.basePrice || product.price || 0;
      const membershipDiscount = subtotal * (membership.discount / 100);
      const contractDiscount = subtotal * (contractPlan.discount / 100);
      const totalDiscount = membershipDiscount + contractDiscount;
      const finalTotal = subtotal - totalDiscount;

      const quotation = await prisma.quotation.create({
        data: {
          userId: user.id,
          membershipId: membership.id,
          contractPlanId: contractPlan.id,
          subtotal,
          membershipDiscount,
          contractDiscount,
          totalDiscount,
          finalTotal,
          status: QuotationStatus.OPEN,
          validity: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 días
          clientName: user.name || "Cliente Sin Nombre",
          clientEmail: user.email,
          clientPhone: "+57 300 123 4567",
          clientCompany: user.companyName || "Empresa de Prueba",
          consecutiveNumber: `COT-${String(i + 1).padStart(4, "0")}-${new Date().getFullYear()}`,
        },
      });

      // Crear items de cotización
      await prisma.quotationItem.create({
        data: {
          quotationId: quotation.id,
          productId: product.id,
          quantity: 1,
          unitPrice: product.basePrice || product.price || 0,
          totalPrice: product.basePrice || product.price || 0,
        },
      });

      quotations.push(quotation);
      console.log(`✅ Cotización creada: ${quotation.consecutiveNumber}`);
    }

    console.log("🎉 Seed de datos mock completado exitosamente!");
    console.log(`📊 Resumen:`);
    console.log(`   - Usuarios: ${createdUsers.length}`);
    console.log(`   - Membresías: ${createdMemberships.length}`);
    console.log(`   - Planes de contrato: ${createdContractPlans.length}`);
    console.log(`   - Categorías: ${createdCategories.length}`);
    console.log(`   - Productos: ${createdProducts.length}`);
    console.log(`   - Cotizaciones: ${quotations.length}`);
  } catch (error) {
    console.error("❌ Error en seed de datos mock:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar solo si es llamado directamente
if (require.main === module) {
  seedMockData()
    .then(() => {
      console.log("✅ Proceso completado");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Error:", error);
      process.exit(1);
    });
}

export { seedMockData };
