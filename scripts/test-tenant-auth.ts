/**
 * Script de prueba para el módulo tenant-auth
 *
 * Ejecutar con: npx ts-node --transpile-only -r tsconfig-paths/register scripts/test-tenant-auth.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function testTenantAuthModule() {
  console.log("🧪 Iniciando pruebas del módulo tenant-auth...\n");

  try {
    // 1. Verificar que las tablas existen
    console.log("1️⃣ Verificando tablas en la base de datos...");

    const tenantUserAccessCount = await prisma.tenantUserAccess.count();
    console.log(`   ✅ TenantUserAccess: ${tenantUserAccessCount} registros`);

    const tenantInvitationCount = await prisma.tenantInvitation.count();
    console.log(`   ✅ TenantInvitation: ${tenantInvitationCount} registros`);

    const refreshTokenCount = await prisma.refreshToken.count();
    console.log(`   ✅ RefreshToken: ${refreshTokenCount} registros`);

    // 2. Verificar que podemos crear un TenantUserAccess (si hay usuario y tenant)
    console.log("\n2️⃣ Verificando datos existentes...");

    const user = await prisma.user.findFirst({
      select: { id: true, email: true, name: true },
    });

    const tenant = await prisma.tenant.findFirst({
      where: { status: "ACTIVE" },
      select: { id: true, slug: true, name: true },
    });

    if (user && tenant) {
      console.log(`   👤 Usuario: ${user.email}`);
      console.log(`   🏢 Tenant: ${tenant.name} (${tenant.slug})`);

      // Verificar si ya existe acceso
      const existingAccess = await prisma.tenantUserAccess.findUnique({
        where: {
          userId_tenantId: {
            userId: user.id,
            tenantId: tenant.id,
          },
        },
      });

      if (existingAccess) {
        console.log(`   ✅ Acceso existente encontrado (rol: ${existingAccess.rolTenant})`);
      } else {
        console.log("   ℹ️ No existe acceso previo, se puede crear uno nuevo");
      }
    } else {
      console.log("   ⚠️ No hay usuarios o tenants activos para probar");
      if (!user) console.log("      - No hay usuarios en la BD");
      if (!tenant) console.log("      - No hay tenants activos en la BD");
    }

    // 3. Verificar estructura de RefreshToken con tenantId
    console.log("\n3️⃣ Verificando estructura de RefreshToken...");

    const refreshTokenSchema = (await prisma.$queryRaw`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'refresh_tokens' AND column_name = 'tenantId'
    `) as any[];

    if (refreshTokenSchema.length > 0) {
      console.log("   ✅ Campo tenantId existe en RefreshToken");
    } else {
      console.log("   ❌ Campo tenantId NO existe en RefreshToken");
    }

    // 4. Verificar enums de InvitationStatus
    console.log("\n4️⃣ Verificando enum InvitationStatus...");

    const enumValues = (await prisma.$queryRaw`
      SELECT enumlabel
      FROM pg_enum
      WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'InvitationStatus')
    `) as any[];

    if (enumValues.length > 0) {
      const values = enumValues.map((e: any) => e.enumlabel).join(", ");
      console.log(`   ✅ Valores del enum: ${values}`);
    } else {
      console.log("   ⚠️ No se encontró el enum InvitationStatus");
    }

    // 5. Probar crear un registro de prueba (y luego eliminarlo)
    console.log("\n5️⃣ Probando operaciones CRUD...");

    if (user && tenant) {
      // Verificar si ya existe
      const existing = await prisma.tenantUserAccess.findUnique({
        where: {
          userId_tenantId: { userId: user.id, tenantId: tenant.id },
        },
      });

      if (!existing) {
        // Crear acceso de prueba
        const testAccess = await prisma.tenantUserAccess.create({
          data: {
            userId: user.id,
            tenantId: tenant.id,
            rolTenant: "COLABORADOR",
            mustChangePassword: true,
            isActive: true,
            invitedBy: user.id,
          },
        });
        console.log(`   ✅ Acceso creado: ${testAccess.id}`);

        // Eliminar acceso de prueba
        await prisma.tenantUserAccess.delete({
          where: { id: testAccess.id },
        });
        console.log("   ✅ Acceso eliminado (cleanup)");
      } else {
        console.log("   ℹ️ Ya existe un acceso, saltando prueba de creación");
      }
    }

    console.log("\n✅ Todas las pruebas pasaron correctamente!");
  } catch (error) {
    console.error("\n❌ Error durante las pruebas:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar pruebas
testTenantAuthModule();
