/**
 * Script para verificar las tablas en la BD del tenant
 */
const { PrismaClient } = require("@prisma/client");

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

    console.log("📋 Tenant:", tenant.slug);
    console.log("🔗 Conectando a la BD del tenant...\n");

    // Conectar a la BD del tenant
    const tenantPrisma = new PrismaClient({
      datasources: {
        db: { url: tenant.connectionUrl },
      },
    });

    // Listar tablas
    const tables = await tenantPrisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `;

    console.log("📊 Tablas en la BD del tenant:\n");
    tables.forEach((t, i) => {
      console.log(`  ${i + 1}. ${t.table_name}`);
    });

    // Verificar si existe la tabla Proyecto
    const hasProyecto = tables.some((t) => t.table_name === "Proyecto");
    console.log(`\n✅ Tabla Proyecto existe: ${hasProyecto ? "SÍ" : "NO"}`);

    // Contar proyectos
    if (hasProyecto) {
      const count = await tenantPrisma.$queryRaw`SELECT COUNT(*) as count FROM "Proyecto"`;
      console.log(`📁 Proyectos en la BD: ${count[0].count}`);
    }

    await tenantPrisma.$disconnect();
  } catch (error) {
    console.error("❌ Error:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
