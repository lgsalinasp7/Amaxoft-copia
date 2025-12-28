/**
 * Script para verificar variables de entorno requeridas
 * Ejecutar con: npx tsx scripts/verify-vercel-env.ts
 */

const requiredEnvVars = {
  // Mercado Pago - Test
  test: [
    "NEXT_PUBLIC_MP_TEST_PUBLIC_KEY",
    "MP_TEST_ACCESS_TOKEN",
    "MP_WEBHOOK_SECRET_TEST", // Opcional pero recomendado
  ],
  // Mercado Pago - Production
  production: [
    "NEXT_PUBLIC_MP_PROD_PUBLIC_KEY",
    "MP_PROD_ACCESS_TOKEN",
    "MP_WEBHOOK_SECRET_PROD", // Opcional pero recomendado
  ],
  // Configuración general
  general: [
    "USE_REAL_MERCADOPAGO",
    "NODE_ENV",
    "NEXT_PUBLIC_APP_URL",
    "APP_URL",
  ],
};

const optionalEnvVars = [
  "VALIDATE_WEBHOOK_SIGNATURE",
  "DATABASE_URL",
  "JWT_SECRET",
  "NEXTAUTH_SECRET",
];

function checkEnvVar(name: string, required: boolean = true): {
  exists: boolean;
  value: string | undefined;
  masked: string;
} {
  const value = process.env[name];
  const exists = value !== undefined && value !== "";

  let masked = "";
  if (exists && value) {
    // Enmascarar valores sensibles
    if (name.includes("TOKEN") || name.includes("SECRET") || name.includes("KEY")) {
      if (value.length > 10) {
        masked = `${value.substring(0, 6)}...${value.substring(value.length - 4)}`;
      } else {
        masked = "***";
      }
    } else {
      masked = value;
    }
  }

  return { exists, value, masked };
}

function verifyEnvironment() {
  const isProduction = process.env.NODE_ENV === "production";
  const environment = isProduction ? "production" : "development";

  console.log("\n🔍 Verificación de Variables de Entorno");
  console.log("=" .repeat(60));
  console.log(`Entorno: ${environment.toUpperCase()}`);
  console.log(`Plataforma: ${process.env.VERCEL ? "Vercel" : "Local"}`);
  console.log("=" .repeat(60));

  let allPassed = true;
  let warnings: string[] = [];

  // Verificar variables generales
  console.log("\n📋 Variables Generales:");
  requiredEnvVars.general.forEach((varName) => {
    const check = checkEnvVar(varName);
    const status = check.exists ? "✅" : "❌";
    console.log(`  ${status} ${varName}: ${check.exists ? check.masked : "NO CONFIGURADA"}`);
    if (!check.exists) allPassed = false;
  });

  // Verificar variables según el entorno
  console.log(`\n💳 Mercado Pago - ${isProduction ? "PRODUCCIÓN" : "TEST"}:`);
  const mpVars = isProduction ? requiredEnvVars.production : requiredEnvVars.test;

  mpVars.forEach((varName) => {
    const check = checkEnvVar(varName);
    const isOptional = varName.includes("WEBHOOK_SECRET");
    const status = check.exists ? "✅" : isOptional ? "⚠️" : "❌";
    console.log(
      `  ${status} ${varName}: ${check.exists ? check.masked : "NO CONFIGURADA"} ${
        isOptional ? "(opcional)" : ""
      }`
    );
    if (!check.exists && !isOptional) allPassed = false;
    if (!check.exists && isOptional) {
      warnings.push(`${varName} no está configurada (recomendado para producción)`);
    }
  });

  // Verificar que las variables públicas no contengan tokens secretos
  console.log("\n🔐 Verificación de Seguridad:");
  const publicVars = Object.keys(process.env).filter((key) =>
    key.startsWith("NEXT_PUBLIC_")
  );
  const secretVars = Object.keys(process.env).filter(
    (key) => (key.includes("TOKEN") || key.includes("SECRET")) && !key.startsWith("NEXT_PUBLIC_")
  );

  let securityPassed = true;

  // Verificar que no haya tokens secretos expuestos públicamente
  publicVars.forEach((varName) => {
    if (varName.includes("TOKEN") || varName.includes("SECRET")) {
      console.log(`  ❌ ${varName}: NUNCA debe tener NEXT_PUBLIC_ (exposición de secretos)`);
      securityPassed = false;
      allPassed = false;
    } else {
      console.log(`  ✅ ${varName}: Correctamente expuesta (pública)`);
    }
  });

  // Verificar que los tokens secretos no estén expuestos
  secretVars.forEach((varName) => {
    if (!varName.startsWith("NEXT_PUBLIC_")) {
      console.log(`  ✅ ${varName}: Correctamente protegido (solo backend)`);
    }
  });

  // Verificar variables opcionales
  console.log("\n📝 Variables Opcionales:");
  optionalEnvVars.forEach((varName) => {
    const check = checkEnvVar(varName, false);
    const status = check.exists ? "✅" : "⚪";
    console.log(`  ${status} ${varName}: ${check.exists ? check.masked : "No configurada"}`);
  });

  // Resumen
  console.log("\n" + "=".repeat(60));
  if (allPassed && securityPassed) {
    console.log("✅ TODAS LAS VERIFICACIONES PASARON");
  } else {
    console.log("❌ ALGUNAS VERIFICACIONES FALLARON");
    if (warnings.length > 0) {
      console.log("\n⚠️ Advertencias:");
      warnings.forEach((w) => console.log(`  - ${w}`));
    }
  }
  console.log("=".repeat(60));

  // Recomendaciones específicas
  console.log("\n💡 Recomendaciones:");
  if (isProduction) {
    console.log("  - Asegúrate de tener MP_WEBHOOK_SECRET_PROD configurado");
    console.log("  - Verifica que NODE_ENV=production");
    console.log("  - Verifica que USE_REAL_MERCADOPAGO=true");
  } else {
    console.log("  - Puedes usar credenciales de TEST para desarrollo");
    console.log("  - MP_WEBHOOK_SECRET_TEST es opcional para desarrollo local");
  }

  return { allPassed, securityPassed, warnings };
}

// Ejecutar verificación
if (require.main === module) {
  const result = verifyEnvironment();
  process.exit(result.allPassed && result.securityPassed ? 0 : 1);
}

export { verifyEnvironment };

