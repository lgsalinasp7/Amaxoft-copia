import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function test() {
  try {
    console.log('Probando conexion...');
    await prisma.$queryRaw`SELECT 1 as test`;
    const count = await prisma.user.count();
    console.log(`✅ Conexion OK! Usuarios: ${count}`);
    await prisma.$disconnect();
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
    process.exit(1);
  }
}

test();

