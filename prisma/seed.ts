import { PrismaClient, UserRole, UserType, DocumentType, TaxRegime } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";
import { execSync } from "child_process";

const prisma = new PrismaClient();

// ============================================
// SEED DE UBICACIONES (Países, Estados, Ciudades)
// ============================================

interface LocationData {
  countries: Array<{
    code: string;
    name: string;
    nameEs: string;
    states: Array<{
      code: string;
      name: string;
      nameEs: string;
      cities: string[];
    }>;
  }>;
}

/**
 * Poblar la base de datos con datos de ubicación
 * Idempotente: puede ejecutarse múltiples veces sin duplicar datos
 */
async function seedLocations() {
  console.log("\n🌍 Iniciando seed de ubicaciones...");

  // Cargar datos desde JSON (ruta relativa desde prisma/)
  const locationsDataPath = path.join(process.cwd(), "src/data/locations/locations-data.json");

  // Verificar si el archivo existe
  if (!fs.existsSync(locationsDataPath)) {
    console.warn("⚠️  Archivo de ubicaciones no encontrado:", locationsDataPath);
    console.warn(
      "   Saltando seed de ubicaciones. Ejecute 'npm run db:seed:locations' manualmente."
    );
    return;
  }

  const locationsData = JSON.parse(fs.readFileSync(locationsDataPath, "utf-8"));
  const data = locationsData as LocationData;

  // Procesar cada país
  for (const countryData of data.countries) {
    // Crear o actualizar país
    const country = await prisma.country.upsert({
      where: { code: countryData.code },
      update: {
        name: countryData.name,
        nameEs: countryData.nameEs,
        isActive: true,
      },
      create: {
        code: countryData.code,
        name: countryData.name,
        nameEs: countryData.nameEs,
        isActive: true,
      },
    });

    // Procesar estados/departamentos del país
    for (const stateData of countryData.states) {
      // Crear o actualizar estado
      const state = await prisma.state.upsert({
        where: {
          countryId_code: {
            countryId: country.id,
            code: stateData.code,
          },
        },
        update: {
          name: stateData.name,
          nameEs: stateData.nameEs,
          isActive: true,
        },
        create: {
          code: stateData.code,
          name: stateData.name,
          nameEs: stateData.nameEs,
          countryId: country.id,
          isActive: true,
        },
      });

      // Procesar ciudades del estado
      for (const cityName of stateData.cities) {
        await prisma.city.upsert({
          where: {
            stateId_name: {
              stateId: state.id,
              name: cityName,
            },
          },
          update: {
            nameEs: cityName,
            isActive: true,
          },
          create: {
            name: cityName,
            nameEs: cityName,
            stateId: state.id,
            isActive: true,
          },
        });
      }
    }
  }

  // Mostrar estadísticas
  const countryCount = await prisma.country.count({ where: { isActive: true } });
  const stateCount = await prisma.state.count({ where: { isActive: true } });
  const cityCount = await prisma.city.count({ where: { isActive: true } });

  console.log(
    `✅ Ubicaciones: ${countryCount} países, ${stateCount} estados, ${cityCount} ciudades`
  );
}

// ============================================
// SEED DE CIIU (Clasificación Industrial Internacional Uniforme)
// ============================================

interface CiiuData {
  sections: Array<{
    code: string;
    name: string;
    nameEs: string;
    codes: Array<{
      code: string;
      name: string;
      nameEs: string;
    }>;
  }>;
}

/**
 * Poblar la base de datos con datos CIIU
 * Idempotente: puede ejecutarse múltiples veces sin duplicar datos
 */
async function seedCiiu() {
  console.log("\n🏭 Iniciando seed de datos CIIU...");

  const ciiuDataPath = path.join(process.cwd(), "src/data/ciiu/ciiu-data.json");

  // Verificar si el archivo existe
  if (!fs.existsSync(ciiuDataPath)) {
    console.warn("⚠️  Archivo de CIIU no encontrado:", ciiuDataPath);
    console.warn("   Saltando seed de CIIU. Ejecute 'npm run db:seed:ciiu' manualmente.");
    return;
  }

  const ciiuData = JSON.parse(fs.readFileSync(ciiuDataPath, "utf-8"));
  const data = ciiuData as CiiuData;

  let sectionsProcessed = 0;
  let codesProcessed = 0;

  for (const sectionData of data.sections) {
    // Crear o actualizar sección CIIU
    const section = await prisma.ciiuSection.upsert({
      where: { code: sectionData.code },
      update: {
        name: sectionData.name,
        nameEs: sectionData.nameEs,
        isActive: true,
      },
      create: {
        code: sectionData.code,
        name: sectionData.name,
        nameEs: sectionData.nameEs,
        isActive: true,
      },
    });
    sectionsProcessed++;

    // Procesar códigos CIIU de esta sección
    for (const codeData of sectionData.codes) {
      await prisma.ciiuCode.upsert({
        where: {
          sectionId_code: {
            sectionId: section.id,
            code: codeData.code,
          },
        },
        update: {
          name: codeData.name,
          nameEs: codeData.nameEs,
          isActive: true,
        },
        create: {
          code: codeData.code,
          name: codeData.name,
          nameEs: codeData.nameEs,
          sectionId: section.id,
          isActive: true,
        },
      });
      codesProcessed++;
    }
  }

  console.log(`✅ CIIU: ${sectionsProcessed} secciones, ${codesProcessed} códigos`);
}

// ============================================
// SEED DE OBLIGACIONES TRIBUTARIAS
// ============================================

interface TaxObligationsData {
  obligations: Array<{
    code: string;
    name: string;
    nameEs: string;
    description?: string;
  }>;
}

/**
 * Poblar la base de datos con obligaciones tributarias
 * Idempotente: puede ejecutarse múltiples veces sin duplicar datos
 */
async function seedTaxObligations() {
  console.log("\n📋 Iniciando seed de obligaciones tributarias...");

  const taxObligationsDataPath = path.join(
    process.cwd(),
    "src/data/tax-obligations/tax-obligations-data.json"
  );

  // Verificar si el archivo existe
  if (!fs.existsSync(taxObligationsDataPath)) {
    console.warn("⚠️  Archivo de obligaciones tributarias no encontrado:", taxObligationsDataPath);
    console.warn(
      "   Saltando seed de obligaciones. Ejecute 'npm run db:seed:tax-obligations' manualmente."
    );
    return;
  }

  const taxObligationsData = JSON.parse(fs.readFileSync(taxObligationsDataPath, "utf-8"));
  const data = taxObligationsData as TaxObligationsData;

  let obligationsProcessed = 0;

  for (const obligationData of data.obligations) {
    await prisma.taxObligation.upsert({
      where: { code: obligationData.code },
      update: {
        name: obligationData.name,
        nameEs: obligationData.nameEs,
        description: obligationData.description || null,
        isActive: true,
      },
      create: {
        code: obligationData.code,
        name: obligationData.name,
        nameEs: obligationData.nameEs,
        description: obligationData.description || null,
        isActive: true,
      },
    });
    obligationsProcessed++;
  }

  console.log(`✅ Obligaciones tributarias: ${obligationsProcessed} registros`);
}

// ============================================
// SEED DE PRODUCTOS COMPLETOS (Landing)
// ============================================
function seedProductsComplete() {
  console.log("\n🛍️  Ejecutando seed de productos completos...");
  execSync("npx tsx prisma/seed-products-complete.ts", { stdio: "inherit" });
}

// ============================================
// SEED PRINCIPAL
// ============================================

async function main() {
  console.log("🌱 Iniciando seed de la base de datos...");

  // 1. Seed de ubicaciones (países, estados, ciudades)
  // Se ejecuta primero porque otros datos pueden depender de estas tablas
  await seedLocations();

  // 2. Seed de CIIU (Clasificación Industrial Internacional Uniforme)
  // Necesario para el formulario de completar perfil
  await seedCiiu();

  // 3. Seed de obligaciones tributarias (Responsabilidades, Calidades y Atributos)
  // Necesario para el formulario de completar perfil
  await seedTaxObligations();

  // 4. Seed de productos completos (landing / modal)
  seedProductsComplete();

  // Crear usuarios de prueba
  // Nota: cityLegacy y departmentLegacy son los campos legacy para compatibilidad
  const testUsers = [
    {
      email: "visitante@amaxoft.com",
      name: "Usuario Visitante",
      role: UserRole.USST,
      customId: "USR001",
      profile: {
        userType: UserType.NATURAL,
        email: "visitante@amaxoft.com",
        phone: "+57 300 123 4567",
        address: "Calle 123 #45-67",
        cityLegacy: "Bogotá",
        departmentLegacy: "Cundinamarca",
        fullName: "Juan Pérez",
        documentType: DocumentType.CEDULA_CIUDADANIA,
        documentNumber: "12345678",
        taxRegime: TaxRegime.SIMPLIFICADO,
      },
    },
    {
      email: "usuario@amaxoft.com",
      name: "Usuario Activo",
      role: UserRole.USST,
      customId: "USR002",
      profile: {
        userType: UserType.NATURAL,
        email: "usuario@amaxoft.com",
        phone: "+57 300 234 5678",
        address: "Carrera 45 #78-90",
        cityLegacy: "Medellín",
        departmentLegacy: "Antioquia",
        fullName: "María González",
        documentType: DocumentType.CEDULA_CIUDADANIA,
        documentNumber: "87654321",
        taxRegime: TaxRegime.COMUN,
      },
    },
    {
      email: "asesor@amaxoft.com",
      name: "Asesor Comercial",
      role: UserRole.ASIN,
      customId: "ASR001",
      profile: {
        userType: UserType.NATURAL,
        email: "asesor@amaxoft.com",
        phone: "+57 300 345 6789",
        address: "Avenida 80 #12-34",
        cityLegacy: "Cali",
        departmentLegacy: "Valle del Cauca",
        fullName: "Carlos Rodríguez",
        documentType: DocumentType.CEDULA_CIUDADANIA,
        documentNumber: "11223344",
        taxRegime: TaxRegime.COMUN,
      },
    },
    {
      email: "admin@amaxoft.com",
      name: "Administrador",
      role: UserRole.ADM1,
      customId: "ADM001",
      profile: {
        userType: UserType.JURIDICA,
        email: "admin@amaxoft.com",
        phone: "+57 300 456 7890",
        address: "Calle 100 #15-30",
        cityLegacy: "Bogotá",
        departmentLegacy: "Cundinamarca",
        companyName: "Empresa Administradora S.A.S",
        nit: "900123456-7",
        companyTaxRegime: "RESPONSABLE_IVA" as any,
        legalRepresentativeName: "Ana Martínez",
        legalRepresentativeDocument: "98765432",
      },
    },
  ];

  for (const userData of testUsers) {
    const { profile, ...userInfo } = userData;

    // Crear usuario (sin modificar si ya existe)
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {}, // No actualizar usuarios existentes
      create: userInfo,
    });

    // Crear perfil (sin modificar si ya existe)
    await prisma.profile.upsert({
      where: { userId: user.id },
      update: {}, // No actualizar perfiles existentes
      create: {
        userId: user.id,
        ...profile,
      },
    });

    console.log(`✅ Usuario creado: ${user.email} (${user.role})`);
  }

  // Crear membresías (nombres deben coincidir con los existentes en BD)
  const memberships = [
    {
      name: "BÁSICA",
      price: 600000,
      period: "COP",
      discount: 0,
      features: ["Funcionalidades básicas", "Soporte por email", "Actualizaciones mensuales"],
      color: "#3B82F6",
      bgGradient: "from-blue-500 to-blue-600",
      popular: false,
    },
    {
      name: "PRO",
      price: 960000,
      period: "COP",
      discount: 5,
      features: [
        "Todas las funcionalidades",
        "Soporte prioritario",
        "Actualizaciones semanales",
        "Integraciones avanzadas",
      ],
      color: "#F59E0B",
      bgGradient: "from-yellow-500 to-orange-500",
      popular: true,
    },
    {
      name: "PLUS",
      price: 1200000,
      period: "COP",
      discount: 10,
      features: [
        "Funcionalidades premium",
        "Soporte 24/7",
        "Actualizaciones diarias",
        "Integraciones ilimitadas",
        "Consultoría personalizada",
      ],
      color: "#8B5CF6",
      bgGradient: "from-purple-500 to-purple-600",
      popular: false,
    },
  ];

  for (const membership of memberships) {
    await prisma.membership.upsert({
      where: { name: membership.name },
      update: {},
      create: membership,
    });
    console.log(`✅ Membresía creada: ${membership.name}`);
  }

  // Crear planes de contrato (nombres deben coincidir con los existentes en BD)
  const contractPlans = [
    {
      name: "Plan 3 Meses",
      duration: 3,
      discount: 0,
      description: "Plan de corto plazo ideal para proyectos piloto",
    },
    {
      name: "Plan 6 Meses",
      duration: 6,
      discount: 3,
      description: "Plan intermedio con descuento del 3%",
    },
    {
      name: "Plan 12 Meses",
      duration: 12,
      discount: 5,
      description: "Plan anual con descuento del 5%",
    },
    {
      name: "Plan 24 Meses",
      duration: 24,
      discount: 10,
      description: "Plan de largo plazo con descuento del 10%",
    },
  ];

  for (const plan of contractPlans) {
    await prisma.contractPlan.upsert({
      where: { name: plan.name },
      update: {},
      create: plan,
    });
    console.log(`✅ Plan de contrato creado: ${plan.name}`);
  }

  // ============================================
  // RESUMEN FINAL
  // ============================================
  console.log("\n📊 Resumen del seed:");

  const countryCount = await prisma.country.count({ where: { isActive: true } });
  const stateCount = await prisma.state.count({ where: { isActive: true } });
  const cityCount = await prisma.city.count({ where: { isActive: true } });
  const ciiuSectionCount = await prisma.ciiuSection.count({ where: { isActive: true } });
  const ciiuCodeCount = await prisma.ciiuCode.count({ where: { isActive: true } });
  const taxObligationCount = await prisma.taxObligation.count({ where: { isActive: true } });
  const userCount = await prisma.user.count();
  const membershipCount = await prisma.membership.count();
  const contractPlanCount = await prisma.contractPlan.count();

  console.log(
    `   Ubicaciones: ${countryCount} países, ${stateCount} estados, ${cityCount} ciudades`
  );
  console.log(`   CIIU: ${ciiuSectionCount} secciones, ${ciiuCodeCount} códigos`);
  console.log(`   Obligaciones tributarias: ${taxObligationCount}`);
  console.log(`   Usuarios: ${userCount}`);
  console.log(`   Membresías: ${membershipCount}`);
  console.log(`   Planes de contrato: ${contractPlanCount}`);

  // Advertencias si faltan datos críticos
  if (countryCount === 0) {
    console.warn("\n⚠️  ADVERTENCIA: No hay ubicaciones en la base de datos.");
    console.warn("   El modal de completar perfil NO funcionará correctamente.");
    console.warn("   Verifique que existe: src/data/locations/locations-data.json");
  }

  if (ciiuSectionCount === 0 || ciiuCodeCount === 0) {
    console.warn("\n⚠️  ADVERTENCIA: No hay datos CIIU en la base de datos.");
    console.warn("   El campo 'Área de Desarrollo Empresarial' NO funcionará.");
    console.warn("   Verifique que existe: src/data/ciiu/ciiu-data.json");
  }

  if (taxObligationCount === 0) {
    console.warn("\n⚠️  ADVERTENCIA: No hay obligaciones tributarias en la base de datos.");
    console.warn("   El campo 'Responsabilidades, Calidades y Atributos' NO funcionará.");
    console.warn("   Verifique que existe: src/data/tax-obligations/tax-obligations-data.json");
  }

  console.log("\n🎉 Seed completado exitosamente!");
}

main()
  .catch((e) => {
    console.error("❌ Error durante el seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
