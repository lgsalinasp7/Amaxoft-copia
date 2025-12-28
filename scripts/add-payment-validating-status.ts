/**
 * Script para agregar el valor PAYMENT_VALIDATING al enum QuotationStatus
 *
 * Este script es seguro porque:
 * - Solo AGREGA un nuevo valor al enum existente
 * - NO modifica valores existentes
 * - NO requiere actualizar datos existentes
 *
 * Ejecutar con: npx tsx scripts/add-payment-validating-status.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("=== Agregando PAYMENT_VALIDATING al enum QuotationStatus ===\n");

  try {
    // Verificar si el valor ya existe
    const checkResult = await prisma.$queryRaw<{ exists: boolean }[]>`
      SELECT EXISTS (
        SELECT 1 FROM pg_enum 
        WHERE enumlabel = 'PAYMENT_VALIDATING' 
        AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'QuotationStatus')
      ) as exists
    `;

    if (checkResult[0]?.exists) {
      console.log("El valor PAYMENT_VALIDATING ya existe en el enum. No se requieren cambios.\n");
      return;
    }

    // Agregar el nuevo valor al enum
    console.log("Agregando valor PAYMENT_VALIDATING al enum QuotationStatus...");

    await prisma.$executeRawUnsafe(`
      ALTER TYPE "QuotationStatus" ADD VALUE IF NOT EXISTS 'PAYMENT_VALIDATING'
    `);

    console.log("Valor agregado exitosamente.\n");

    // Verificar que se agrego correctamente
    const verifyResult = await prisma.$queryRaw<{ enumlabel: string }[]>`
      SELECT enumlabel FROM pg_enum 
      WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'QuotationStatus')
      ORDER BY enumsortorder
    `;

    console.log("Valores actuales del enum QuotationStatus:");
    verifyResult.forEach((row, index) => {
      console.log(`  ${index + 1}. ${row.enumlabel}`);
    });

    console.log("\n=== Migracion completada exitosamente ===");
  } catch (error) {
    console.error("Error durante la migracion:", error);
    throw error;
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

