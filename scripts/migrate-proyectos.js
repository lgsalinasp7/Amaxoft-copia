/**
 * Script para migrar las tablas de Proyecto al tenant
 */
const { PrismaClient } = require("@prisma/client");
const { execSync } = require("child_process");
const path = require("path");

async function main() {
  const prisma = new PrismaClient();

  try {
    // Obtener el tenant empresa-demo
    const tenant = await prisma.tenant.findFirst({
      where: { slug: "empresa-demo" },
      select: { connectionUrl: true, slug: true },
    });

    if (!tenant?.connectionUrl) {
      console.error("❌ Tenant no tiene URL de conexión");
      return;
    }

    console.log("📋 Tenant encontrado:", tenant.slug);
    console.log("🔗 Migrando tablas de Proyecto...\n");

    // Ejecutar db push con el tenant-schema
    const schemaPath = path.join(__dirname, "..", "prisma", "tenant-schema.prisma");

    execSync(`npx prisma db push --schema="${schemaPath}" --accept-data-loss`, {
      env: { ...process.env, TENANT_DATABASE_URL: tenant.connectionUrl },
      stdio: "inherit",
    });

    console.log("\n✅ Migración completada!");
    console.log(
      "Las tablas de Proyecto, Sprint, EquipoProyecto, etc. ahora existen en la BD del tenant."
    );
  } catch (error) {
    console.error("❌ Error:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
