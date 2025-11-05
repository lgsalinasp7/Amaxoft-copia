const fs = require("fs");
const path = require("path");

// Lista de archivos que necesitan corrección
const filesToFix = [
  "src/app/api/users/[id]/route.ts",
  "src/app/api/quotations/[id]/route.ts",
  "src/app/api/discount-codes/[code]/route.ts",
  "src/app/api/users/[id]/membership-history/route.ts",
  "src/app/api/users/[id]/change-membership/route.ts",
  "src/app/api/quotations/[id]/authorize/route.ts",
  "src/app/api/quotations/[id]/pdf/route.ts",
  "src/app/api/payments/[id]/process/route.ts",
  "src/app/api/invoices/[id]/xml/route.ts",
  "src/app/api/notifications/[id]/read/route.ts",
  "src/app/api/advisors/[id]/assign-quotation/route.ts",
  "src/app/api/projects/route.ts",
  "src/app/api/advisors/route.ts",
  "src/app/api/invoices/route.ts",
  "src/app/api/notifications/route.ts",
  "src/app/api/payments/route.ts",
  "src/app/api/quotations/route.ts",
  "src/app/api/users/route.ts",
  "src/app/api/pins/verify/route.ts",
  "src/app/api/pins/send/route.ts",
  "src/app/api/discount-codes/validate/route.ts",
  "src/app/api/users/generate-id/route.ts",
];

function fixZodErrorProperty(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      console.log(`Archivo no encontrado: ${filePath}`);
      return;
    }

    let content = fs.readFileSync(filePath, "utf8");
    let modified = false;

    // Corregir error.errors por error.issues
    if (content.includes("error.errors")) {
      content = content.replace(/error\.errors/g, "error.issues");
      modified = true;
    }

    // Corregir paramsValidation.error.errors por paramsValidation.error.issues
    if (content.includes("paramsValidation.error.errors")) {
      content = content.replace(
        /paramsValidation\.error\.errors/g,
        "paramsValidation.error.issues"
      );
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

// Procesar todos los archivos
console.log("🔧 Corrigiendo propiedades de ZodError...\n");

filesToFix.forEach((filePath) => {
  fixZodErrorProperty(filePath);
});

console.log("\n✅ Corrección completada!");
