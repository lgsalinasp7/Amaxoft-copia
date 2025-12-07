/**
 * Script para verificar que todas las imágenes usen rutas optimizadas
 * Verifica que las imágenes referenciadas en el código apunten a /optimized/
 */

const fs = require("fs");
const path = require("path");

const srcDir = path.join(__dirname, "..", "src");
const publicDir = path.join(__dirname, "..", "public");
const optimizedDir = path.join(publicDir, "optimized");

// Extensiones de imagen
const imageExtensions = [".jpg", ".jpeg", ".png", ".webp", ".avif"];

// Archivos a verificar
const filesToCheck = [];

// Recursivamente encontrar todos los archivos .tsx, .ts, .jsx, .js
function findFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);

  files.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      // Ignorar node_modules, .next, etc.
      if (!file.startsWith(".") && file !== "node_modules" && file !== ".next") {
        findFiles(filePath, fileList);
      }
    } else if (
      /\.(tsx?|jsx?)$/.test(file) &&
      !file.includes(".test.") &&
      !file.includes(".spec.")
    ) {
      fileList.push(filePath);
    }
  });

  return fileList;
}

// Verificar referencias de imágenes
function checkImageReferences(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const issues = [];

  // Buscar patrones de imágenes
  const imagePatterns = [
    /src=["']([^"']+\.(jpg|jpeg|png|webp|avif))["']/gi,
    /src=\{["']([^"']+\.(jpg|jpeg|png|webp|avif))["']\}/gi,
    /image["']?\s*[:=]\s*["']([^"']+\.(jpg|jpeg|png|webp|avif))["']/gi,
    /\.image\s*=\s*["']([^"']+\.(jpg|jpeg|png|webp|avif))["']/gi,
  ];

  imagePatterns.forEach((pattern) => {
    let match;
    while ((match = pattern.exec(content)) !== null) {
      const imagePath = match[1];

      // Ignorar URLs absolutas, data URLs, y rutas que ya están optimizadas
      if (
        imagePath.startsWith("http") ||
        imagePath.startsWith("data:") ||
        imagePath.startsWith("/optimized/") ||
        imagePath.startsWith("optimized/")
      ) {
        continue;
      }

      // Verificar si es una ruta de imagen que debería estar optimizada
      if (
        imagePath.startsWith("/") &&
        imageExtensions.some((ext) => imagePath.toLowerCase().endsWith(ext))
      ) {
        issues.push({
          file: path.relative(process.cwd(), filePath),
          line: content.substring(0, match.index).split("\n").length,
          imagePath,
          suggestion: imagePath
            .replace(/^\/(images\/)?/, "/optimized/")
            .replace(/\.(jpg|jpeg|png)$/i, ".webp"),
        });
      }
    }
  });

  return issues;
}

// Verificar que los archivos optimizados existan
function checkOptimizedFilesExist() {
  const optimizedFiles = [];

  if (fs.existsSync(optimizedDir)) {
    const files = fs.readdirSync(optimizedDir, { recursive: true });
    optimizedFiles.push(...files.map((f) => path.join(optimizedDir, f)));
  }

  return optimizedFiles;
}

// Ejecutar verificación
console.log("🔍 Verificando referencias de imágenes...\n");

const allFiles = findFiles(srcDir);
const allIssues = [];
const optimizedFiles = checkOptimizedFilesExist();

allFiles.forEach((file) => {
  const issues = checkImageReferences(file);
  if (issues.length > 0) {
    allIssues.push(...issues);
  }
});

if (allIssues.length === 0) {
  console.log("✅ Todas las imágenes están usando rutas optimizadas!\n");
} else {
  console.log(
    `⚠️  Se encontraron ${allIssues.length} imágenes que podrían necesitar optimización:\n`
  );

  allIssues.forEach((issue, index) => {
    console.log(`${index + 1}. ${issue.file}:${issue.line}`);
    console.log(`   Ruta actual: ${issue.imagePath}`);
    console.log(`   Sugerencia: ${issue.suggestion}\n`);
  });
}

console.log(`📊 Resumen:`);
console.log(`   - Archivos verificados: ${allFiles.length}`);
console.log(`   - Imágenes optimizadas disponibles: ${optimizedFiles.length}`);
console.log(`   - Problemas encontrados: ${allIssues.length}`);

if (allIssues.length > 0) {
  process.exit(1);
}
