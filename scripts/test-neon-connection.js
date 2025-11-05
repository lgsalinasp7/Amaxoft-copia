#!/usr/bin/env node

// Script para probar conexión con Neon Database
const { PrismaClient } = require('@prisma/client');

// Configurar variables de entorno para Neon
process.env.DATABASE_URL = "postgresql://neondb_owner:npg_5Duv4nORzILK@ep-shy-night-adsnwd3x-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require";

async function testNeonConnection() {
  console.log('🚀 PROBANDO CONEXIÓN CON NEON DATABASE');
  console.log('======================================');
  
  console.log('📊 Configuración Neon:');
  console.log(`   Host: ep-shy-night-adsnwd3x-pooler.c-2.us-east-1.aws.neon.tech`);
  console.log(`   Database: neondb`);
  console.log(`   User: neondb_owner`);
  console.log(`   SSL: require`);
  
  console.log('\n🗄️  Probando conexión a Neon PostgreSQL...');
  try {
    const prisma = new PrismaClient();
    await prisma.$connect();
    console.log('✅ Conexión a Neon exitosa!');
    
    // Probar consulta básica
    const testQuery = await prisma.$queryRaw`SELECT 1 as test, NOW() as current_time`;
    console.log('✅ Consulta de prueba:', testQuery);
    
    // Verificar versión de PostgreSQL
    const version = await prisma.$queryRaw`SELECT version()`;
    console.log('✅ Versión PostgreSQL:', version[0].version);
    
    // Listar todas las tablas
    console.log('\n📋 Listando tablas existentes...');
    const tables = await prisma.$queryRaw`
      SELECT 
        table_name,
        table_type
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `;
    
    if (tables.length > 0) {
      console.log('✅ Tablas encontradas:');
      tables.forEach(table => {
        console.log(`   📊 ${table.table_name} (${table.table_type})`);
      });
    } else {
      console.log('⚠️  No se encontraron tablas en el esquema público');
      console.log('   💡 Esto es normal para una base de datos nueva');
    }
    
    // Verificar extensiones disponibles
    console.log('\n🔧 Verificando extensiones disponibles...');
    const extensions = await prisma.$queryRaw`
      SELECT name, default_version, installed_version
      FROM pg_available_extensions 
      WHERE installed_version IS NOT NULL
      ORDER BY name
    `;
    
    if (extensions.length > 0) {
      console.log('✅ Extensiones instaladas:');
      extensions.forEach(ext => {
        console.log(`   🔌 ${ext.name} (v${ext.installed_version})`);
      });
    }
    
    // Verificar si hay migraciones
    console.log('\n📦 Verificando migraciones...');
    try {
      const migrations = await prisma.$queryRaw`
        SELECT version, name, created_at
        FROM supabase_migrations.schema_migrations
        ORDER BY created_at DESC
        LIMIT 10
      `;
      
      if (migrations.length > 0) {
        console.log('✅ Migraciones encontradas:');
        migrations.forEach(migration => {
          console.log(`   📝 ${migration.name} (${migration.version})`);
        });
      } else {
        console.log('⚠️  No se encontraron migraciones');
      }
    } catch (error) {
      console.log('ℹ️  Tabla de migraciones no encontrada (normal en BD nueva)');
    }
    
    // Verificar conexión pooling
    console.log('\n🔄 Probando conexión pooling...');
    const poolTest = await prisma.$queryRaw`SELECT pg_backend_pid() as connection_id`;
    console.log('✅ ID de conexión:', poolTest[0].connection_id);
    
    await prisma.$disconnect();
    
    console.log('\n📋 RESUMEN FINAL:');
    console.log('==================');
    console.log('✅ Conexión Neon: Exitosa');
    console.log('✅ PostgreSQL: Funcionando');
    console.log('✅ SSL: Configurado');
    console.log('✅ Pooling: Activo');
    console.log('');
    console.log('🎯 PRÓXIMOS PASOS:');
    console.log('1. Aplicar migraciones de Prisma');
    console.log('2. Ejecutar seed de datos iniciales');
    console.log('3. Configurar autenticación');
    console.log('4. Probar endpoints de la API');
    
  } catch (error) {
    console.log(`❌ Error de conexión Neon: ${error.message}`);
    
    if (error.message.includes('Can\'t reach database server')) {
      console.log('\n🔧 DIAGNÓSTICO:');
      console.log('   - Verificar que Neon esté activo');
      console.log('   - Revisar configuración de red');
      console.log('   - Verificar credenciales');
    } else if (error.message.includes('authentication failed')) {
      console.log('\n🔧 DIAGNÓSTICO:');
      console.log('   - Verificar usuario y contraseña');
      console.log('   - Revisar permisos de acceso');
    }
  }
}

testNeonConnection().catch(console.error);
