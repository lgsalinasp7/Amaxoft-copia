// Script para listar tenants disponibles
const { PrismaClient } = require('@prisma/client');

async function main() {
  const prisma = new PrismaClient();
  
  try {
    const tenants = await prisma.tenant.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        connectionUrl: true,
      },
      take: 10,
    });
    
    console.log('\n=== TENANTS DISPONIBLES ===\n');
    
    if (tenants.length === 0) {
      console.log('No hay tenants configurados.');
    } else {
      tenants.forEach((t, i) => {
        const hasDb = t.connectionUrl ? '✅' : '❌';
        console.log(`${i + 1}. ${t.name}`);
        console.log(`   Slug: ${t.slug}`);
        console.log(`   Status: ${t.status}`);
        console.log(`   Base de datos: ${hasDb}`);
        console.log(`   URL: http://localhost:3000/tenant/${t.slug}/proyectos`);
        console.log('');
      });
    }
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
