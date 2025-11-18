#!/usr/bin/env node

/**
 * Script para verificar la configuración de variables de entorno
 * Ejecutar: node scripts/check-env.js
 */

const fs = require("fs");
const path = require("path");

console.log("🔍 Verificando configuración de variables de entorno...\n");

// Verificar si existe .env.local
const envLocalPath = path.join(process.cwd(), ".env.local");
const envExamplePath = path.join(process.cwd(), "env.example");

if (!fs.existsSync(envLocalPath)) {
  console.error("❌ No se encontró el archivo .env.local");
  console.log("💡 Crea un archivo .env.local basado en env.example\n");
  process.exit(1);
}

// Leer .env.local
const envLocal = fs.readFileSync(envLocalPath, "utf-8");
const envExample = fs.existsSync(envExamplePath) ? fs.readFileSync(envExamplePath, "utf-8") : "";

// Variables requeridas
const requiredVars = [
  "DATABASE_URL",
  "JWT_SECRET",
  "NEXTAUTH_SECRET",
  "NEXTAUTH_URL",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "NEXT_PUBLIC_GOOGLE_CLIENT_ID",
];

console.log("📋 Variables requeridas:\n");

let allOk = true;

requiredVars.forEach((varName) => {
  // Buscar con diferentes formatos (con y sin comillas)
  const regex1 = new RegExp(`^${varName}=['"](.+)['"]$`, "m"); // Con comillas
  const regex2 = new RegExp(`^${varName}=(.+)$`, "m"); // Sin comillas
  const match1 = envLocal.match(regex1);
  const match2 = envLocal.match(regex2);
  const match = match1 || match2;

  if (match && match[1] && match[1].trim() !== "") {
    const value = match[1].trim();

    // Mostrar el valor real encontrado (ocultando información sensible)
    const displayValue =
      varName.includes("SECRET") || varName.includes("PASSWORD")
        ? `${value.substring(0, 10)}...${value.substring(value.length - 5)}`
        : value.length > 80
          ? `${value.substring(0, 80)}...`
          : value;

    console.log(`\n📌 ${varName}:`);
    console.log(`   Valor encontrado: ${displayValue}`);

    // Validaciones específicas
    if (varName === "DATABASE_URL") {
      // Verificar formato de PostgreSQL
      if (!value.startsWith("postgresql://")) {
        console.error(`   ❌ Debe comenzar con "postgresql://"`);
        allOk = false;
      } else {
        try {
          // Intentar parsear la URL
          const url = new URL(value.replace("postgresql://", "http://"));

          // Verificar que tenga puerto válido
          const portMatch = value.match(/@[^:]+:(\d+)/);
          if (!portMatch || isNaN(parseInt(portMatch[1]))) {
            console.error(`   ❌ Puerto inválido o faltante`);
            console.log(`   ⚠️  Problema detectado: Falta el puerto después del host`);
            console.log(
              `   📝 Formato esperado: postgresql://user:password@host:PUERTO/database?params`
            );
            console.log(`   💡 Ejemplo correcto: postgresql://user:pass@host:5432/db`);

            // Mostrar dónde debería ir el puerto
            const hostMatch = value.match(/@([^\/]+)/);
            if (hostMatch) {
              console.log(`   🔍 Tu host actual: ${hostMatch[1]}`);
              console.log(`   ✅ Debería ser: ${hostMatch[1]}:5432`);
            }

            allOk = false;
          } else {
            const port = parseInt(portMatch[1]);
            if (port < 1 || port > 65535) {
              console.error(`   ❌ Puerto fuera de rango válido (1-65535)`);
              console.log(`   Puerto encontrado: ${port}`);
              allOk = false;
            } else {
              console.log(`   ✅ Configurado correctamente (puerto: ${port})`);
            }
          }
        } catch (e) {
          console.error(`   ❌ Error al parsear URL`);
          console.log(`   Error: ${e.message}`);
          allOk = false;
        }
      }
    } else if (varName.includes("SECRET")) {
      // Verificar que el secret tenga suficiente longitud
      if (value.length < 32) {
        console.warn(`   ⚠️  Muy corto (recomendado: mínimo 32 caracteres)`);
      } else {
        console.log(`   ✅ Configurado`);
      }
    } else if (varName === "NEXTAUTH_URL") {
      // Verificar formato de URL
      try {
        new URL(value);
        console.log(`   ✅ ${value}`);
      } catch (e) {
        console.error(`   ❌ URL inválida`);
        console.log(`   💡 Debe ser: http://localhost:3000 (desarrollo)`);
        allOk = false;
      }
    } else {
      console.log(`   ✅ Configurado`);
    }
  } else {
    console.error(`❌ ${varName}: No configurado`);
    allOk = false;
  }
});

console.log("\n" + "=".repeat(50));

if (allOk) {
  console.log("\n✅ Todas las variables requeridas están configuradas");
  console.log("💡 Si aún tienes problemas, verifica:");
  console.log("   1. Que no haya espacios extra en los valores");
  console.log("   2. Que las contraseñas con caracteres especiales estén entre comillas");
  console.log("   3. Que reinicies el servidor después de cambios\n");
} else {
  console.log("\n❌ Hay problemas con la configuración");
  console.log("💡 Revisa los errores arriba y corrige tu archivo .env.local\n");
  process.exit(1);
}
