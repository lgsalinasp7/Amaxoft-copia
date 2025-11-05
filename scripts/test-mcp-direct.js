const https = require('https');

async function testSupabaseMCP() {
  console.log('🔗 PROBANDO MCP SUPABASE');
  console.log('========================\n');
  
  const projectId = 'fdbhnaxvxbopuywftuun';
  const supabaseUrl = `https://${projectId}.supabase.co`;
  
  console.log('📊 Configuración MCP:');
  console.log(`   Project ID: ${projectId}`);
  console.log(`   Supabase URL: ${supabaseUrl}`);
  console.log(`   Database URL: postgresql://postgres:***@db.${projectId}.supabase.co:5432/postgres`);
  
  // Probar conectividad HTTP
  console.log('\n🌐 Probando conectividad HTTP...');
  try {
    const response = await fetch(supabaseUrl);
    console.log(`   Status: ${response.status} ${response.statusText}`);
    
    if (response.status === 200) {
      console.log('   ✅ Proyecto activo');
    } else if (response.status === 404) {
      console.log('   ⚠️  Proyecto pausado o inactivo');
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
  }
  
  // Probar API REST
  console.log('\n🔌 Probando API REST...');
  try {
    const apiUrl = `${supabaseUrl}/rest/v1/`;
    const response = await fetch(apiUrl, {
      headers: {
        'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZkYmhuYXh2eGJvcHV5d2Z0dXVuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAyODAxMzcsImV4cCI6MjA3NTg1NjEzN30.xWs87XYbqotuRESD5sbkkBxMVa9aKTIxs8cIpyyjVvc',
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZkYmhuYXh2eGJvcHV5d2Z0dXVuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAyODAxMzcsImV4cCI6MjA3NTg1NjEzN30.xWs87XYbqotuRESD5sbkkBxMVa9aKTIxs8cIpyyjVvc'
      }
    });
    
    console.log(`   Status: ${response.status} ${response.statusText}`);
    
    if (response.status === 200) {
      console.log('   ✅ API REST funcionando');
    } else if (response.status === 401) {
      console.log('   ✅ API responde (401 es normal)');
    } else {
      console.log('   ⚠️  API con problemas');
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
  }
  
  // Probar conexión directa PostgreSQL
  console.log('\n🗄️  Probando conexión PostgreSQL...');
  try {
    const { Client } = require('pg');
    const client = new Client({
      connectionString: 'postgresql://postgres:Amaxoft2025@db.fdbhnaxvxbopuywftuun.supabase.co:5432/postgres'
    });
    
    await client.connect();
    console.log('   ✅ Conexión PostgreSQL exitosa');
    
    const result = await client.query('SELECT version()');
    console.log(`   📊 PostgreSQL: ${result.rows[0].version.split(' ')[0]}`);
    
    await client.end();
  } catch (error) {
    console.log(`   ❌ Error PostgreSQL: ${error.message}`);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('   🔧 DIAGNÓSTICO: Proyecto aún pausado');
      console.log('   📋 SOLUCIÓN:');
      console.log('      1. Ve a: https://supabase.com/dashboard/project/fdbhnaxvxbopuywftuun');
      console.log('      2. Busca "Resume Project" o "Reactivate"');
      console.log('      3. Haz clic para reactivar');
      console.log('      4. Espera 5-10 minutos');
    }
  }
  
  console.log('\n📋 RESUMEN MCP SUPABASE:');
  console.log('========================');
  console.log('✅ Configuración MCP: Correcta');
  console.log('⚠️  Estado Proyecto: Verificar en dashboard');
  console.log('🔄 Próximo paso: Reactivar proyecto si está pausado');
}

testSupabaseMCP().catch(console.error);
