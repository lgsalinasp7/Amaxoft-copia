/**
 * Script para reemplazar console.log/error/warn por logger estructurado
 * Solo reemplaza patrones comunes, requiere revisión manual
 */

const fs = require("fs");
const path = require("path");
const { glob } = require("glob");

const API_DIR = path.join(__dirname, "../src/app/api");
const SERVICES_DIR = path.join(__dirname, "../src/services");
const LIB_DIR = path.join(__dirname, "../src/lib");

async function replaceConsoleLogs(dir) {
  const files = await glob(`${dir}/**/*.ts`, {
    ignore: ["**/node_modules/**", "**/.next/**"],
  });

  let totalReplacements = 0;

  for (const file of files) {
    let content = fs.readFileSync(file, "utf8");
    let modified = false;
    const originalContent = content;

    // Verificar si ya tiene import de logger
    const hasLoggerImport =
      content.includes('from "@/lib/logger"') || content.includes('from "./logger"');

    // Agregar import de logger si no existe y hay console.log
    if (
      !hasLoggerImport &&
      (content.includes("console.log") ||
        content.includes("console.error") ||
        content.includes("console.warn"))
    ) {
      // Buscar última línea de imports
      const importRegex = /^import .+ from .+$/gm;
      const imports = content.match(importRegex) || [];
      if (imports.length > 0) {
        const lastImport = imports[imports.length - 1];
        const lastImportIndex = content.lastIndexOf(lastImport);
        const insertIndex = lastImportIndex + lastImport.length;

        // Determinar ruta relativa para el import
        const relativePath = file.includes("/app/api/")
          ? "@/lib/logger"
          : file.includes("/services/")
            ? "../lib/logger"
            : "./logger";

        content =
          content.slice(0, insertIndex) +
          `\nimport { logger } from "${relativePath}";` +
          content.slice(insertIndex);
        modified = true;
      }
    }

    // Reemplazar console.error en catch blocks seguido de return NextResponse.json con error
    const catchErrorPattern =
      /catch\s*\([^)]*error[^)]*\)\s*\{[^}]*console\.error\([^)]+\);[^}]*return\s+NextResponse\.json\([^}]*\{[^}]*success:\s*false[^}]*error:[^}]*\}[^}]*status:\s*500[^}]*\);[^}]*\}/gs;

    if (catchErrorPattern.test(content)) {
      // Este patrón es complejo, mejor hacerlo manualmente
      // Solo reemplazamos casos simples
    }

    // Reemplazar patrones simples de console.error con handleApiError
    if (content.includes('console.error("Error en') && content.includes("handleApiError")) {
      // Reemplazar: console.error("Error en X:", error); return NextResponse.json(...);
      content = content.replace(
        /console\.error\([^)]+\);\s*return\s+NextResponse\.json\(\s*\{\s*success:\s*false,\s*error:[^}]*\},\s*\{\s*status:\s*500\s*\}\s*\);/g,
        "return handleApiError(error);"
      );
      modified = true;
    }

    if (modified && content !== originalContent) {
      fs.writeFileSync(file, content, "utf8");
      totalReplacements++;
      console.log(`Modified: ${file}`);
    }
  }

  console.log(`Total files modified: ${totalReplacements}`);
}

// Ejecutar
async function main() {
  console.log("Replacing console.logs in API routes...");
  await replaceConsoleLogs(API_DIR);

  console.log("Replacing console.logs in services...");
  await replaceConsoleLogs(SERVICES_DIR);

  console.log("Replacing console.logs in lib...");
  await replaceConsoleLogs(LIB_DIR);

  console.log("Done!");
}

main().catch(console.error);
