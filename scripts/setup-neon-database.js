#!/usr/bin/env node

// Script para configurar Neon y aplicar migraciones
const { execSync } = require('child_process');

// Configurar variables de entorno para Neon
// IMPORTANTE: Usa variables de entorno en lugar de hardcodear credenciales
// El script debe leer DATABASE_URL desde process.env o .env.local
if (!process.env.DATABASE_URL) {
  console.error('❌ Error: DATABASE_URL no está configurada');
  console.error('   Configura DATABASE_URL en tu archivo .env.local');
  console.error('   O ejecuta: export DATABASE_URL="postgresql://..."');
  process.exit(1);
}

async function setupNeonDatabase() {
  console.log('🚀 CONFIGURANDO NEON DATABASE');
  console.log('==============================');
  
  console.log('📊 Configuración Neon:');
  console.log(`   Host: ep-shy-night-adsnwd3x-pooler.c-2.us-east-1.aws.neon.tech`);
  console.log(`   Database: neondb`);
  console.log(`   User: neondb_owner`);
  
  try {
    console.log('\n🔧 PASO 1: Generando cliente Prisma...');
    execSync('npx prisma generate', { stdio: 'inherit', env: process.env });
    console.log('✅ Cliente Prisma generado');
    
    console.log('\n📦 PASO 2: Aplicando migraciones...');
    execSync('npx prisma migrate dev --name init-neon', { stdio: 'inherit', env: process.env });
    console.log('✅ Migraciones aplicadas');
    
    console.log('\n🌱 PASO 3: Ejecutando seed de datos...');
    try {
      execSync('npx prisma db seed', { stdio: 'inherit', env: process.env });
      console.log('✅ Seed ejecutado');
    } catch (error) {
      console.log('⚠️  Seed no configurado o falló (normal)');
    }
    
    console.log('\n🔍 PASO 4: Verificando estado de la base de datos...');
    execSync('npx prisma db pull', { stdio: 'inherit', env: process.env });
    console.log('✅ Estado verificado');
    
    console.log('\n📋 RESUMEN FINAL:');
    console.log('==================');
    console.log('✅ Neon Database: Configurado');
    console.log('✅ Migraciones: Aplicadas');
    console.log('✅ Cliente Prisma: Generado');
    console.log('✅ Base de datos: Lista para usar');
    console.log('');
    console.log('🎯 PRÓXIMOS PASOS:');
    console.log('1. Probar endpoints de la API');
    console.log('2. Configurar autenticación');
    console.log('3. Ejecutar aplicación');
    
  } catch (error) {
    console.log(`❌ Error en configuración: ${error.message}`);
    
    if (error.message.includes('Environment variable not found')) {
      console.log('\n🔧 SOLUCIÓN:');
      console.log('   - Crear archivo .env.local con DATABASE_URL');
      console.log('   - O ejecutar: export DATABASE_URL="..."');
    }
  }
}

setupNeonDatabase().catch(console.error);
