import { PrismaClient, UserRole, UserType, DocumentType, TaxRegime } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed de la base de datos...");

  // Crear usuarios de prueba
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
        city: "Bogotá",
        department: "Cundinamarca",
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
        city: "Medellín",
        department: "Antioquia",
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
        city: "Cali",
        department: "Valle del Cauca",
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
        city: "Bogotá",
        department: "Cundinamarca",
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

  // Crear membresías
  const memberships = [
    {
      name: "Estándar",
      price: 600000,
      period: "COP",
      discount: 0,
      features: ["Funcionalidades básicas", "Soporte por email", "Actualizaciones mensuales"],
      color: "#3B82F6",
      bgGradient: "from-blue-500 to-blue-600",
      popular: false,
    },
    {
      name: "Pro",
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
      name: "Plus",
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

  // Crear planes de contrato
  const contractPlans = [
    {
      name: "3 meses",
      duration: 3,
      discount: 0,
      description: "Plan de corto plazo ideal para proyectos piloto",
    },
    {
      name: "6 meses",
      duration: 6,
      discount: 3,
      description: "Plan intermedio con descuento del 3%",
    },
    {
      name: "12 meses",
      duration: 12,
      discount: 5,
      description: "Plan anual con descuento del 5%",
    },
    {
      name: "24 meses",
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

  console.log("🎉 Seed completado exitosamente!");
}

main()
  .catch((e) => {
    console.error("❌ Error durante el seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
