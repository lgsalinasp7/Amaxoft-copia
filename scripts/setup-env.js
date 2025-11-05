#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔧 Configurando variables de entorno para Amaxoft...\n');

// Verificar si .env.local existe
const envLocalPath = path.join(process.cwd(), '.env.local');
const envExamplePath = path.join(process.cwd(), 'env.example');

if (fs.existsSync(envLocalPath)) {
  console.log('✅ .env.local ya existe');
  console.log('📝 Verificando configuración...\n');
  
  // Leer archivo existente
  const envContent = fs.readFileSync(envLocalPath, 'utf8');
  
  // Verificar variables críticas
  const requiredVars = [
    'DATABASE_URL',
    'NEXTAUTH_SECRET',
    'JWT_SECRET',
    'NEXTAUTH_URL',
    'RESEND_API_KEY',
    'RESEND_FROM_EMAIL',
    'RESEND_FROM_NAME'
  ];
  
  const missingVars = requiredVars.filter(varName => !envContent.includes(varName));
  
  if (missingVars.length > 0) {
    console.log('⚠️ Variables faltantes:', missingVars.join(', '));
    console.log('📝 Agregando variables faltantes...\n');
    
    // Leer ejemplo
    const exampleContent = fs.readFileSync(envExamplePath, 'utf8');
    const exampleLines = exampleContent.split('\n');
    
    // Agregar variables faltantes
    let updatedContent = envContent;
    missingVars.forEach(varName => {
      const exampleLine = exampleLines.find(line => line.startsWith(varName));
      if (exampleLine) {
        updatedContent += '\n' + exampleLine;
        console.log(`✅ Agregado: ${varName}`);
      }
    });
    
    fs.writeFileSync(envLocalPath, updatedContent);
    console.log('\n✅ Variables actualizadas en .env.local');
  } else {
    console.log('✅ Todas las variables requeridas están configuradas');
  }
  
} else {
  console.log('📝 Creando .env.local desde env.example...\n');
  
  if (fs.existsSync(envExamplePath)) {
    // Copiar desde ejemplo
    const exampleContent = fs.readFileSync(envExamplePath, 'utf8');
    fs.writeFileSync(envLocalPath, exampleContent);
    console.log('✅ .env.local creado exitosamente');
  } else {
    console.log('❌ env.example no encontrado');
    process.exit(1);
  }
}

console.log('\n🎯 Configuración completada!');
console.log('\n📋 Variables configuradas:');
console.log('   ✅ DATABASE_URL - Base de datos PostgreSQL');
console.log('   ✅ NEXTAUTH_SECRET - Secreto para NextAuth');
console.log('   ✅ JWT_SECRET - Secreto para JWT');
console.log('   ✅ NEXTAUTH_URL - URL de la aplicación');
console.log('   ✅ RESEND_API_KEY - API Key de Resend');
console.log('   ✅ RESEND_FROM_EMAIL - Email de envío');
console.log('   ✅ RESEND_FROM_NAME - Nombre del remitente');

console.log('\n🚀 Para continuar:');
console.log('   1. npm run dev');
console.log('   2. Visita http://localhost:3000/api-docs/email-test');
console.log('   3. Prueba el sistema de emails');

console.log('\n⚠️ IMPORTANTE:');
console.log('   - Nunca commitees .env.local al repositorio');
console.log('   - Configura las mismas variables en Vercel para producción');
console.log('   - Obtén tu RESEND_API_KEY desde: https://resend.com/api-keys');
console.log('   - Obtén tu DATABASE_URL desde: https://console.neon.tech');
