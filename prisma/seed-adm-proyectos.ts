/**
 * Seed Script: ADM Proyectos
 *
 * Script para poblar datos de prueba en un tenant de ADM Proyectos (Scrum).
 * Ejecutar con: npx ts-node prisma/seed-adm-proyectos.ts <tenant-slug>
 */

import { PrismaClient } from "@prisma/client";
import { getOrCreateConnection } from "../src/infrastructure/database/tenant-connection";

const prisma = new PrismaClient();

async function seedAdmProyectos(tenantSlug: string) {
  console.log(`🌱 Iniciando seed de ADM Proyectos (Scrum) para tenant: ${tenantSlug}\n`);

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
        prefijoProyectos: "PRY",
        siguienteNumero: 1,
        duracionSprintPorDefecto: 2,
        diasAlertaRetraso: 3,
      },
    });
    console.log("  ✅ Configuración creada\n");

    // 2. Crear usuarios de prueba con roles Scrum
    console.log("👥 Creando usuarios de prueba con roles Scrum...");
    const usuarios = [
      {
        email: "product-owner@example.com",
        nombre: "Product Owner",
        rol: "ADMIN",
        rolScrumPreferido: "PRODUCT_OWNER",
        horasSemanales: 40,
        especialidades: ["product-management", "agile"],
        certificaciones: ["PSPO"],
        activo: true,
      },
      {
        email: "scrum-master@example.com",
        nombre: "Scrum Master",
        rol: "ADMIN",
        rolScrumPreferido: "SCUM_MASTER",
        horasSemanales: 40,
        especialidades: ["scrum", "agile-coaching"],
        certificaciones: ["PSM"],
        activo: true,
      },
      {
        email: "developer1@example.com",
        nombre: "Desarrollador 1",
        rol: "COLABORADOR",
        rolScrumPreferido: "DEVELOPER",
        horasSemanales: 40,
        especialidades: ["frontend", "react"],
        activo: true,
      },
      {
        email: "developer2@example.com",
        nombre: "Desarrollador 2",
        rol: "COLABORADOR",
        rolScrumPreferido: "DEVELOPER",
        horasSemanales: 40,
        especialidades: ["backend", "nodejs"],
        activo: true,
      },
    ];

    const usuariosCreados = [];
    for (const usuarioData of usuarios) {
      const usuario = await (tenantPrisma as any).usuarioTenant.upsert({
        where: { email: usuarioData.email },
        update: {},
        create: usuarioData,
      });
      usuariosCreados.push(usuario);
    }
    console.log(`  ✅ ${usuarios.length} usuarios creados\n`);

    // 3. Crear proyecto Scrum
    console.log("📁 Creando proyecto Scrum...");
    const proyecto = await (tenantPrisma as any).proyecto.upsert({
      where: { codigo: "PRY-000001" },
      update: {},
      create: {
        codigo: "PRY-000001",
        nombre: "Sistema de Gestión E-Commerce",
        descripcion: "Desarrollo de plataforma e-commerce con metodología Scrum",
        estado: "ACTIVO",
        prioridad: "ALTA",
        fechaInicio: new Date("2024-12-01"),
        fechaFinEstimada: new Date("2025-03-01"),
        presupuestoEstimado: 50000000,
        objetivoProyecto: "Crear una plataforma e-commerce completa y escalable",
        visionProducto: "Ser la plataforma líder de e-commerce en el mercado",
        responsableId: usuariosCreados[0].id,
      },
    });
    console.log("  ✅ Proyecto creado\n");

    // 4. Crear equipo Scrum
    console.log("👥 Creando equipo Scrum...");
    const equipo = await (tenantPrisma as any).equipoProyecto.create({
      data: {
        proyectoId: proyecto.id,
        nombre: "Equipo de Desarrollo",
        descripcion: "Equipo principal del proyecto",
        tipoEquipo: "DESARROLLO",
      },
    });

    // Agregar miembros al equipo
    await (tenantPrisma as any).miembroEquipo.createMany({
      data: [
        {
          equipoId: equipo.id,
          usuarioId: usuariosCreados[0].id,
          rolScrum: "PRODUCT_OWNER",
          dedicacion: 100,
        },
        {
          equipoId: equipo.id,
          usuarioId: usuariosCreados[1].id,
          rolScrum: "SCUM_MASTER",
          dedicacion: 100,
        },
        {
          equipoId: equipo.id,
          usuarioId: usuariosCreados[2].id,
          rolScrum: "DEVELOPER",
          dedicacion: 100,
        },
        {
          equipoId: equipo.id,
          usuarioId: usuariosCreados[3].id,
          rolScrum: "DEVELOPER",
          dedicacion: 100,
        },
      ],
    });
    console.log("  ✅ Equipo creado con 4 miembros\n");

    // 5. Crear Sprint 0 (Configuración)
    console.log("🏃 Creando Sprint 0...");
    const fechaInicioSprint0 = new Date("2024-12-01");
    const fechaFinSprint0 = new Date("2024-12-08");
    const sprint0 = await (tenantPrisma as any).sprint.create({
      data: {
        proyectoId: proyecto.id,
        numero: 0,
        nombre: "Sprint 0 - Configuración",
        objetivo:
          "Configurar el proyecto, definir roles, crear artefactos iniciales y alinear al equipo",
        esSprint0: true,
        duracionSemanas: 1,
        fechaInicio: fechaInicioSprint0,
        fechaFin: fechaFinSprint0,
        estado: "COMPLETADO",
        velocidadPlanificada: 0,
        velocidadReal: 0,
      },
    });
    console.log("  ✅ Sprint 0 creado\n");

    // 6. Crear Sprint 1 (Activo)
    console.log("🏃 Creando Sprint 1...");
    const fechaInicioSprint1 = new Date("2024-12-09");
    const fechaFinSprint1 = new Date("2024-12-23");
    const sprint1 = await (tenantPrisma as any).sprint.create({
      data: {
        proyectoId: proyecto.id,
        numero: 1,
        nombre: "Sprint 1 - Funcionalidades Base",
        objetivo: "Implementar funcionalidades base del catálogo de productos",
        esSprint0: false,
        duracionSemanas: 2,
        fechaInicio: fechaInicioSprint1,
        fechaFin: fechaFinSprint1,
        estado: "EN_PROGRESO",
        velocidadPlanificada: 21,
        velocidadReal: 15,
      },
    });
    console.log("  ✅ Sprint 1 creado\n");

    // 7. Crear Product Backlog Items
    console.log("📋 Creando Product Backlog Items...");
    const backlogItems = [
      {
        proyectoId: proyecto.id,
        titulo: "Registro de usuarios",
        descripcion: "Implementar el flujo de registro de nuevos usuarios",
        comoUsuario: "visitante del sitio",
        quiero: "poder crear una cuenta",
        paraque: "acceder a las funcionalidades de la plataforma",
        tipo: "USER_STORY",
        prioridad: "MUST_HAVE",
        orden: 1,
        storyPoints: 5,
        estado: "COMPLETADO",
        criteriosAceptacion:
          "- El usuario puede registrarse con email\n- Se envía email de confirmación\n- La contraseña cumple requisitos de seguridad",
        etiquetas: ["autenticación", "usuarios"],
      },
      {
        proyectoId: proyecto.id,
        titulo: "Catálogo de productos",
        descripcion: "Visualización del catálogo de productos con filtros",
        tipo: "USER_STORY",
        prioridad: "MUST_HAVE",
        orden: 2,
        storyPoints: 8,
        estado: "EN_SPRINT",
        etiquetas: ["productos", "frontend"],
      },
      {
        proyectoId: proyecto.id,
        titulo: "Carrito de compras",
        descripcion: "Funcionalidad de carrito de compras",
        tipo: "USER_STORY",
        prioridad: "MUST_HAVE",
        orden: 3,
        storyPoints: 5,
        estado: "NUEVO",
        etiquetas: ["carrito", "compras"],
      },
      {
        proyectoId: proyecto.id,
        titulo: "Proceso de checkout",
        descripcion: "Implementar el proceso de checkout y pago",
        tipo: "USER_STORY",
        prioridad: "SHOULD_HAVE",
        orden: 4,
        storyPoints: 13,
        estado: "NUEVO",
        etiquetas: ["checkout", "pagos"],
      },
    ];

    for (const itemData of backlogItems) {
      await (tenantPrisma as any).productBacklogItem.create({
        data: itemData,
      });
    }
    console.log(`  ✅ ${backlogItems.length} items del backlog creados\n`);

    // 8. Crear Sprint Backlog Items (asignar items al Sprint 1)
    console.log("📝 Creando Sprint Backlog Items...");
    const sprintBacklogItems = await (tenantPrisma as any).productBacklogItem.findMany({
      where: {
        proyectoId: proyecto.id,
        estado: "EN_SPRINT",
      },
      take: 2,
    });

    for (const item of sprintBacklogItems) {
      await (tenantPrisma as any).sprintBacklogItem.create({
        data: {
          sprintId: sprint1.id,
          backlogItemId: item.id,
          estado: "EN_PROGRESO",
          horasEstimadas: item.storyPoints ? item.storyPoints * 2 : 0,
          horasReales: 0,
        },
      });
    }
    console.log(`  ✅ ${sprintBacklogItems.length} items asignados al Sprint 1\n`);

    console.log("🎉 Seed de ADM Proyectos (Scrum) completado exitosamente!");
  } catch (error) {
    console.error("❌ Error durante el seed:", error);
    throw error;
  }
}

// Ejecutar seed
const tenantSlug = process.argv[2];
if (!tenantSlug) {
  console.error("❌ Error: Debes proporcionar el slug del tenant");
  console.log("Uso: npx ts-node prisma/seed-adm-proyectos.ts <tenant-slug>");
  process.exit(1);
}

seedAdmProyectos(tenantSlug)
  .catch((e) => {
    console.error("❌ Error fatal:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
