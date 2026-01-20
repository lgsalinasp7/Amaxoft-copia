/**
 * Script de Migración de Roles Existentes
 *
 * Este script migra los datos existentes de TenantUserAccess y TenantInvitation
 * para usar el nuevo sistema de roles dinámicos (appRoleId).
 *
 * Pasos:
 * 1. Primero ejecutar seed-roles.ts para crear los AppTypeConfig, Roles y Permisos
 * 2. Luego ejecutar este script para migrar los datos existentes
 *
 * Ejecutar con: npx ts-node prisma/migrate-roles.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Mapeo de roles legacy a roles del nuevo sistema
const ROLE_MAPPING: Record<string, string> = {
  // Roles existentes que se mapean directamente
  PROPIETARIO: "PROPIETARIO",
  CEO1: "ADMIN", // CEO1 mapea a ADMIN
  ADM2: "ADMIN", // ADM2 mapea a ADMIN
  ADM1: "ADMIN", // ADM1 mapea a ADMIN
  ADMIN: "ADMIN",
  GERENTE: "GERENTE",
  SUPERVISOR: "SUPERVISOR",
  COLABORADOR: "COLABORADOR",
  VISUALIZADOR: "VISUALIZADOR",
  HOSTESS: "COLABORADOR", // Hostess mapea a Colaborador
  CAJERO: "CAJERO",
  MESERO: "MESERO",
};

async function migrateExistingData() {
  console.log("🔄 Iniciando migración de datos existentes...\n");

  // 1. Obtener todos los tipos de app configurados
  const appTypeConfigs = await prisma.appTypeConfig.findMany({
    include: {
      roles: true,
    },
  });

  console.log(`📦 Encontrados ${appTypeConfigs.length} tipos de app configurados`);

  // Crear mapa de appType -> { rolName -> roleId }
  const rolesByAppType: Record<string, Record<string, string>> = {};
  for (const config of appTypeConfigs) {
    rolesByAppType[config.appType] = {};
    for (const role of config.roles) {
      rolesByAppType[config.appType][role.name] = role.id;
    }
    console.log(
      `  📋 ${config.appType}: ${config.roles.length} roles disponibles`
    );
  }

  // 2. Actualizar tenants para vincular con appTypeConfigId
  console.log("\n📊 Actualizando tenants con appTypeConfigId...");

  const tenantsToUpdate = await prisma.tenant.findMany({
    where: {
      appTypeConfigId: null,
    },
  });

  console.log(`  Encontrados ${tenantsToUpdate.length} tenants sin appTypeConfigId`);

  for (const tenant of tenantsToUpdate) {
    const appTypeConfig = appTypeConfigs.find(
      (c) => c.appType === tenant.appType
    );

    if (appTypeConfig) {
      await prisma.tenant.update({
        where: { id: tenant.id },
        data: { appTypeConfigId: appTypeConfig.id },
      });
      console.log(
        `    ✅ Tenant ${tenant.name} vinculado a ${appTypeConfig.appType}`
      );
    } else {
      console.log(
        `    ⚠️  Tenant ${tenant.name} tiene appType "${tenant.appType}" no configurado`
      );
    }
  }

  // 3. Migrar TenantUserAccess
  console.log("\n👥 Migrando TenantUserAccess...");

  const accessesToMigrate = await prisma.tenantUserAccess.findMany({
    where: {
      appRoleId: null,
    },
    include: {
      tenant: {
        select: {
          appType: true,
        },
      },
    },
  });

  console.log(`  Encontrados ${accessesToMigrate.length} accesos sin appRoleId`);

  let migratedAccesses = 0;
  let skippedAccesses = 0;

  for (const access of accessesToMigrate) {
    const appType = access.tenant.appType;
    const rolesForAppType = rolesByAppType[appType];

    if (!rolesForAppType) {
      console.log(
        `    ⚠️  AppType "${appType}" no configurado para acceso ${access.id}`
      );
      skippedAccesses++;
      continue;
    }

    // Buscar el rol correspondiente
    const targetRoleName = ROLE_MAPPING[access.rolTenant.toUpperCase()];
    let appRoleId: string | null = null;

    if (targetRoleName && rolesForAppType[targetRoleName]) {
      appRoleId = rolesForAppType[targetRoleName];
    } else {
      // Si no hay mapeo, buscar COLABORADOR como default
      appRoleId = rolesForAppType["COLABORADOR"] || null;
    }

    if (appRoleId) {
      await prisma.tenantUserAccess.update({
        where: { id: access.id },
        data: { appRoleId },
      });
      migratedAccesses++;
    } else {
      console.log(
        `    ⚠️  No se encontró rol para "${access.rolTenant}" en ${appType}`
      );
      skippedAccesses++;
    }
  }

  console.log(`  ✅ Migrados: ${migratedAccesses}`);
  console.log(`  ⏭️  Omitidos: ${skippedAccesses}`);

  // 4. Migrar TenantInvitation
  console.log("\n📧 Migrando TenantInvitation...");

  const invitationsToMigrate = await prisma.tenantInvitation.findMany({
    where: {
      appRoleId: null,
      status: "PENDING",
    },
    include: {
      tenant: {
        select: {
          appType: true,
        },
      },
    },
  });

  console.log(
    `  Encontradas ${invitationsToMigrate.length} invitaciones pendientes sin appRoleId`
  );

  let migratedInvitations = 0;
  let skippedInvitations = 0;

  for (const invitation of invitationsToMigrate) {
    const appType = invitation.tenant.appType;
    const rolesForAppType = rolesByAppType[appType];

    if (!rolesForAppType) {
      console.log(
        `    ⚠️  AppType "${appType}" no configurado para invitación ${invitation.id}`
      );
      skippedInvitations++;
      continue;
    }

    // Buscar el rol correspondiente
    const targetRoleName = ROLE_MAPPING[invitation.rolTenant.toUpperCase()];
    let appRoleId: string | null = null;

    if (targetRoleName && rolesForAppType[targetRoleName]) {
      appRoleId = rolesForAppType[targetRoleName];
    } else {
      // Si no hay mapeo, buscar COLABORADOR como default
      appRoleId = rolesForAppType["COLABORADOR"] || null;
    }

    if (appRoleId) {
      await prisma.tenantInvitation.update({
        where: { id: invitation.id },
        data: { appRoleId },
      });
      migratedInvitations++;
    } else {
      console.log(
        `    ⚠️  No se encontró rol para "${invitation.rolTenant}" en ${appType}`
      );
      skippedInvitations++;
    }
  }

  console.log(`  ✅ Migradas: ${migratedInvitations}`);
  console.log(`  ⏭️  Omitidas: ${skippedInvitations}`);

  // 5. Resumen final
  console.log("\n" + "=".repeat(50));
  console.log("📊 RESUMEN DE LA MIGRACIÓN");
  console.log("=".repeat(50));
  console.log(`Tenants actualizados: ${tenantsToUpdate.length}`);
  console.log(`Accesos migrados: ${migratedAccesses}/${accessesToMigrate.length}`);
  console.log(
    `Invitaciones migradas: ${migratedInvitations}/${invitationsToMigrate.length}`
  );
  console.log("=".repeat(50));
  console.log("\n🎉 Migración completada!");
}

// ============================================
// FUNCIÓN PARA VERIFICAR ESTADO
// ============================================

async function verifyMigration() {
  console.log("\n🔍 Verificando estado de la migración...\n");

  // Verificar TenantUserAccess
  const accessesWithoutRole = await prisma.tenantUserAccess.count({
    where: { appRoleId: null },
  });

  const accessesWithRole = await prisma.tenantUserAccess.count({
    where: { appRoleId: { not: null } },
  });

  console.log("TenantUserAccess:");
  console.log(`  - Con appRoleId: ${accessesWithRole}`);
  console.log(`  - Sin appRoleId: ${accessesWithoutRole}`);

  // Verificar TenantInvitation
  const pendingInvitationsWithoutRole = await prisma.tenantInvitation.count({
    where: { appRoleId: null, status: "PENDING" },
  });

  const pendingInvitationsWithRole = await prisma.tenantInvitation.count({
    where: { appRoleId: { not: null }, status: "PENDING" },
  });

  console.log("\nTenantInvitation (pendientes):");
  console.log(`  - Con appRoleId: ${pendingInvitationsWithRole}`);
  console.log(`  - Sin appRoleId: ${pendingInvitationsWithoutRole}`);

  // Verificar Tenants
  const tenantsWithoutConfig = await prisma.tenant.count({
    where: { appTypeConfigId: null },
  });

  const tenantsWithConfig = await prisma.tenant.count({
    where: { appTypeConfigId: { not: null } },
  });

  console.log("\nTenants:");
  console.log(`  - Con appTypeConfigId: ${tenantsWithConfig}`);
  console.log(`  - Sin appTypeConfigId: ${tenantsWithoutConfig}`);
}

// ============================================
// EJECUTAR MIGRACIÓN
// ============================================

async function main() {
  const args = process.argv.slice(2);

  if (args.includes("--verify")) {
    await verifyMigration();
  } else {
    await migrateExistingData();
    await verifyMigration();
  }
}

main()
  .catch((e) => {
    console.error("❌ Error durante la migración:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
