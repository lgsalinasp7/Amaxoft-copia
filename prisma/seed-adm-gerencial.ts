/**
 * Seed Script: ADM Gerencial
 *
 * Script para poblar datos de prueba en un tenant de ADM Gerencial.
 * Ejecutar con: npx ts-node prisma/seed-adm-gerencial.ts <tenant-slug>
 */

import { PrismaClient } from "@prisma/client";
import { getOrCreateConnection } from "../src/infrastructure/database/tenant-connection";
import { tenantRepository } from "../src/modules/tenants/repository/tenant.repository";

const prisma = new PrismaClient();

async function seedAdmGerencial(tenantSlug: string) {
  console.log(`🌱 Iniciando seed de ADM Gerencial para tenant: ${tenantSlug}\n`);

  // Obtener tenant completo desde BD principal
  const tenantMain = await prisma.tenant.findUnique({
    where: { slug: tenantSlug },
    select: { id: true, name: true, slug: true, connectionUrl: true, status: true },
  });

  if (!tenantMain || tenantMain.status !== "ACTIVE") {
    throw new Error(`Tenant '${tenantSlug}' no encontrado o inactivo`);
  }

  if (!tenantMain.connectionUrl) {
    throw new Error(`Tenant '${tenantSlug}' no tiene base de datos configurada`);
  }

  // Conectar a la BD del tenant
  const tenantPrisma = await getOrCreateConnection(tenantSlug, tenantMain.connectionUrl);

  try {
    // 1. Crear configuración inicial
    console.log("📋 Creando configuración inicial...");
    const config = await (tenantPrisma as any).configuracion.upsert({
      where: { id: "config-1" },
      update: {},
      create: {
        id: "config-1",
        nombreEmpresa: tenantMain.name,
        prefijoOrdenes: "OT",
        siguienteNumero: 1,
        metodoPorDefecto: "POR_ACTIVIDADES",
        diasAlertaRetraso: 3,
      },
    });
    console.log("  ✅ Configuración creada\n");

    // 2. Crear usuarios de prueba
    console.log("👥 Creando usuarios de prueba...");
    const usuarios = [
      {
        email: "admin@example.com",
        nombre: "Administrador",
        rol: "ADMIN",
        horasSemanales: 40,
        activo: true,
      },
      {
        email: "supervisor@example.com",
        nombre: "Supervisor",
        rol: "SUPERVISOR",
        horasSemanales: 40,
        activo: true,
      },
      {
        email: "colaborador@example.com",
        nombre: "Colaborador",
        rol: "COLABORADOR",
        horasSemanales: 40,
        activo: true,
      },
    ];

    for (const usuarioData of usuarios) {
      await (tenantPrisma as any).usuarioTenant.upsert({
        where: { email: usuarioData.email },
        update: {},
        create: usuarioData,
      });
    }
    console.log(`  ✅ ${usuarios.length} usuarios creados\n`);

    // 3. Crear recursos materiales de ejemplo
    console.log("📦 Creando recursos materiales...");
    const materiales = [
      {
        nombre: "Laptop Dell",
        codigo: "EQ-001",
        descripcion: "Laptop para desarrollo",
        cantidad: 5,
        unidadMedida: "UND",
        cantidadMinima: 2,
        costoUnitario: 3500000,
        categoria: "Equipos",
        activo: true,
      },
      {
        nombre: "Monitor 27 pulgadas",
        codigo: "EQ-002",
        descripcion: "Monitor para estaciones de trabajo",
        cantidad: 8,
        unidadMedida: "UND",
        cantidadMinima: 3,
        costoUnitario: 1200000,
        categoria: "Equipos",
        activo: true,
      },
    ];

    for (const materialData of materiales) {
      await (tenantPrisma as any).recursoMaterial.upsert({
        where: { codigo: materialData.codigo },
        update: {},
        create: materialData,
      });
    }
    console.log(`  ✅ ${materiales.length} materiales creados\n`);

    // 4. Crear órdenes de trabajo de ejemplo
    console.log("📝 Creando órdenes de trabajo...");
    const ordenes = [
      {
        numero: "OT-2025-000001",
        nombre: "Implementación Sistema ERP",
        descripcion: "Proyecto de implementación del nuevo sistema ERP",
        estado: "EN_PROGRESO",
        prioridad: "ALTA",
        fechaInicio: new Date("2024-12-01"),
        fechaFinEstimada: new Date("2025-01-15"),
        presupuestoEstimado: 15000000,
        metodoProgreso: "POR_ACTIVIDADES",
        clienteNombre: "Empresa ABC",
        clienteEmail: "contacto@empresaabc.com",
      },
      {
        numero: "OT-2025-000002",
        nombre: "Migración Base de Datos",
        descripcion: "Migración de datos del sistema legacy",
        estado: "EN_PROGRESO",
        prioridad: "MEDIA",
        fechaInicio: new Date("2024-12-10"),
        fechaFinEstimada: new Date("2025-01-20"),
        presupuestoEstimado: 8000000,
        metodoProgreso: "POR_ACTIVIDADES",
        clienteNombre: "Empresa XYZ",
      },
    ];

    for (const ordenData of ordenes) {
      await (tenantPrisma as any).ordenTrabajo.upsert({
        where: { numero: ordenData.numero },
        update: {},
        create: ordenData,
      });
    }
    console.log(`  ✅ ${ordenes.length} órdenes creadas\n`);

    // 5. Crear proyectos de ejemplo
    console.log("📁 Creando proyectos...");
    const proyectos = [
      {
        codigo: "PROJ-001",
        nombre: "Proyecto de Desarrollo Web",
        descripcion: "Desarrollo de aplicación web",
        estado: "ACTIVO",
        prioridad: "ALTA",
        fechaInicio: new Date("2024-12-01"),
        fechaFinEstimada: new Date("2025-03-01"),
        presupuestoEstimado: 50000000,
        clienteNombre: "Cliente Principal",
      },
    ];

    for (const proyectoData of proyectos) {
      await (tenantPrisma as any).proyecto.upsert({
        where: { codigo: proyectoData.codigo },
        update: {},
        create: proyectoData,
      });
    }
    console.log(`  ✅ ${proyectos.length} proyectos creados\n`);

    console.log("🎉 Seed de ADM Gerencial completado exitosamente!");
  } catch (error) {
    console.error("❌ Error durante el seed:", error);
    throw error;
  }
}

// Ejecutar seed
const tenantSlug = process.argv[2];
if (!tenantSlug) {
  console.error("❌ Error: Debes proporcionar el slug del tenant");
  console.log("Uso: npx ts-node prisma/seed-adm-gerencial.ts <tenant-slug>");
  process.exit(1);
}

seedAdmGerencial(tenantSlug)
  .catch((e) => {
    console.error("❌ Error fatal:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
