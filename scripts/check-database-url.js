#!/usr/bin/env node

/**
 * Script para verificar y recomendar configuración de DATABASE_URL
 * Ejecutar con: node scripts/check-database-url.js
 */

const fs = require('fs');
const path = require('path');

// Colores para la consola
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(colors[color] + message + colors.reset);
}

function checkDatabaseUrl() {
  log('\n🔍 Verificando configuración de DATABASE_URL...\n', 'cyan');

  // Leer archivo .env.local
  const envPath = path.join(process.cwd(), '.env.local');
  
  if (!fs.existsSync(envPath)) {
    log('❌ Error: No se encontró el archivo .env.local', 'red');
    log('   Crea el archivo .env.local en la raíz del proyecto', 'yellow');
    return;
  }

  const envContent = fs.readFileSync(envPath, 'utf8');
  const lines = envContent.split('\n');
  
  // Buscar DATABASE_URL
  let databaseUrlLine = lines.find(line => line.trim().startsWith('DATABASE_URL='));
  
  if (!databaseUrlLine) {
    log('❌ Error: No se encontró DATABASE_URL en .env.local', 'red');
    return;
  }

  // Extraer la URL
  const databaseUrl = databaseUrlLine
    .replace('DATABASE_URL=', '')
    .replace(/['"]/g, '')
    .trim();

  if (!databaseUrl || databaseUrl.includes('username') || databaseUrl.includes('password')) {
    log('❌ Error: DATABASE_URL contiene valores de ejemplo', 'red');
    log('   Reemplaza con tu URL real de Neon o PostgreSQL', 'yellow');
    return;
  }

  log('✅ DATABASE_URL encontrado', 'green');
  
  // Analizar la URL
  try {
    const url = new URL(databaseUrl);
    
    log('\n📊 Información de conexión:', 'cyan');
    log(`   Host: ${url.hostname}`, 'blue');
    log(`   Puerto: ${url.port || '5432 (default)'}`, 'blue');
    log(`   Base de datos: ${url.pathname.replace('/', '')}`, 'blue');
    
    // Verificar parámetros recomendados
    const params = new URLSearchParams(url.search);
    
    log('\n🔧 Parámetros de conexión:', 'cyan');
    
    const recommendedParams = {
      sslmode: { expected: 'require', critical: true },
      connect_timeout: { expected: '60', critical: false },
      pool_timeout: { expected: '20', critical: false },
      connection_limit: { expected: '10', critical: false },
    };

    // Verificar si es Neon
    const isNeon = url.hostname.includes('neon.tech');
    if (isNeon) {
      recommendedParams.pgbouncer = { expected: 'true', critical: true };
    }

    let hasIssues = false;
    let missingParams = [];

    for (const [param, config] of Object.entries(recommendedParams)) {
      const value = params.get(param);
      
      if (!value) {
        const symbol = config.critical ? '❌' : '⚠️';
        const colorName = config.critical ? 'red' : 'yellow';
        log(`   ${symbol} ${param}: No configurado`, colorName);
        missingParams.push({ param, config });
        hasIssues = true;
      } else if (value !== config.expected) {
        log(`   ⚠️  ${param}: ${value} (recomendado: ${config.expected})`, 'yellow');
      } else {
        log(`   ✅ ${param}: ${value}`, 'green');
      }
    }

    // Verificar endpoint pooler para Neon
    if (isNeon && !url.hostname.includes('-pooler.')) {
      log('\n⚠️  Advertencia: No estás usando el endpoint pooler de Neon', 'yellow');
      log('   Recomendado: Cambia el host para incluir "-pooler"', 'yellow');
      log(`   Ejemplo: ${url.hostname.replace('.', '-pooler.')}`, 'blue');
      hasIssues = true;
    }

    // Generar URL corregida
    if (hasIssues && missingParams.length > 0) {
      log('\n🔧 URL corregida recomendada:', 'cyan');
      
      // Agregar parámetros faltantes
      missingParams.forEach(({ param, config }) => {
        params.set(param, config.expected);
      });

      const correctedUrl = `${url.protocol}//${url.username}:${url.password}@${url.hostname}${url.port ? ':' + url.port : ''}${url.pathname}?${params.toString()}`;
      
      log('\n' + correctedUrl, 'blue');
      
      log('\n📝 Pasos para corregir:', 'cyan');
      log('1. Copia la URL de arriba', 'yellow');
      log('2. Reemplaza el valor de DATABASE_URL en tu .env.local', 'yellow');
      log('3. Reinicia el servidor: npm run dev', 'yellow');
    } else if (!hasIssues) {
      log('\n✅ Tu configuración está correcta', 'green');
    }

    // Información adicional
    log('\n💡 Notas importantes:', 'cyan');
    log('   - Estos parámetros previenen errores de timeout', 'blue');
    log('   - Si tu contraseña tiene caracteres especiales (@, #, %), codifícalos', 'blue');
    log('   - Ejemplo: @ -> %40, # -> %23', 'blue');

  } catch (error) {
    log('❌ Error al analizar DATABASE_URL:', 'red');
    log(`   ${error.message}`, 'red');
  }

  log(''); // Línea en blanco al final
}

// Ejecutar verificación
checkDatabaseUrl();

