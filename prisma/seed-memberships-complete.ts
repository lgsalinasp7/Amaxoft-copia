/**
 * Script para poblar las membresías con TODOS los campos de la landing page
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const membershipsData = [
  {
    id: "basico",
    name: "BÁSICO",
    price: 600000,
    period: "COP/año",
    discount: 0,
    features: [
      "Reunión virtual para creación del plan de montaje.",
      "Asesoría virtual grupal (2 sesiones de control de montaje).",
      "Soporte técnico vía telefónica y WhatsApp.",
      "Horario de atención: Lunes a viernes de 8:00 a.m. - 12:00 m. y 2:00 p.m. - 5:00 p.m.",
    ],
    color: "#166099",
    bgGradient: "from-amaxoft-blue to-amaxoft-blue-light",
    popular: false,
    imageThumbnail: "/memBasico.png",
    modalTitle: "Membresía BÁSICO - Ideal para empezar",
    modalDescription:
      "La membresía perfecta para pequeños negocios que están comenzando. Incluye soporte esencial y asesoría para el montaje inicial de tu software.",
    modalDetailedFeatures: JSON.stringify([
      "Reunión virtual para creación del plan de montaje personalizado",
      "Asesoría virtual grupal (2 sesiones de control de montaje)",
      "Soporte técnico vía telefónica y WhatsApp",
      "Horario de atención: Lunes a viernes de 8:00 a.m. - 12:00 m. y 2:00 p.m. - 5:00 p.m.",
      "Acceso a documentación básica",
      "Actualizaciones del software incluidas",
    ]),
    modalBenefits: JSON.stringify([
      "Implementación básica incluida",
      "Capacitación inicial para tu equipo",
      "Soporte técnico en horario laboral",
      "Sin costos ocultos - VALOR ANUAL",
      "Ideal para negocios pequeños",
    ]),
    modalImage: "/memBasico.png",
  },
  {
    id: "pro",
    name: "PRO",
    price: 960000,
    period: "COP/año",
    discount: 5,
    features: [
      "Incluye todo lo de la Membresía Básica",
      "Asesoría virtual grupal (4 sesiones de control de montaje).",
      "Asesoría virtual personalizada (1 al mes, no acumulable).",
      "Descuento del 5% en compra de software y servicios.",
    ],
    color: "#cc131c",
    bgGradient: "from-amaxoft-red to-amaxoft-red-dark",
    popular: true,
    imageThumbnail: "/memPro.png",
    modalTitle: "Membresía PRO - Ideal para Pymes en crecimiento",
    modalDescription:
      "Nuestra membresía más popular. Diseñada para Pymes con mediano volumen de ventas que necesitan mayor acompañamiento y soporte prioritario.",
    modalDetailedFeatures: JSON.stringify([
      "Incluye TODOS los beneficios de la Membresía Básica",
      "Asesoría virtual grupal (4 sesiones de control de montaje)",
      "Asesoría virtual personalizada (1 sesión al mes, no acumulable)",
      "Descuento del 5% en compra de software y servicios",
      "Soporte prioritario con menor tiempo de respuesta",
      "Acceso a webinars exclusivos",
      "Capacitación avanzada trimestral",
      "Actualizaciones prioritarias",
    ]),
    modalBenefits: JSON.stringify([
      "Implementación express en 12 horas",
      "Capacitación avanzada personalizada",
      "Soporte prioritario 24/7",
      "VALOR ANUAL con descuento incluido",
      "Descuento 5% en productos y servicios",
      "Ideal para Pymes en crecimiento",
    ]),
    modalImage: "/memPro.png",
  },
  {
    id: "plus",
    name: "PLUS",
    price: 1200000,
    period: "COP/año",
    discount: 10,
    features: [
      "Incluye todo lo de la Membresía Pro",
      "Asesoría virtual personalizada (2 al mes, no acumulables).",
      "Descuento del 10% en compra de software y servicios.",
    ],
    color: "#3698d0",
    bgGradient: "from-amaxoft-blue-light to-amaxoft-blue",
    popular: false,
    imageThumbnail: "/memPlus.png",
    modalTitle: "Membresía PLUS - Solución empresarial completa",
    modalDescription:
      "La membresía premium para empresas que requieren el máximo nivel de soporte, acompañamiento continuo y descuentos significativos.",
    modalDetailedFeatures: JSON.stringify([
      "Incluye TODOS los beneficios de la Membresía PRO",
      "Asesoría virtual personalizada (2 sesiones al mes, no acumulables)",
      "Descuento del 10% en compra de software y servicios",
      "Soporte VIP con respuesta inmediata",
      "Gerente de cuenta dedicado",
      "Capacitación mensual personalizada",
      "Acceso anticipado a nuevas funcionalidades",
      "Consultoría empresarial incluida",
      "Integración con otros sistemas",
      "Reportes personalizados mensuales",
    ]),
    modalBenefits: JSON.stringify([
      "Implementación VIP inmediata",
      "Capacitación empresarial completa",
      "Soporte VIP 24/7 con respuesta prioritaria",
      "VALOR ANUAL con máximo ahorro",
      "Descuento 10% en todos los productos y servicios",
      "Gerente de cuenta dedicado",
      "Ideal para empresas grandes",
      "Consultoría empresarial incluida",
    ]),
    modalImage: "/memPlus.png",
  },
];

async function main() {
  console.log("🌱 Sembrando membresías con datos completos de landing page...\n");

  for (const membershipData of membershipsData) {
    console.log(`📝 Procesando membresía: ${membershipData.name}`);

    const membership = await prisma.membership.upsert({
      where: { name: membershipData.name },
      update: {
        price: membershipData.price,
        period: membershipData.period,
        discount: membershipData.discount,
        features: membershipData.features,
        color: membershipData.color,
        bgGradient: membershipData.bgGradient,
        popular: membershipData.popular,
        imageThumbnail: membershipData.imageThumbnail,
        modalTitle: membershipData.modalTitle,
        modalDescription: membershipData.modalDescription,
        modalDetailedFeatures: membershipData.modalDetailedFeatures,
        modalBenefits: membershipData.modalBenefits,
        modalImage: membershipData.modalImage,
        isActive: true,
      },
      create: {
        id: membershipData.id,
        name: membershipData.name,
        price: membershipData.price,
        period: membershipData.period,
        discount: membershipData.discount,
        features: membershipData.features,
        color: membershipData.color,
        bgGradient: membershipData.bgGradient,
        popular: membershipData.popular,
        imageThumbnail: membershipData.imageThumbnail,
        modalTitle: membershipData.modalTitle,
        modalDescription: membershipData.modalDescription,
        modalDetailedFeatures: membershipData.modalDetailedFeatures,
        modalBenefits: membershipData.modalBenefits,
        modalImage: membershipData.modalImage,
        isActive: true,
      },
    });

    console.log(`  ✅ Membresía "${membership.name}" guardada`);
    console.log(`     - Precio: $${membership.price}`);
    console.log(`     - Descuento: ${membership.discount}%`);
    console.log(`     - Popular: ${membership.popular ? "Sí" : "No"}`);
    console.log(`     - Features: ${membership.features.length} características`);
    console.log(`     - Modal configurado: ${membership.modalTitle ? "Sí" : "No"}\n`);
  }

  console.log("✅ Todas las membresías han sido sembradas correctamente\n");

  // Verificar que se guardaron
  const count = await prisma.membership.count({ where: { isActive: true } });
  console.log(`📊 Total de membresías activas: ${count}`);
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
