/**
 * Script para poblar los productos con TODOS los campos de la landing page
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Primero necesitamos asegurarnos de que las categorías existan
const categoriesData = [
  {
    id: "cat-gestion",
    name: "Gestión Administrativa",
    description: "Sistemas de gestión empresarial",
  },
  { id: "cat-contable", name: "Contabilidad", description: "Software contable y tributario" },
  { id: "cat-pos-almacen", name: "POS Almacén", description: "Punto de venta para tiendas" },
  {
    id: "cat-pos-restaurante",
    name: "POS Restaurante",
    description: "Punto de venta para restaurantes",
  },
  { id: "cat-pos-comandero", name: "POS Comandero", description: "Sistema de comandas digitales" },
  { id: "cat-pos-hostal", name: "POS Hostal", description: "Sistema para hoteles y hostales" },
];

const productsData = [
  // 1. Gestión Empresarial ADM
  {
    id: "gestion-empresarial-adm",
    name: "Gestión Empresarial ADM",
    sku: "ADM-001",
    categoryId: "cat-gestion",
    description: "Sistema integral de gestión administrativa empresarial",
    basePrice: 300000,
    imageThumbnail: "/optimized/adminProduct_md.webp",
    cardFeatures: JSON.stringify([
      "Módulo de recursos humanos",
      "Gestión de inventarios",
      "Contabilidad integrada",
      "Reportes gerenciales",
      "Dashboard ejecutivo",
    ]),
    primaryColor: "#166099",
    gradientStart: "from-amaxoft-blue-light",
    gradientEnd: "to-amaxoft-blue",
    cardBackgroundStyle: "from-amaxoft-blue-light/20 to-amaxoft-blue/10",
    modalTitle: "Gestión Empresarial ADM",
    modalDescription:
      "Sistema integral de gestión administrativa empresarial que centraliza todas las operaciones de la empresa en una sola plataforma.",
    modalDetailedFeatures: JSON.stringify([
      "Módulo de recursos humanos completo",
      "Gestión de inventarios avanzada",
      "Contabilidad integrada",
      "Reportes gerenciales personalizables",
      "Dashboard ejecutivo en tiempo real",
      "Gestión de proyectos",
      "Control de presupuestos",
      "Integración con sistemas externos",
    ]),
    modalBenefits: JSON.stringify([
      "Centralización de información empresarial",
      "Mejora en la toma de decisiones",
      "Automatización de procesos administrativos",
      "Visibilidad completa del negocio",
      "Reducción de costos operativos",
      "Escalabilidad empresarial",
    ]),
    modalImageLarge: "/optimized/adminProduct_md.webp",
    pdfEnabled: true,
    pdfType: "CANVA",
    pdfCanvaPages: JSON.stringify({
      pages: [
        "/pdf-pages/ADM/page1.png",
        "/pdf-pages/ADM/page2.png",
        "/pdf-pages/ADM/page3.png",
        "/pdf-pages/ADM/page4.png",
        "/pdf-pages/ADM/page5.png",
        "/pdf-pages/ADM/page6.png",
        "/pdf-pages/ADM/page7.png",
        "/pdf-pages/ADM/page8.png",
      ],
    }),
    stock: 999,
  },

  // 2. Amaxoft Contable Web
  {
    id: "sistema-contable",
    name: "Amaxoft Contable Web",
    sku: "CONTA-001",
    categoryId: "cat-contable",
    description:
      "La evolución web de un software contable con más de 25 años de experiencia comprobada en empresas.",
    basePrice: 150000,
    imageThumbnail: "/optimized/contproduct_md.webp",
    cardFeatures: JSON.stringify([
      "Migración sin pérdida de datos y conocimiento informático",
      "Sencillez operativa para contadores y auxiliares contables",
      "Seguridad empresarial con AWS AMAZON",
      "Integración total con POS Almacén, Bar-Restaurante, Hostal y Comandero",
      "Sincronización automática con ADM Gestión Empresarial",
      "Contabilización automática en tiempo real",
      "Escalabilidad desde PYMEs hasta múltiples sucursales",
      "Acceso multiplataforma (PC, Tablet, Móvil)",
    ]),
    primaryColor: "#166099",
    gradientStart: "from-amaxoft-blue",
    gradientEnd: "to-amaxoft-blue-light",
    cardBackgroundStyle: "from-amaxoft-blue/20 to-amaxoft-blue-light/10",
    modalTitle: "Amaxoft Contable Web",
    modalDescription:
      "La evolución web de un software contable de Escritorio, con más de 25 años de experiencia comprobada en empresas. Manteniendo la robustez funcional de la versión de escritorio, proponemos una plataforma web moderna, simple de configurar y usar, diseñada para agilizar procesos contables, administrativos y comerciales.",
    modalDetailedFeatures: JSON.stringify([
      "Migración sin pérdida de datos y conocimiento informático",
      "Sencillez operativa para contadores y auxiliares contables",
      "Seguridad empresarial con AWS AMAZON",
      "Integración total con POS Almacén, Bar-Restaurante, Hostal y Comandero",
      "Sincronización automática con ADM Gestión Empresarial",
      "Contabilización automática en tiempo real",
      "Escalabilidad desde PYMEs hasta múltiples sucursales",
      "Acceso multiplataforma (PC, Tablet, Móvil)",
    ]),
    modalBenefits: JSON.stringify([
      "25 años de experiencia comprobada en empresas",
      "Alta disponibilidad, seguridad y escalabilidad con AWS",
      "Portabilidad de datos para consulta en cualquier dispositivo",
      "Integración nativa con todos los módulos AMAXOFT",
      "Configuración sin soporte técnico intensivo",
      "Cumplimiento de estándares de calidad en seguridad",
    ]),
    modalImageLarge: "/optimized/contproduct_md.webp",
    pdfEnabled: true,
    pdfType: "CANVA",
    pdfCanvaPages: JSON.stringify({
      pages: [
        "/pdf-pages/amaxoft-web/page1.png",
        "/pdf-pages/amaxoft-web/page2.png",
        "/pdf-pages/amaxoft-web/page3.png",
        "/pdf-pages/amaxoft-web/page4.png",
        "/pdf-pages/amaxoft-web/page5.png",
        "/pdf-pages/amaxoft-web/page6.png",
        "/pdf-pages/amaxoft-web/page7.png",
        "/pdf-pages/amaxoft-web/page8.png",
      ],
    }),
    stock: 999,
  },

  // 3. POS Almacén-Tiendas
  {
    id: "pos-almacen-tiendas",
    name: "POS Almacén-Tiendas",
    sku: "POSALM-001",
    categoryId: "cat-pos-almacen",
    description: "Sistema de punto de venta para almacenes y tiendas minoristas",
    basePrice: 180000,
    imageThumbnail: "/optimized/almacenProduct_md.webp",
    cardFeatures: JSON.stringify([
      "Control de stock en tiempo real",
      "Códigos de barras",
      "Promociones y descuentos",
      "Clientes frecuentes",
      "Reportes de ventas",
    ]),
    primaryColor: "#cc131c",
    gradientStart: "from-amaxoft-red",
    gradientEnd: "to-amaxoft-red-dark",
    cardBackgroundStyle: "from-amaxoft-red/20 to-amaxoft-red-dark/10",
    modalTitle: "POS Almacén-Tiendas",
    modalDescription:
      "Sistema de punto de venta especializado para almacenes y tiendas minoristas con control total del inventario y ventas.",
    modalDetailedFeatures: JSON.stringify([
      "Control de stock en tiempo real",
      "Sistema de códigos de barras",
      "Promociones y descuentos automáticos",
      "Programa de clientes frecuentes",
      "Reportes de ventas detallados",
      "Gestión de proveedores",
      "Control de precios dinámico",
      "Integración con sistemas de inventario",
    ]),
    modalBenefits: JSON.stringify([
      "Control preciso del inventario",
      "Reducción de pérdidas por robo",
      "Mejora en la rotación de productos",
      "Optimización de precios",
      "Fidelización de clientes",
      "Aumento en las ventas",
    ]),
    modalImageLarge: "/optimized/almacenProduct_md.webp",
    pdfEnabled: true,
    pdfType: "CANVA",
    stock: 999,
  },

  // 4. POS Bar-Restaurante
  {
    id: "pos-bar-restaurante",
    name: "POS Bar-Restaurante",
    sku: "POSREST-001",
    categoryId: "cat-pos-restaurante",
    description: "Sistema de punto de venta especializado para bares y restaurantes",
    basePrice: 200000,
    imageThumbnail: "/optimized/restProduct_md.webp",
    cardFeatures: JSON.stringify([
      "Gestión de mesas y comandas",
      "Control de inventario",
      "Reportes de ventas",
      "Integración con cocina",
      "Módulo de delivery",
    ]),
    primaryColor: "#cc131c",
    gradientStart: "from-amaxoft-red",
    gradientEnd: "to-amaxoft-red-dark",
    cardBackgroundStyle: "from-amaxoft-red/20 to-amaxoft-red-dark/10",
    modalTitle: "POS Bar-Restaurante",
    modalDescription:
      "Sistema de punto de venta especializado para bares y restaurantes con funcionalidades avanzadas para la gestión completa del negocio gastronómico.",
    modalDetailedFeatures: JSON.stringify([
      "Gestión de mesas y comandas",
      "Control de inventario en tiempo real",
      "Reportes de ventas detallados",
      "Integración con cocina",
      "Módulo de delivery integrado",
      "Gestión de personal y turnos",
      "Control de costos y márgenes",
      "Integración con sistemas de pago",
    ]),
    modalBenefits: JSON.stringify([
      "Optimización del flujo de trabajo en cocina",
      "Control total del inventario",
      "Reportes en tiempo real",
      "Mejora en la experiencia del cliente",
      "Reducción de errores en pedidos",
      "Aumento en la eficiencia operativa",
    ]),
    modalImageLarge: "/optimized/restProduct_md.webp",
    pdfEnabled: true,
    pdfType: "CANVA",
    stock: 999,
  },

  // 5. POS Comandero
  {
    id: "pos-comandero",
    name: "POS Comandero",
    sku: "POSCMD-001",
    categoryId: "cat-pos-comandero",
    description: "Sistema de comandas digitales para restaurantes",
    basePrice: 120000,
    imageThumbnail: "/optimized/ComanderoProduct_md.webp",
    cardFeatures: JSON.stringify([
      "Comandas digitales",
      "Comunicación cocina-sala",
      "Tiempos de preparación",
      "Estados de pedidos",
      "Reportes de productividad",
    ]),
    primaryColor: "#cc131c",
    gradientStart: "from-amaxoft-red",
    gradientEnd: "to-amaxoft-red-dark",
    cardBackgroundStyle: "from-amaxoft-red/20 to-amaxoft-red-dark/10",
    modalTitle: "POS Comandero",
    modalDescription:
      "Sistema de comandas digitales que revoluciona la comunicación entre cocina y sala en restaurantes.",
    modalDetailedFeatures: JSON.stringify([
      "Comandas digitales en tiempo real",
      "Comunicación directa cocina-sala",
      "Control de tiempos de preparación",
      "Estados de pedidos en vivo",
      "Reportes de productividad",
      "Gestión de menús dinámicos",
      "Control de ingredientes",
      "Integración con sistemas de pago",
    ]),
    modalBenefits: JSON.stringify([
      "Eliminación de errores en pedidos",
      "Reducción de tiempos de espera",
      "Mejora en la comunicación",
      "Aumento en la productividad",
      "Mejor experiencia del cliente",
      "Control preciso de inventarios",
    ]),
    modalImageLarge: "/optimized/ComanderoProduct_md.webp",
    pdfEnabled: true,
    pdfType: "CANVA",
    stock: 999,
  },

  // 6. POS Hostal-Hotel
  {
    id: "pos-hostal-hotel",
    name: "POS Hostal-Hotel",
    sku: "POSHOST-001",
    categoryId: "cat-pos-hostal",
    description: "Sistema especializado para hoteles y hostales",
    basePrice: 250000,
    imageThumbnail: "/optimized/hostalProduct_md.webp",
    cardFeatures: JSON.stringify([
      "Gestión de habitaciones",
      "Reservas online",
      "Check-in/Check-out",
      "Servicios adicionales",
      "Reportes de ocupación",
    ]),
    primaryColor: "#166099",
    gradientStart: "from-amaxoft-blue",
    gradientEnd: "to-amaxoft-blue-light",
    cardBackgroundStyle: "from-amaxoft-blue/20 to-amaxoft-blue-light/10",
    modalTitle: "POS Hostal-Hotel",
    modalDescription:
      "Sistema especializado para la gestión completa de hoteles y hostales, desde reservas hasta servicios adicionales.",
    modalDetailedFeatures: JSON.stringify([
      "Gestión completa de habitaciones",
      "Sistema de reservas online",
      "Check-in/Check-out automatizado",
      "Gestión de servicios adicionales",
      "Reportes de ocupación detallados",
      "Control de tarifas dinámicas",
      "Gestión de huéspedes",
      "Integración con sistemas de pago",
    ]),
    modalBenefits: JSON.stringify([
      "Optimización de la ocupación",
      "Mejora en la experiencia del huésped",
      "Automatización de procesos",
      "Control de ingresos en tiempo real",
      "Reducción de errores manuales",
      "Aumento en la eficiencia operativa",
    ]),
    modalImageLarge: "/optimized/hostalProduct_md.webp",
    pdfEnabled: true,
    pdfType: "CANVA",
    stock: 999,
  },
];

async function main() {
  console.log("🌱 Sembrando categorías...\n");

  // Crear o actualizar categorías
  for (const categoryData of categoriesData) {
    await prisma.category.upsert({
      where: { id: categoryData.id },
      update: {
        name: categoryData.name,
        description: categoryData.description,
        isActive: true,
      },
      create: {
        id: categoryData.id,
        name: categoryData.name,
        description: categoryData.description,
        isActive: true,
      },
    });
    console.log(`  ✅ Categoría "${categoryData.name}" creada/actualizada`);
  }

  console.log("\n🌱 Sembrando productos con datos completos de landing page...\n");

  for (const productData of productsData) {
    console.log(`📝 Procesando producto: ${productData.name}`);

    const product = await prisma.product.upsert({
      where: { sku: productData.sku },
      update: {
        name: productData.name,
        categoryId: productData.categoryId,
        description: productData.description,
        basePrice: productData.basePrice,
        imageThumbnail: productData.imageThumbnail,
        cardFeatures: productData.cardFeatures,
        primaryColor: productData.primaryColor,
        gradientStart: productData.gradientStart,
        gradientEnd: productData.gradientEnd,
        cardBackgroundStyle: productData.cardBackgroundStyle,
        modalTitle: productData.modalTitle,
        modalDescription: productData.modalDescription,
        modalDetailedFeatures: productData.modalDetailedFeatures,
        modalBenefits: productData.modalBenefits,
        modalImageLarge: productData.modalImageLarge,
        pdfEnabled: productData.pdfEnabled,
        pdfType: productData.pdfType,
        pdfCanvaPages: productData.pdfCanvaPages,
        stock: productData.stock,
        isActive: true,
      },
      create: {
        id: productData.id,
        name: productData.name,
        sku: productData.sku,
        categoryId: productData.categoryId,
        description: productData.description,
        basePrice: productData.basePrice,
        imageThumbnail: productData.imageThumbnail,
        cardFeatures: productData.cardFeatures,
        primaryColor: productData.primaryColor,
        gradientStart: productData.gradientStart,
        gradientEnd: productData.gradientEnd,
        cardBackgroundStyle: productData.cardBackgroundStyle,
        modalTitle: productData.modalTitle,
        modalDescription: productData.modalDescription,
        modalDetailedFeatures: productData.modalDetailedFeatures,
        modalBenefits: productData.modalBenefits,
        modalImageLarge: productData.modalImageLarge,
        pdfEnabled: productData.pdfEnabled,
        pdfType: productData.pdfType,
        pdfCanvaPages: productData.pdfCanvaPages,
        stock: productData.stock,
        isActive: true,
      },
    });

    console.log(`  ✅ Producto "${product.name}" guardado`);
    console.log(`     - SKU: ${product.sku}`);
    console.log(`     - Precio: $${product.basePrice}`);
    console.log(`     - Categoría: ${productData.categoryId}`);
    console.log(
      `     - Features: ${productData.cardFeatures ? JSON.parse(productData.cardFeatures).length : 0} características`
    );
    console.log(`     - Modal configurado: ${product.modalTitle ? "Sí" : "No"}`);
    console.log(`     - PDF habilitado: ${product.pdfEnabled ? "Sí" : "No"}\n`);
  }

  console.log("✅ Todos los productos han sido sembrados correctamente\n");

  // Verificar que se guardaron
  const count = await prisma.product.count({ where: { isActive: true } });
  console.log(`📊 Total de productos activos: ${count}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Error:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
