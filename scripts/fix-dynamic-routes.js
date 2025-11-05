const fs = require("fs");
const path = require("path");

// Lista de archivos que necesitan corrección
const filesToFix = [
  "src/app/api/notifications/[id]/read/route.ts",
  "src/app/api/invoices/[id]/xml/route.ts",
  "src/app/api/payments/[id]/process/route.ts",
  "src/app/api/quotations/[id]/pdf/route.ts",
  "src/app/api/quotations/[id]/authorize/route.ts",
  "src/app/api/users/[id]/change-membership/route.ts",
  "src/app/api/users/[id]/membership-history/route.ts",
];

function fixDynamicRouteFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      console.log(`Archivo no encontrado: ${filePath}`);
      return;
    }

    let content = fs.readFileSync(filePath, "utf8");
    let modified = false;

    // Corregir definición de parámetros en funciones export
    const paramPattern =
      /export async function (GET|POST|PUT|DELETE|PATCH)\(\s*request: NextRequest,\s*\{ params \}: \{ params: \{ id: string \} \}/g;
    const replacement =
      "export async function $1(\n  request: NextRequest,\n  { params }: { params: Promise<{ id: string }> }";

    if (paramPattern.test(content)) {
      content = content.replace(paramPattern, replacement);
      modified = true;
    }

    // Corregir validación de parámetros
    const validationPattern =
      /\/\/ Validación de parámetros\s*const paramsResult = await validateParams\(request, \w+ParamsSchema\);\s*if \(!paramsResult\.success\) \{\s*return paramsResult\.response!;\s*\}\s*const \{ id \} = paramsResult\.data!;/g;
    const validationReplacement = `// Obtener parámetros
    const resolvedParams = await params;
    
    // Validación de parámetros
    const paramsValidation = ${getSchemaName(content)}ParamsSchema.safeParse(resolvedParams);
    if (!paramsValidation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Parámetros inválidos',
          details: paramsValidation.error.errors
        },
        { status: 400 }
      );
    }

    const { id } = paramsValidation.data;`;

    if (validationPattern.test(content)) {
      content = content.replace(validationPattern, validationReplacement);
      modified = true;
    }

    if (modified) {
      fs.writeFileSync(filePath, content, "utf8");
      console.log(`✅ Corregido: ${filePath}`);
    } else {
      console.log(`ℹ️  No se necesitaron cambios: ${filePath}`);
    }
  } catch (error) {
    console.error(`❌ Error procesando ${filePath}:`, error.message);
  }
}

function getSchemaName(content) {
  // Buscar el nombre del schema de parámetros
  const schemaMatch = content.match(/const (\w+)ParamsSchema = z\.object/);
  return schemaMatch ? schemaMatch[1] : "userId";
}

// Procesar todos los archivos
console.log("🔧 Corrigiendo rutas dinámicas para Next.js 15...\n");

filesToFix.forEach((filePath) => {
  fixDynamicRouteFile(filePath);
});

console.log("\n✅ Corrección completada!");
