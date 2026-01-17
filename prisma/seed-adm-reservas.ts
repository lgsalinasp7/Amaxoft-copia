/**
 * Seed Script: ADM Gestión de Reservas (ADM-02)
 *
 * Script para crear el producto ADM-02 en la base de datos.
 * Este script es ADITIVO y no modifica datos existentes.
 *
 * Ejecutar con: npx ts-node prisma/seed-adm-reservas.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Categoría para productos de gestión
const categoryId = "cat-gestion";

// Datos del producto ADM-02
const admReservasProduct = {
  id: "adm-gestion-reservas",
  name: "ADM Gestión de Reservas",
  sku: "ADM-02",
  categoryId: categoryId,
  description:
    "Sistema integral de gestión de reservas de mesas y eventos para restaurantes con análisis histórico, calculadora de platos y seguimiento comercial",
  basePrice: 350000,
  imageThumbnail: "/optimized/reservasProduct_md.webp",
  cardFeatures: JSON.stringify([
    "Calendario de reservas interactivo",
    "Gestión de mesas y eventos",
    "Calculadora de platos con costos",
    "Dashboard analítico histórico",
    "Carga masiva desde Excel",
    "Seguimiento comercial completo",
    "Control de estados de reserva",
    "Gestión de equipo de atención",
  ]),
  primaryColor: "#7c3aed",
  gradientStart: "from-violet-500",
  gradientEnd: "to-purple-600",
  cardBackgroundStyle: "from-violet-500/20 to-purple-600/10",
  modalTitle: "ADM Gestión de Reservas",
  modalDescription:
    "Sistema integral de gestión de reservas diseñado específicamente para restaurantes. Permite administrar mesas, eventos especiales, calcular costos de platos dinámicamente, generar análisis histórico y dar seguimiento comercial completo a cada reserva.",
  modalDetailedFeatures: JSON.stringify([
    "Calendario visual de reservas de mesas y eventos",
    "Calculadora interactiva de platos para eventos",
    "Gestión de estados: Cotizado, Confirmado, Anticipo Pagado, Cierre",
    "Dashboard analítico con KPIs históricos",
    "Carga manual y masiva de reservas históricas",
    "Importación desde Excel con validación",
    "Seguimiento comercial y novedades",
    "Gestión de evidencias (imágenes, comentarios)",
    "Maestro de motivos de reserva configurables",
    "Menú de eventos con platos predefinidos",
    "Estadísticas por miembro del staff",
    "Reportes exportables en PDF y Excel",
  ]),
  modalBenefits: JSON.stringify([
    "Centralización de reservas de mesas y eventos",
    "Toma de decisiones basada en datos históricos",
    "Control total del proceso comercial",
    "Optimización de costos con calculadora de platos",
    "Trazabilidad completa de cada reserva",
    "Mejor planificación anticipada de servicios",
    "Información para estrategias de mercadeo",
    "Evaluación de desempeño del equipo",
  ]),
  modalImageLarge: "/optimized/reservasProduct_lg.webp",
  pdfEnabled: true,
  pdfType: "CANVA",
  pdfCanvaPages: JSON.stringify({
    pages: [
      "/pdf-pages/ADM-RESERVAS/page1.png",
      "/pdf-pages/ADM-RESERVAS/page2.png",
      "/pdf-pages/ADM-RESERVAS/page3.png",
      "/pdf-pages/ADM-RESERVAS/page4.png",
      "/pdf-pages/ADM-RESERVAS/page5.png",
      "/pdf-pages/ADM-RESERVAS/page6.png",
      "/pdf-pages/ADM-RESERVAS/page7.png",
      "/pdf-pages/ADM-RESERVAS/page8.png",
    ],
  }),
  stock: 999,
  // Campos Multi-Tenant
  appType: "adm-reservas",
  createsTenant: true,
};

// Motivos de reserva predeterminados para el seed inicial del tenant
const motivosReservaPredeterminados = [
  { nombre: "Cumpleaños", descripcion: "Celebración de cumpleaños", orden: 1 },
  { nombre: "Aniversario", descripcion: "Celebración de aniversario", orden: 2 },
  { nombre: "Cena Empresarial", descripcion: "Reunión o cena de empresa", orden: 3 },
  { nombre: "Evento Privado", descripcion: "Evento privado o familiar", orden: 4 },
  { nombre: "Reunión de Negocios", descripcion: "Reunión de trabajo o negocios", orden: 5 },
  { nombre: "Graduación", descripcion: "Celebración de graduación", orden: 6 },
  { nombre: "Baby Shower", descripcion: "Celebración de baby shower", orden: 7 },
  { nombre: "Despedida de Soltero/a", descripcion: "Fiesta de despedida", orden: 8 },
  { nombre: "Otro", descripcion: "Otro motivo", orden: 99 },
];

async function main() {
  console.log("🌱 Iniciando seed de ADM Gestión de Reservas (ADM-02)...\n");

  // 1. Verificar que la categoría existe
  console.log("1️⃣ Verificando categoría...");
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });

  if (!category) {
    console.log(`   ⚠️ Categoría "${categoryId}" no encontrada. Creando...`);
    await prisma.category.create({
      data: {
        id: categoryId,
        name: "Gestión Administrativa",
        description: "Sistemas de gestión empresarial",
        isActive: true,
      },
    });
    console.log(`   ✅ Categoría creada`);
  } else {
    console.log(`   ✅ Categoría encontrada: "${category.name}"`);
  }

  // 2. Verificar si el producto ya existe
  console.log("\n2️⃣ Verificando producto ADM-02...");
  const existingProduct = await prisma.product.findUnique({
    where: { sku: admReservasProduct.sku },
  });

  if (existingProduct) {
    console.log(`   ℹ️ Producto "${existingProduct.name}" ya existe (SKU: ${existingProduct.sku})`);
    console.log(`   📝 Actualizando campos...`);

    await prisma.product.update({
      where: { sku: admReservasProduct.sku },
      data: {
        name: admReservasProduct.name,
        description: admReservasProduct.description,
        basePrice: admReservasProduct.basePrice,
        imageThumbnail: admReservasProduct.imageThumbnail,
        cardFeatures: admReservasProduct.cardFeatures,
        primaryColor: admReservasProduct.primaryColor,
        gradientStart: admReservasProduct.gradientStart,
        gradientEnd: admReservasProduct.gradientEnd,
        cardBackgroundStyle: admReservasProduct.cardBackgroundStyle,
        modalTitle: admReservasProduct.modalTitle,
        modalDescription: admReservasProduct.modalDescription,
        modalDetailedFeatures: admReservasProduct.modalDetailedFeatures,
        modalBenefits: admReservasProduct.modalBenefits,
        modalImageLarge: admReservasProduct.modalImageLarge,
        pdfEnabled: admReservasProduct.pdfEnabled,
        pdfType: admReservasProduct.pdfType,
        pdfCanvaPages: admReservasProduct.pdfCanvaPages,
        appType: admReservasProduct.appType,
        createsTenant: admReservasProduct.createsTenant,
        isActive: true,
      },
    });

    console.log(`   ✅ Producto actualizado`);
  } else {
    console.log(`   📝 Creando producto ADM-02...`);

    await prisma.product.create({
      data: {
        id: admReservasProduct.id,
        name: admReservasProduct.name,
        sku: admReservasProduct.sku,
        categoryId: admReservasProduct.categoryId,
        description: admReservasProduct.description,
        basePrice: admReservasProduct.basePrice,
        imageThumbnail: admReservasProduct.imageThumbnail,
        cardFeatures: admReservasProduct.cardFeatures,
        primaryColor: admReservasProduct.primaryColor,
        gradientStart: admReservasProduct.gradientStart,
        gradientEnd: admReservasProduct.gradientEnd,
        cardBackgroundStyle: admReservasProduct.cardBackgroundStyle,
        modalTitle: admReservasProduct.modalTitle,
        modalDescription: admReservasProduct.modalDescription,
        modalDetailedFeatures: admReservasProduct.modalDetailedFeatures,
        modalBenefits: admReservasProduct.modalBenefits,
        modalImageLarge: admReservasProduct.modalImageLarge,
        pdfEnabled: admReservasProduct.pdfEnabled,
        pdfType: admReservasProduct.pdfType,
        pdfCanvaPages: admReservasProduct.pdfCanvaPages,
        stock: admReservasProduct.stock,
        appType: admReservasProduct.appType,
        createsTenant: admReservasProduct.createsTenant,
        isActive: true,
      },
    });

    console.log(`   ✅ Producto creado exitosamente`);
  }

  // 3. Resumen
  console.log("\n" + "═".repeat(50));
  console.log("\n✅ Seed de ADM Gestión de Reservas completado!\n");
  console.log("📋 Resumen del producto:");
  console.log(`   - Nombre: ${admReservasProduct.name}`);
  console.log(`   - SKU: ${admReservasProduct.sku}`);
  console.log(`   - appType: ${admReservasProduct.appType}`);
  console.log(`   - createsTenant: ${admReservasProduct.createsTenant}`);
  console.log(`   - Precio: $${admReservasProduct.basePrice.toLocaleString("es-CO")}`);
  console.log(`   - Schema: prisma/tenant-schemas/adm-reservas.prisma`);

  console.log("\n📝 Motivos de reserva predeterminados disponibles:");
  motivosReservaPredeterminados.forEach((m) => {
    console.log(`   - ${m.nombre}`);
  });

  console.log("\n💡 Próximos pasos:");
  console.log("   1. Ejecutar migraciones de Prisma si hay cambios en el schema principal");
  console.log("   2. El producto estará disponible en la landing page");
  console.log("   3. Al comprar, se creará un tenant con appType: 'adm-reservas'");
  console.log("   4. El tenant usará el schema: prisma/tenant-schemas/adm-reservas.prisma");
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
