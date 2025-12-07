/**
 * Script de optimización de imágenes para Amaxoft Admin
 * Convierte imágenes JPG/PNG a WebP y genera múltiples tamaños
 *
 * Uso: node scripts/optimize-images.js
 */

const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

// Configuración
const config = {
  inputDir: path.join(__dirname, "..", "public", "images"),
  outputDir: path.join(__dirname, "..", "public", "optimized"),
  sizes: [
    { width: 384, suffix: "_sm" }, // Small
    { width: 768, suffix: "_md" }, // Medium
    { width: 1200, suffix: "_lg" }, // Large
  ],
  quality: 85,
  formats: ["webp", "jpg"], // Generar WebP + JPG fallback
};

// Colores para console
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  red: "\x1b[31m",
};

function log(message, color = "reset") {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// Crear directorio de salida si no existe
function ensureOutputDir() {
  if (!fs.existsSync(config.outputDir)) {
    fs.mkdirSync(config.outputDir, { recursive: true });
    log(`✓ Directorio creado: ${config.outputDir}`, "green");
  }
}

// Verificar si el archivo es una imagen válida
function isValidImage(filename) {
  const validExtensions = [".jpg", ".jpeg", ".png", ".webp"];
  const ext = path.extname(filename).toLowerCase();
  return validExtensions.includes(ext);
}

// Optimizar una imagen individual
async function optimizeImage(inputPath, filename) {
  const baseName = path.parse(filename).name;
  const stats = {
    original: 0,
    optimized: 0,
    filesCreated: [],
  };

  try {
    // Obtener tamaño original
    const originalStats = fs.statSync(inputPath);
    stats.original = originalStats.size;

    // Obtener metadata de la imagen
    const metadata = await sharp(inputPath).metadata();
    log(`  📐 Dimensiones originales: ${metadata.width}x${metadata.height}`, "blue");

    // Generar versiones optimizadas
    for (const size of config.sizes) {
      // Solo redimensionar si la imagen original es más grande
      const shouldResize = metadata.width > size.width;

      for (const format of config.formats) {
        const outputFilename = `${baseName}${size.suffix}.${format}`;
        const outputPath = path.join(config.outputDir, outputFilename);

        const processor = sharp(inputPath);

        // Redimensionar si es necesario
        if (shouldResize) {
          processor.resize(size.width, null, {
            fit: "inside",
            withoutEnlargement: true,
          });
        }

        // Aplicar formato
        if (format === "webp") {
          await processor.webp({ quality: config.quality }).toFile(outputPath);
        } else if (format === "jpg" || format === "jpeg") {
          await processor.jpeg({ quality: config.quality }).toFile(outputPath);
        }

        const outputStats = fs.statSync(outputPath);
        stats.optimized += outputStats.size;
        stats.filesCreated.push({
          name: outputFilename,
          size: outputStats.size,
        });
      }
    }

    // Calcular ahorro
    const saved = stats.original - stats.optimized;
    const savedPercent = ((saved / stats.original) * 100).toFixed(1);

    log(`  ✓ Optimizado: ${filename}`, "green");
    log(`    Original: ${formatBytes(stats.original)}`, "yellow");
    log(
      `    Optimizado: ${formatBytes(stats.optimized)} (${stats.filesCreated.length} archivos)`,
      "yellow"
    );
    log(
      `    Ahorro: ${formatBytes(saved)} (${savedPercent}%)`,
      savedPercent > 0 ? "green" : "yellow"
    );

    return stats;
  } catch (error) {
    log(`  ✗ Error procesando ${filename}: ${error.message}`, "red");
    return null;
  }
}

// Formatear bytes a formato legible
function formatBytes(bytes) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}

// Función principal
async function main() {
  log("\n🖼️  Optimizador de Imágenes - Amaxoft Admin\n", "blue");

  // Verificar que existe sharp
  try {
    require("sharp");
  } catch (error) {
    log("✗ Error: sharp no está instalado", "red");
    log("  Ejecuta: npm install -D sharp", "yellow");
    process.exit(1);
  }

  // Verificar directorio de entrada
  if (!fs.existsSync(config.inputDir)) {
    log(`✗ Error: No existe el directorio ${config.inputDir}`, "red");
    log("  Crea el directorio y coloca tus imágenes allí", "yellow");
    process.exit(1);
  }

  // Crear directorio de salida
  ensureOutputDir();

  // Obtener lista de archivos
  const files = fs.readdirSync(config.inputDir).filter(isValidImage);

  if (files.length === 0) {
    log("⚠ No se encontraron imágenes para optimizar", "yellow");
    log(`  Coloca imágenes JPG/PNG en: ${config.inputDir}`, "yellow");
    process.exit(0);
  }

  log(`📁 Procesando ${files.length} imagen(es)...\n`, "blue");

  // Procesar cada imagen
  const results = [];
  for (const file of files) {
    const inputPath = path.join(config.inputDir, file);
    const result = await optimizeImage(inputPath, file);
    if (result) {
      results.push(result);
    }
    log(""); // Línea en blanco entre imágenes
  }

  // Resumen final
  if (results.length > 0) {
    const totalOriginal = results.reduce((sum, r) => sum + r.original, 0);
    const totalOptimized = results.reduce((sum, r) => sum + r.optimized, 0);
    const totalSaved = totalOriginal - totalOptimized;
    const totalSavedPercent = ((totalSaved / totalOriginal) * 100).toFixed(1);
    const totalFilesCreated = results.reduce((sum, r) => sum + r.filesCreated.length, 0);

    log("═══════════════════════════════════════════════", "blue");
    log("📊 RESUMEN", "blue");
    log("═══════════════════════════════════════════════", "blue");
    log(`  Imágenes procesadas: ${results.length}`, "green");
    log(`  Archivos creados: ${totalFilesCreated}`, "green");
    log(`  Tamaño original: ${formatBytes(totalOriginal)}`, "yellow");
    log(`  Tamaño optimizado: ${formatBytes(totalOptimized)}`, "yellow");
    log(`  Ahorro total: ${formatBytes(totalSaved)} (${totalSavedPercent}%)`, "green");
    log("═══════════════════════════════════════════════\n", "blue");

    log("✓ Optimización completada exitosamente", "green");
    log(`  Las imágenes optimizadas están en: ${config.outputDir}`, "blue");
  } else {
    log("⚠ No se procesaron imágenes correctamente", "yellow");
  }
}

// Ejecutar
main().catch((error) => {
  log(`\n✗ Error fatal: ${error.message}`, "red");
  console.error(error);
  process.exit(1);
});
