/**
 * Script de migración para copiar datos legacy de Products a los nuevos campos
 * 
 * Este script migra:
 * - price → basePrice
 * - images → imageThumbnail
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Iniciando migración de campos legacy de Products...\n');

  // Obtener todos los productos que tienen datos legacy
  const products = await prisma.product.findMany({
    where: {
      OR: [
        { price: { not: null } },
        { images: { not: null } }
      ]
    }
  });

  console.log(`📦 Encontrados ${products.length} productos con datos legacy\n`);

  let migratedCount = 0;

  for (const product of products) {
    const updates: any = {};
    
    // Migrar price → basePrice
    if (product.price && !product.basePrice) {
      updates.basePrice = product.price;
      console.log(`  ✅ ${product.name}: Copiando price (${product.price}) → basePrice`);
    }
    
    // Migrar images → imageThumbnail
    if (product.images && !product.imageThumbnail) {
      updates.imageThumbnail = product.images;
      console.log(`  ✅ ${product.name}: Copiando images → imageThumbnail`);
    }

    // Solo actualizar si hay cambios
    if (Object.keys(updates).length > 0) {
      await prisma.product.update({
        where: { id: product.id },
        data: updates
      });
      migratedCount++;
      console.log(`  💾 Producto "${product.name}" actualizado\n`);
    }
  }

  console.log(`\n✅ Migración completada: ${migratedCount} productos actualizados`);
  console.log('\n⚠️  NOTA: Los campos legacy (price, images) todavía existen para compatibilidad');
  console.log('   Se pueden eliminar en una migración futura cuando todos los sistemas usen los nuevos campos\n');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Error en la migración:', e);
    await prisma.$disconnect();
    process.exit(1);
  });

