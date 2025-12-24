/**
 * Script para verificar la configuración del sistema multi-tenant
 * Ejecutar con: npx ts-node scripts/verify-multi-tenant-setup.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Verificando configuración Multi-Tenant...\n");

  // 1. Verificar variables de entorno
  console.log("1️⃣ Variables de Entorno:\n");

  const envVars = [
    { name: "DATABASE_URL", required: true },
    { name: "NEON_API_KEY", required: true },
    { name: "NEON_PROJECT_ID", required: true },
    { name: "NEON_MAIN_BRANCH_ID", required: false },
    { name: "IMPERSONATION_SECRET", required: true },
    { name: "JWT_SECRET", required: true },
    { name: "NEXT_PUBLIC_APP_URL", required: true },
  ];

  let allEnvOk = true;
  for (const { name, required } of envVars) {
    const value = process.env[name];
    const status = value ? "✅" : required ? "❌" : "⚠️";
    const message = value
      ? `${name.substring(0, 20)}...`
      : required
        ? "NO CONFIGURADA"
        : "Opcional - no configurada";

    console.log(`   ${status} ${name}: ${message}`);

    if (required && !value) {
      allEnvOk = false;
    }
  }

  console.log("");

  // 2. Verificar conexión a base de datos
  console.log("2️⃣ Conexión a Base de Datos:\n");

  try {
    await prisma.$connect();
    console.log("   ✅ Conexión exitosa a PostgreSQL");

    // Verificar que existe la tabla tenants
    const tenantCount = await prisma.tenant.count();
    console.log(`   ✅ Tabla 'tenants' existe (${tenantCount} registros)`);
  } catch (error) {
    console.log(`   ❌ Error de conexión: ${error}`);
    allEnvOk = false;
  }

  console.log("");

  // 3. Verificar producto ADM
  console.log("3️⃣ Producto ADM:\n");

  try {
    const admProduct = await prisma.product.findFirst({
      where: { sku: "ADM-001" },
    });

    if (admProduct) {
      console.log(`   ✅ Producto ADM encontrado: "${admProduct.name}"`);
      console.log(`   📋 SKU: ${admProduct.sku}`);
      console.log(`   💰 Precio: $${admProduct.price}`);
    } else {
      console.log("   ⚠️ Producto ADM (SKU: ADM-001) no encontrado");
      console.log("   💡 Ejecuta el seed para crear el producto");
    }
  } catch (error) {
    console.log(`   ❌ Error consultando producto: ${error}`);
  }

  console.log("");

  // 4. Verificar Neon API
  console.log("4️⃣ Neon API:\n");

  if (process.env.NEON_API_KEY && process.env.NEON_PROJECT_ID) {
    try {
      const response = await fetch(
        `https://console.neon.tech/api/v2/projects/${process.env.NEON_PROJECT_ID}`,
        {
          headers: {
            Authorization: `Bearer ${process.env.NEON_API_KEY}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        const data = (await response.json()) as { project?: { name?: string; region_id?: string } };
        console.log(`   ✅ Conexión a Neon API exitosa`);
        console.log(`   📋 Proyecto: ${data.project?.name || "N/A"}`);
        console.log(`   🌍 Región: ${data.project?.region_id || "N/A"}`);
      } else {
        console.log(`   ❌ Error de Neon API: ${response.status} ${response.statusText}`);
        allEnvOk = false;
      }
    } catch (error) {
      console.log(`   ❌ Error conectando a Neon: ${error}`);
      allEnvOk = false;
    }
  } else {
    console.log("   ⚠️ NEON_API_KEY o NEON_PROJECT_ID no configurados");
    console.log("   💡 Configura estas variables para habilitar multi-tenant");
  }

  console.log("");

  // 5. Verificar tenants existentes
  console.log("5️⃣ Tenants Existentes:\n");

  try {
    const tenants = await prisma.tenant.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
      },
    });

    if (tenants.length > 0) {
      console.log(`   📊 Total: ${await prisma.tenant.count()} tenants\n`);

      for (const tenant of tenants) {
        const statusIcon: Record<string, string> = {
          ACTIVE: "🟢",
          PENDING: "🟡",
          SUSPENDED: "🔴",
          DELETED: "⚫",
        };
        const icon = statusIcon[tenant.status] || "⚪";

        console.log(`   ${icon} ${tenant.name} (${tenant.slug})`);
        console.log(`      Estado: ${tenant.status}`);
        console.log(`      Propietario: ${tenant.user.name} (${tenant.user.email})`);
        console.log(`      BD: ${tenant.connectionUrl ? "✅ Configurada" : "⏳ Pendiente"}`);
        console.log("");
      }
    } else {
      console.log("   📭 No hay tenants registrados aún");
    }
  } catch (error) {
    console.log(`   ❌ Error consultando tenants: ${error}`);
  }

  // Resumen
  console.log("═".repeat(50));
  console.log("");

  if (allEnvOk) {
    console.log("✅ Sistema Multi-Tenant configurado correctamente!\n");
    console.log("Próximos pasos:");
    console.log("1. Crea un tenant desde Dashboard → Empresas");
    console.log("2. Aprovisiona la base de datos del tenant");
    console.log("3. Accede al tenant mediante su subdomain\n");
  } else {
    console.log("⚠️ Hay problemas en la configuración\n");
    console.log("Revisa:");
    console.log("1. Las variables de entorno marcadas con ❌");
    console.log("2. La conexión a la base de datos");
    console.log("3. Las credenciales de Neon API\n");
    console.log("Consulta: docs/MULTI_TENANT_SETUP.md\n");
  }

  await prisma.$disconnect();
}

main().catch(console.error);
