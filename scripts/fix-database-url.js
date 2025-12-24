#!/usr/bin/env node

/**
 * Script automático para corregir DATABASE_URL con parámetros de timeout
 * Ejecutar con: node scripts/fix-database-url.js
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

// Colores para la consola
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
};

function log(message, color = 'reset') {
  console.log(colors[color] + message + colors.reset);
}

function askQuestion(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(colors.cyan + question + colors.reset, (answer) => {
      rl.close();
      resolve(answer.trim().toLowerCase());
    });
  });
}

async function fixDatabaseUrl() {
  log('\n🔧 Corrector automático de DATABASE_URL\n', 'cyan');

  const envPath = path.join(process.cwd(), '.env.local');

  if (!fs.existsSync(envPath)) {
    log('❌ Error: No se encontró el archivo .env.local', 'red');
    log('   Crea el archivo .env.local primero con tu DATABASE_URL', 'yellow');
    return;
  }

  const envContent = fs.readFileSync(envPath, 'utf8');
  const lines = envContent.split('\n');

  // Buscar DATABASE_URL
  const databaseUrlLineIndex = lines.findIndex(line => 
    line.trim().startsWith('DATABASE_URL=')
  );

  if (databaseUrlLineIndex === -1) {
    log('❌ Error: No se encontró DATABASE_URL en .env.local', 'red');
    return;
  }

  const databaseUrlLine = lines[databaseUrlLineIndex];
  const databaseUrl = databaseUrlLine
    .replace('DATABASE_URL=', '')
    .replace(/['"]/g, '')
    .trim();

  if (!databaseUrl || databaseUrl.includes('username') || databaseUrl.includes('password')) {
    log('❌ Error: DATABASE_URL contiene valores de ejemplo', 'red');
    log('   Reemplaza primero con tu URL real de Neon', 'yellow');
    return;
  }

  log('📊 URL actual encontrado:', 'blue');
  log(`   ${databaseUrl.substring(0, 60)}...`, 'yellow');

  try {
    const url = new URL(databaseUrl);
    const params = new URLSearchParams(url.search);

    // Verificar si es Neon
    const isNeon = url.hostname.includes('neon.tech');
    const usePooler = isNeon && !url.hostname.includes('-pooler.');

    log('\n🔍 Análisis:', 'cyan');
    log(`   Proveedor: ${isNeon ? 'Neon' : 'PostgreSQL estándar'}`, 'blue');
    
    if (usePooler) {
      log('   ⚠️  No estás usando el endpoint pooler de Neon', 'yellow');
    }

    // Parámetros recomendados
    const recommendedParams = {
      connect_timeout: '60',
      pool_timeout: '20',
      connection_limit: '10',
      statement_cache_size: '0', // CRÍTICO: Desactiva prepared statements para PgBouncer
    };

    if (isNeon) {
      recommendedParams.pgbouncer = 'true';
      if (!params.get('sslmode')) {
        recommendedParams.sslmode = 'require';
      }
    }

    // Verificar qué parámetros faltan
    const missingParams = [];
    for (const [param, value] of Object.entries(recommendedParams)) {
      if (!params.get(param)) {
        missingParams.push({ param, value });
      }
    }

    if (missingParams.length === 0 && !usePooler) {
      log('\n✅ Tu DATABASE_URL ya tiene todos los parámetros recomendados', 'green');
      return;
    }

    // Mostrar parámetros que se agregarán
    log('\n📝 Parámetros que se agregarán:', 'cyan');
    missingParams.forEach(({ param, value }) => {
      log(`   + ${param}=${value}`, 'green');
    });

    if (usePooler) {
      log(`   + Cambiar host a: ${url.hostname.replace(/\./, '-pooler.')}`, 'green');
    }

    // Pedir confirmación
    const answer = await askQuestion('\n¿Deseas aplicar estos cambios? (s/n): ');

    if (answer !== 's' && answer !== 'si' && answer !== 'y' && answer !== 'yes') {
      log('\n❌ Operación cancelada', 'yellow');
      return;
    }

    // Aplicar cambios
    missingParams.forEach(({ param, value }) => {
      params.set(param, value);
    });

    // Cambiar a pooler si es necesario
    let newHostname = url.hostname;
    if (usePooler) {
      newHostname = url.hostname.replace(/\./, '-pooler.');
    }

    // Construir nueva URL
    const newUrl = `${url.protocol}//${url.username}:${url.password}@${newHostname}${url.port ? ':' + url.port : ''}${url.pathname}?${params.toString()}`;

    // Crear backup
    const backupPath = envPath + '.backup';
    fs.writeFileSync(backupPath, envContent);
    log('\n✅ Backup creado: .env.local.backup', 'green');

    // Actualizar línea
    lines[databaseUrlLineIndex] = `DATABASE_URL="${newUrl}"`;

    // Guardar archivo
    fs.writeFileSync(envPath, lines.join('\n'));

    log('\n✅ DATABASE_URL actualizado correctamente', 'green');
    log('\n📊 Nueva URL:', 'cyan');
    log(`   ${newUrl.substring(0, 80)}...`, 'blue');

    log('\n📝 Próximos pasos:', 'cyan');
    log('   1. Reinicia el servidor: npm run dev', 'yellow');
    log('   2. Prueba la aplicación después de varios minutos de inactividad', 'yellow');
    log('   3. Verifica que el error ya no aparezca', 'yellow');

    log('\n💡 Nota: Si algo sale mal, restaura desde: .env.local.backup', 'blue');

  } catch (error) {
    log('\n❌ Error al procesar DATABASE_URL:', 'red');
    log(`   ${error.message}`, 'red');
  }

  log(''); // Línea en blanco
}

// Ejecutar
fixDatabaseUrl().catch(console.error);

