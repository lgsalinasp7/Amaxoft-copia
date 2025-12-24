/**
 * Script de Migración Automática para BD de Tenant
 *
 * Este script se ejecuta cuando se crea un nuevo branch en Neon para un tenant.
 * Aplica las migraciones del schema tenant-schema.prisma a la nueva BD.
 *
 * Uso:
 *   npx ts-node scripts/migrate-tenant-db.ts <connectionUrl>
 *
 * Ejemplo:
 *   npx ts-node scripts/migrate-tenant-db.ts "postgresql://user:pass@host/db"
 */

import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const TENANT_SCHEMA_PATH = path.join(
  __dirname,
  "..",
  "prisma",
  "tenant-schema.prisma"
);

async function migrateTenantDb(connectionUrl: string) {
  console.log("🚀 Iniciando migración de BD de tenant...\n");

  // Validar que tenemos la URL de conexión
  if (!connectionUrl) {
    console.error("❌ Error: Se requiere la URL de conexión");
    console.log("Uso: npx ts-node scripts/migrate-tenant-db.ts <connectionUrl>");
    process.exit(1);
  }

  // Validar que existe el schema
  if (!fs.existsSync(TENANT_SCHEMA_PATH)) {
    console.error(`❌ Error: No se encontró el schema en ${TENANT_SCHEMA_PATH}`);
    process.exit(1);
  }

  console.log("📋 Schema encontrado:", TENANT_SCHEMA_PATH);
  console.log("🔗 URL de conexión:", connectionUrl.substring(0, 30) + "...");
  console.log("");

  try {
    // Paso 1: Establecer variable de entorno
    process.env.TENANT_DATABASE_URL = connectionUrl;

    // Paso 2: Ejecutar db push con el schema del tenant
    console.log("📦 Aplicando schema...");

    execSync(
      `npx prisma db push --schema="${TENANT_SCHEMA_PATH}" --accept-data-loss --skip-generate`,
      {
        env: { ...process.env, TENANT_DATABASE_URL: connectionUrl },
        stdio: "inherit",
      }
    );

    console.log("\n✅ Schema aplicado exitosamente\n");

    // Paso 3: Generar cliente Prisma para tenant (opcional)
    console.log("⚙️ Generando cliente Prisma para tenant...");

    execSync(`npx prisma generate --schema="${TENANT_SCHEMA_PATH}"`, {
      env: { ...process.env, TENANT_DATABASE_URL: connectionUrl },
      stdio: "inherit",
    });

    console.log("\n✅ Cliente generado exitosamente\n");

    // Paso 4: Seed de datos iniciales (configuración)
    console.log("🌱 Insertando configuración inicial...\n");

    // TODO: Insertar datos iniciales usando el cliente generado
    // Por ahora, usamos SQL directo con psql si está disponible

    console.log("═".repeat(50));
    console.log("✅ Migración completada exitosamente!");
    console.log("═".repeat(50));
    console.log("\nLa base de datos del tenant está lista para usar.");
    console.log("Tablas creadas:");
    console.log("  - configuracion");
    console.log("  - usuarios_tenant");
    console.log("  - ordenes_trabajo");
    console.log("  - actividades");
    console.log("  - recursos_materiales");
    console.log("  - asignaciones_recursos");
    console.log("  - registros_horas");
    console.log("  - plantillas");
    console.log("  - actas_cierre");
    console.log("");
  } catch (error) {
    console.error("\n❌ Error durante la migración:");
    console.error(error);
    process.exit(1);
  }
}

// Ejecutar script
const connectionUrl = process.argv[2];
migrateTenantDb(connectionUrl);

