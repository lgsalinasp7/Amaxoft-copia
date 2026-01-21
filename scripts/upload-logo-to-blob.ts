/**
 * Script para subir el logo de Amaxoft a Vercel Blob Storage
 *
 * Este script sube el logo SVG a Vercel Blob y retorna la URL pública
 * que se debe configurar en la variable de entorno EMAIL_LOGO_URL
 *
 * Uso:
 *   npx tsx scripts/upload-logo-to-blob.ts
 *
 * Requisitos:
 *   - Variable de entorno BLOB_READ_WRITE_TOKEN configurada
 *   - Archivo public/amasoftLogoRec.svg existente
 */

import { put } from "@vercel/blob";
import * as fs from "fs";
import * as path from "path";

async function uploadLogoToBlob() {
  console.log("🚀 Iniciando subida del logo a Vercel Blob Storage...\n");

  // Verificar que el token está configurado
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.error("❌ Error: BLOB_READ_WRITE_TOKEN no está configurado");
    console.log("\nPara configurarlo:");
    console.log("1. Ve a tu proyecto en Vercel Dashboard");
    console.log("2. Settings → Storage → Connect Store → Blob");
    console.log("3. Ejecuta: vercel env pull");
    process.exit(1);
  }

  // Leer el archivo del logo
  const logoPath = path.join(process.cwd(), "public", "amasoftLogoRec.svg");

  if (!fs.existsSync(logoPath)) {
    console.error(`❌ Error: No se encontró el archivo en ${logoPath}`);
    process.exit(1);
  }

  console.log(`📁 Leyendo archivo: ${logoPath}`);
  const logoContent = fs.readFileSync(logoPath);
  const logoSize = (logoContent.length / 1024).toFixed(2);
  console.log(`📊 Tamaño del archivo: ${logoSize} KB`);

  try {
    // Subir a Vercel Blob
    console.log("\n📤 Subiendo a Vercel Blob Storage...");

    const blob = await put("emails/logo/amasoftLogoRec.svg", logoContent, {
      access: "public",
      contentType: "image/svg+xml",
      addRandomSuffix: false, // Mantener nombre exacto para referencia fácil
    });

    console.log("\n✅ ¡Logo subido exitosamente!\n");
    console.log("═".repeat(60));
    console.log("📌 URL del logo:");
    console.log(`   ${blob.url}`);
    console.log("═".repeat(60));
    console.log("\n📋 Próximos pasos:");
    console.log("1. Copia la URL de arriba");
    console.log("2. Agrégala a tu archivo .env.local:");
    console.log(`   EMAIL_LOGO_URL=${blob.url}`);
    console.log("3. Configúrala también en Vercel Dashboard:");
    console.log("   Settings → Environment Variables → Add EMAIL_LOGO_URL");
    console.log("\n🎉 ¡Listo! Los correos ahora mostrarán el logo correctamente.");

    return blob.url;
  } catch (error) {
    console.error("\n❌ Error al subir el logo:", error);

    if (error instanceof Error) {
      if (error.message.includes("already exists")) {
        console.log("\n💡 El archivo ya existe en Vercel Blob.");
        console.log(
          "   Si deseas actualizarlo, primero debes eliminarlo desde el dashboard de Vercel."
        );
      }
    }

    process.exit(1);
  }
}

// Ejecutar el script
uploadLogoToBlob().catch(console.error);
