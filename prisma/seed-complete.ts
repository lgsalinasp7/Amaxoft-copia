import {
  PrismaClient,
  UserRole,
  UserType,
  DocumentType,
  TaxRegime,
  CompanyTaxRegime,
  MembershipStatus,
  QuotationStatus,
  CxCStatus,
  PaymentStatus,
  ProjectStatus,
  AdvisorType,
  DocumentCategory,
  DocumentStatus,
  NotificationType,
  NotificationChannel,
  ServicePricingType,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed de datos...");

  // Limpiar datos existentes
  console.log("🧹 Limpiando datos existentes...");
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.verificationCode.deleteMany();
  await prisma.document.deleteMany();
  await prisma.meeting.deleteMany();
  await prisma.projectMilestone.deleteMany();
  await prisma.project.deleteMany();
  await prisma.contract.deleteMany();
  await prisma.tenant.deleteMany(); // Limpiar tenants antes de quotations y users
  await prisma.quotationTask.deleteMany(); // Limpiar tasks de cotización
  await prisma.quotationStatusHistory.deleteMany();
  await prisma.quotationServiceItem.deleteMany(); // Nueva tabla
  await prisma.quotationItem.deleteMany();
  await prisma.quotation.deleteMany();
  // Limpiar servicios y categorías de servicios
  await prisma.service.deleteMany();
  await prisma.serviceCategory.deleteMany();
  await prisma.advisorQuotation.deleteMany();
  await prisma.advisor.deleteMany();
  await prisma.invoiceLine.deleteMany();
  await prisma.electronicInvoice.deleteMany();
  await prisma.paymentProof.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.accountReceivable.deleteMany();
  await prisma.discountCode.deleteMany();
  await prisma.membershipHistory.deleteMany();
  await prisma.orderStatusHistory.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.review.deleteMany();
  await prisma.address.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.userIdSequence.deleteMany();
  await prisma.user.deleteMany();
  // Limpiar productos y categorías
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  // Limpiar planes y membresías
  await prisma.contractPlan.deleteMany();
  await prisma.membership.deleteMany();

  // Crear secuencias de IDs alfanuméricos
  console.log("🔢 Creando secuencias de IDs...");
  const sequences = [
    { rolePrefix: "USST", lastNumber: 0 },
    { rolePrefix: "USPR", lastNumber: 0 },
    { rolePrefix: "USPL", lastNumber: 0 },
    { rolePrefix: "USSS", lastNumber: 0 }, // Usuario de Servicios
    { rolePrefix: "ASIN", lastNumber: 0 },
    { rolePrefix: "ASEX", lastNumber: 0 },
    { rolePrefix: "ADM1", lastNumber: 0 },
    { rolePrefix: "ADM2", lastNumber: 0 },
    { rolePrefix: "CEO1", lastNumber: 0 },
    { rolePrefix: "CEO2", lastNumber: 0 },
    { rolePrefix: "CEO3", lastNumber: 0 },
    { rolePrefix: "CEOM", lastNumber: 0 },
  ];

  for (const seq of sequences) {
    await prisma.userIdSequence.create({
      data: seq,
    });
  }

  // Crear membresías
  console.log("💎 Creando membresías...");
  const basicMembership = await prisma.membership.upsert({
    where: { name: "BÁSICA" },
    update: {},
    create: {
      name: "BÁSICA",
      price: 600000,
      period: "COP/año",
      discount: 0,
      features: [
        "Reunión virtual para creación del plan de montaje",
        "Asesoría virtual grupal (2 sesiones de control de montaje)",
        "Soporte técnico vía telefónica y WhatsApp",
        "Horario: Lunes a Viernes 8:00 AM - 12:00 PM y 2:00 PM - 5:00 PM",
      ],
      color: "#166099",
      bgGradient: "from-amaxoft-blue/10 to-amaxoft-blue-light/5",
      popular: false,
      isActive: true,
    },
  });

  const proMembership = await prisma.membership.upsert({
    where: { name: "PRO" },
    update: {},
    create: {
      name: "PRO",
      price: 960000,
      period: "COP/año",
      discount: 5,
      features: [
        "Asesoría virtual grupal (4 sesiones de control de montaje)",
        "Asesoría virtual personalizada (1 al mes, no acumulable)",
        "Descuento del 5% en compra de software y servicios",
        "Diseñada para empresas que requieren mayor acompañamiento y beneficios adicionales",
      ],
      color: "#cc131c",
      bgGradient: "from-amaxoft-red/10 to-amaxoft-red-dark/5",
      popular: true,
      isActive: true,
    },
  });

  const plusMembership = await prisma.membership.upsert({
    where: { name: "PLUS" },
    update: {},
    create: {
      name: "PLUS",
      price: 1200000,
      period: "COP/año",
      discount: 10,
      features: [
        "Incluye todo lo de la membresía PRO más:",
        "Asesoría virtual personalizada (2 al mes, no acumulables)",
        "Descuento del 10% en compra de software y servicios",
        "Transferencia de datos de Excel a base de datos (en montaje) gratis",
      ],
      color: "#3698d0",
      bgGradient: "from-amaxoft-blue-light/10 to-amaxoft-blue-light/5",
      popular: false,
      isActive: true,
    },
  });

  // Crear planes de contrato
  console.log("📅 Creando planes de contrato...");
  const contractPlans = await Promise.all([
    prisma.contractPlan.upsert({
      where: { name: "Plan 3 Meses" },
      update: {},
      create: {
        name: "Plan 3 Meses",
        duration: 3,
        discount: 0,
        description: "Ideal para pruebas o proyectos cortos",
        isActive: true,
      },
    }),
    prisma.contractPlan.upsert({
      where: { name: "Plan 6 Meses" },
      update: {},
      create: {
        name: "Plan 6 Meses",
        duration: 6,
        discount: 3,
        description: "Ahorro moderado con proyección media",
        isActive: true,
      },
    }),
    prisma.contractPlan.upsert({
      where: { name: "Plan 12 Meses" },
      update: {},
      create: {
        name: "Plan 12 Meses",
        duration: 12,
        discount: 5,
        description: "Mejor relación costo-beneficio",
        isActive: true,
      },
    }),
    prisma.contractPlan.upsert({
      where: { name: "Plan 24 Meses" },
      update: {},
      create: {
        name: "Plan 24 Meses",
        duration: 24,
        discount: 10,
        description: "Máximo ahorro y estabilidad a largo plazo",
        isActive: true,
      },
    }),
  ]);

  // Crear categorías de servicios y servicios
  console.log("🔧 Creando categorías de servicios...");

  const soporteCategory = await prisma.serviceCategory.create({
    data: {
      name: "Soporte",
      description: "Consultas de soporte y asistencia continua para tu sistema",
      image: "/optimized/soportes1_md.webp",
      color: "#166099",
      icon: "Headphones",
      isActive: true,
    },
  });

  const profesionalesCategory = await prisma.serviceCategory.create({
    data: {
      name: "Servicios Profesionales",
      description: "Asesoría empresarial, contable, jurídica, tributaria y marketing",
      image: "/optimized/profesionales1_md.webp",
      color: "#cc131c",
      icon: "Briefcase",
      isActive: true,
    },
  });

  const capacitacionCategory = await prisma.serviceCategory.create({
    data: {
      name: "Servicios de Capacitación (Certificada)",
      description:
        "Capacitación certificada en sistemas AMAXOFT y entrenamiento en Metodologías Gerenciales de Proyectos TI(PMP, AGIL_SCRUM, Canva y Project de Microsoft).",
      image: "/optimized/entrenamiento1_md.webp",
      color: "#3698d0",
      icon: "GraduationCap",
      isActive: true,
    },
  });

  console.log("🔧 Creando servicios...");

  // Servicios de Soporte
  await Promise.all([
    prisma.service.create({
      data: {
        name: "Consulta de Soporte",
        description: "Manejo/Activación de rutinas y procesos que el sistema brinda al usuario",
        price: 120000,
        pricingType: ServicePricingType.PER_HOUR,
        minQuantity: 1,
        maxQuantity: 999,
        categoryId: soporteCategory.id,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        name: "Soporte Continuo",
        description:
          "Contrato de prestación de servicios con estructura pactada y valor mensual. Una visita o comunicación virtual semanal y seguimiento de ejecución de tareas o procesos",
        price: 520000,
        pricingType: ServicePricingType.PER_MONTH,
        categoryId: soporteCategory.id,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        name: "Montaje Tipo 1",
        description:
          "Se asesora y se entrega un plan paso a paso de lo que se debe hacer y se supervisa con reportes de tareas cumplidas",
        price: 520000,
        pricingType: ServicePricingType.FIXED,
        categoryId: soporteCategory.id,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        name: "Montaje Tipo 2",
        description:
          "Se asesora y se entrega un plan paso a paso de las tareas a realizar, se asesora en la ejecución de cada tarea. 2 visitas o comunicación virtual semanal",
        price: 820000,
        pricingType: ServicePricingType.FIXED,
        categoryId: soporteCategory.id,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        name: "Montaje Tipo 3",
        description:
          "Se planifica, se ejecuta y se controla con responsabilidad de ejecución y calidad de información digital por un miembro del equipo de AMAXOFT. Visita o comunicación diaria y una revisión semanal con reporte a gerencia",
        price: 1120000,
        pricingType: ServicePricingType.FIXED,
        categoryId: soporteCategory.id,
        isActive: true,
      },
    }),
  ]);

  // Servicios Profesionales
  await Promise.all([
    prisma.service.create({
      data: {
        name: "Asesoría Empresarial para Diagnóstico",
        description:
          "Una visita - Por cada hora (60 minutos). Contable, tributaria, jurídica y marketing-medios",
        price: 220000,
        pricingType: ServicePricingType.PER_HOUR,
        minQuantity: 1,
        maxQuantity: 999,
        categoryId: profesionalesCategory.id,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        name: "Asesoría Contable/Tributaria/Jurídica",
        description: "Una (1) visita semanal presencial o virtual",
        price: 2200000,
        pricingType: ServicePricingType.PER_MONTH,
        categoryId: profesionalesCategory.id,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        name: "Análisis, Configuración y Estructuración de Proyectos",
        description:
          "Servicio de consultoría personalizada que incluye: análisis de necesidades, escucha activa de la épica e historia del proyecto, evaluación del estado actual, definición de alcance y objetivos. Este servicio permite solicitar ajustes personalizados a aplicaciones existentes, desarrollo a la medida para necesidades específicas, e implementación de procesos o modelos personalizados según los requerimientos de su empresa.",
        price: 0,
        pricingType: ServicePricingType.FIXED,
        categoryId: profesionalesCategory.id,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        name: "Servicios Profesionales de Marketing - Medios y Estrategias",
        description: "Innovación e implementación",
        price: 0,
        pricingType: ServicePricingType.FIXED,
        categoryId: profesionalesCategory.id,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        name: "Servicios Técnicos",
        description:
          "Instalaciones de herramientas y equipos, sistemas operacionales, sistemas de cámaras de vigilancia, redes y sistemas eléctricos complementarios. Visita diagnóstico (2 horas)",
        price: 280000,
        pricingType: ServicePricingType.FIXED,
        categoryId: profesionalesCategory.id,
        isActive: true,
      },
    }),
  ]);

  // Servicios de Capacitación
  await Promise.all([
    prisma.service.create({
      data: {
        name: "Sistema Contable AMAXOFT",
        description: "6 módulos de capacitación certificada",
        price: 500000,
        pricingType: ServicePricingType.FIXED,
        categoryId: capacitacionCategory.id,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        name: "Sistemas POS AMAXOFT",
        description: "5 módulos de capacitación certificada",
        price: 600000,
        pricingType: ServicePricingType.FIXED,
        categoryId: capacitacionCategory.id,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        name: "Sistema ADM AMAXOFT",
        description: "2 módulos de capacitación certificada",
        price: 300000,
        pricingType: ServicePricingType.FIXED,
        categoryId: capacitacionCategory.id,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        name: "Análisis Contable - Financiero Gerencial",
        description: "2 módulos de capacitación certificada",
        price: 400000,
        pricingType: ServicePricingType.FIXED,
        categoryId: capacitacionCategory.id,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        name: "PMP - Gerencia, Dirección y Administración de Proyectos",
        description: "4 módulos PMP de capacitación certificada",
        price: 800000,
        pricingType: ServicePricingType.FIXED,
        categoryId: capacitacionCategory.id,
        isActive: true,
      },
    }),
    prisma.service.create({
      data: {
        name: "PMP ÁGIL - Product Owner, Scrum, Developed Team",
        description: "4 módulos PMP-ÁGIL de capacitación certificada",
        price: 900000,
        pricingType: ServicePricingType.FIXED,
        categoryId: capacitacionCategory.id,
        isActive: true,
      },
    }),
  ]);

  // Crear categorías y productos
  console.log("🛍️ Creando productos...");
  const category = await prisma.category.upsert({
    where: { name: "Software Empresarial" },
    update: {},
    create: {
      name: "Software Empresarial",
      description: "Soluciones de software para empresas",
      isActive: true,
    },
  });

  const products = await Promise.all([
    prisma.product.create({
      data: {
        name: "Gestión Empresarial ADM",
        description: "Sistema integral de gestión administrativa empresarial",
        price: 300000,
        stock: 100,
        sku: "ADM-001",
        images: "/optimized/adminProduct_md.webp",
        isActive: true,
        categoryId: category.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "Amaxoft Contable Web",
        description: "La evolución web de un software contable con más de 25 años de experiencia",
        price: 150000,
        stock: 100,
        sku: "CONT-001",
        images: "/optimized/contproduct_md.webp",
        isActive: true,
        categoryId: category.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "POS Almacén-Tiendas",
        description: "Sistema de punto de venta para almacenes y tiendas minoristas",
        price: 180000,
        stock: 100,
        sku: "POS-ALM-001",
        images: "/optimized/almacenProduct_md.webp",
        isActive: true,
        categoryId: category.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "POS Bar-Restaurante",
        description: "Sistema de punto de venta especializado para bares y restaurantes",
        price: 200000,
        stock: 100,
        sku: "POS-REST-001",
        images: "/optimized/restProduct_md.webp",
        isActive: true,
        categoryId: category.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "POS Comandero",
        description: "Sistema de comandas digitales para restaurantes",
        price: 120000,
        stock: 100,
        sku: "POS-COM-001",
        images: "/optimized/ComanderoProduct_md.webp",
        isActive: true,
        categoryId: category.id,
      },
    }),
    prisma.product.create({
      data: {
        name: "POS Hostal-Hotel",
        description: "Sistema especializado para hoteles y hostales",
        price: 250000,
        stock: 100,
        sku: "POS-HOT-001",
        images: "/optimized/hostalProduct_md.webp",
        isActive: true,
        categoryId: category.id,
      },
    }),
  ]);

  // Función para generar ID alfanumérico
  const generateCustomId = async (role: UserRole): Promise<string> => {
    const sequence = await prisma.userIdSequence.findUnique({
      where: { rolePrefix: role },
    });

    if (!sequence) {
      throw new Error(`Secuencia no encontrada para rol: ${role}`);
    }

    const newNumber = sequence.lastNumber + 1;
    const customId = `${role}-${newNumber.toString().padStart(6, "0")}`;

    await prisma.userIdSequence.update({
      where: { rolePrefix: role },
      data: { lastNumber: newNumber },
    });

    return customId;
  };

  // Crear usuarios
  console.log("👥 Creando usuarios...");

  // Usuarios Estándar (3)
  const user1 = await prisma.user.create({
    data: {
      email: "juan.perez@email.com",
      name: "Juan Pérez",
      role: UserRole.USST,
      customId: await generateCustomId(UserRole.USST),
      currentMembershipId: basicMembership.id,
      profile: {
        create: {
          userType: UserType.NATURAL,
          email: "juan.perez@email.com",
          phone: "+57 300 123 4567",
          address: "Calle 123 #45-67",
          cityLegacy: "Bogotá",
          departmentLegacy: "Cundinamarca",
          fullName: "Juan Carlos Pérez García",
          documentType: DocumentType.CEDULA_CIUDADANIA,
          documentNumber: "12345678",
          taxRegime: TaxRegime.SIMPLIFICADO,
          rutNumber: "12345678-9",
        },
      },
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: "maria.garcia@email.com",
      name: "María García",
      role: UserRole.USST,
      customId: await generateCustomId(UserRole.USST),
      currentMembershipId: basicMembership.id,
      profile: {
        create: {
          userType: UserType.NATURAL,
          email: "maria.garcia@email.com",
          phone: "+57 300 234 5678",
          address: "Carrera 15 #32-10",
          cityLegacy: "Medellín",
          departmentLegacy: "Antioquia",
          fullName: "María Elena García López",
          documentType: DocumentType.CEDULA_CIUDADANIA,
          documentNumber: "23456789",
          taxRegime: TaxRegime.SIMPLIFICADO,
          rutNumber: "23456789-0",
        },
      },
    },
  });

  const user3 = await prisma.user.create({
    data: {
      email: "carlos.lopez@tiendaelsol.com",
      name: "Carlos López",
      role: UserRole.USST,
      customId: await generateCustomId(UserRole.USST),
      currentMembershipId: basicMembership.id,
      companyName: "Tienda El Sol",
      profile: {
        create: {
          userType: UserType.JURIDICA,
          email: "carlos.lopez@tiendaelsol.com",
          phone: "+57 300 345 6789",
          address: "Avenida 7 #12-34",
          cityLegacy: "Cali",
          departmentLegacy: "Valle del Cauca",
          companyName: "Tienda El Sol S.A.S.",
          nit: "900123456-7",
          companyTaxRegime: CompanyTaxRegime.RESPONSABLE_IVA,
          legalRepresentativeName: "Carlos Alberto López Martínez",
          legalRepresentativeDocument: "34567890",
        },
      },
    },
  });

  // Usuarios Pro (2)
  const user4 = await prisma.user.create({
    data: {
      email: "ana.martinez@laterraza.com",
      name: "Ana Martínez",
      role: UserRole.USPR,
      customId: await generateCustomId(UserRole.USPR),
      currentMembershipId: proMembership.id,
      companyName: "Restaurante La Terraza",
      profile: {
        create: {
          userType: UserType.JURIDICA,
          email: "ana.martinez@laterraza.com",
          phone: "+57 300 456 7890",
          address: "Carrera 8 #15-20",
          cityLegacy: "Bogotá",
          departmentLegacy: "Cundinamarca",
          companyName: "Restaurante La Terraza S.A.S.",
          nit: "900234567-8",
          companyTaxRegime: CompanyTaxRegime.RESPONSABLE_IVA,
          legalRepresentativeName: "Ana María Martínez Rodríguez",
          legalRepresentativeDocument: "45678901",
        },
      },
    },
  });

  const user5 = await prisma.user.create({
    data: {
      email: "pedro.rodriguez@hotelvistamar.com",
      name: "Pedro Rodríguez",
      role: UserRole.USPR,
      customId: await generateCustomId(UserRole.USPR),
      currentMembershipId: proMembership.id,
      companyName: "Hotel Vista Mar",
      profile: {
        create: {
          userType: UserType.JURIDICA,
          email: "pedro.rodriguez@hotelvistamar.com",
          phone: "+57 300 567 8901",
          address: "Calle 100 #15-30",
          cityLegacy: "Cartagena",
          departmentLegacy: "Bolívar",
          companyName: "Hotel Vista Mar S.A.S.",
          nit: "900345678-9",
          companyTaxRegime: CompanyTaxRegime.RESPONSABLE_IVA,
          legalRepresentativeName: "Pedro Antonio Rodríguez Silva",
          legalRepresentativeDocument: "56789012",
        },
      },
    },
  });

  // Usuarios Plus (2)
  const user6 = await prisma.user.create({
    data: {
      email: "laura.sanchez@saludtotal.com",
      name: "Laura Sánchez",
      role: UserRole.USPL,
      customId: await generateCustomId(UserRole.USPL),
      currentMembershipId: plusMembership.id,
      companyName: "Cadena de Farmacias Salud Total",
      profile: {
        create: {
          userType: UserType.JURIDICA,
          email: "laura.sanchez@saludtotal.com",
          phone: "+57 300 678 9012",
          address: "Carrera 13 #27-15",
          cityLegacy: "Bogotá",
          departmentLegacy: "Cundinamarca",
          companyName: "Cadena de Farmacias Salud Total S.A.S.",
          nit: "900456789-0",
          companyTaxRegime: CompanyTaxRegime.GRAN_CONTRIBUYENTE,
          legalRepresentativeName: "Laura Patricia Sánchez Vargas",
          legalRepresentativeDocument: "67890123",
        },
      },
    },
  });

  const user7 = await prisma.user.create({
    data: {
      email: "diego.torres@grupodt.com",
      name: "Diego Torres",
      role: UserRole.USPL,
      customId: await generateCustomId(UserRole.USPL),
      currentMembershipId: plusMembership.id,
      companyName: "Grupo Empresarial DT",
      profile: {
        create: {
          userType: UserType.JURIDICA,
          email: "diego.torres@grupodt.com",
          phone: "+57 300 789 0123",
          address: "Avenida 19 #114-50",
          cityLegacy: "Bogotá",
          departmentLegacy: "Cundinamarca",
          companyName: "Grupo Empresarial DT S.A.S.",
          nit: "900567890-1",
          companyTaxRegime: CompanyTaxRegime.GRAN_CONTRIBUYENTE,
          legalRepresentativeName: "Diego Alejandro Torres Herrera",
          legalRepresentativeDocument: "78901234",
        },
      },
    },
  });

  // Asesores Internos (3)
  // Hash de contraseña para asesores: "password123"
  const advisorPasswordHash = await bcrypt.hash("password123", 10);

  const advisor1 = await prisma.user.create({
    data: {
      email: "sofia.ramirez@amaxoft.com",
      name: "Sofía Ramírez",
      password: advisorPasswordHash,
      role: UserRole.ASIN,
      customId: await generateCustomId(UserRole.ASIN),
      isActive: true,
      hasCompletedPurchase: true, // Los asesores tienen acceso al dashboard
      profile: {
        create: {
          userType: UserType.NATURAL,
          email: "sofia.ramirez@amaxoft.com",
          phone: "+57 300 890 1234",
          address: "Calle 72 #11-10",
          cityLegacy: "Bogotá",
          departmentLegacy: "Cundinamarca",
          fullName: "Sofía Alejandra Ramírez Castro",
          documentType: DocumentType.CEDULA_CIUDADANIA,
          documentNumber: "89012345",
          taxRegime: TaxRegime.COMUN,
          rutNumber: "89012345-6",
        },
      },
      advisor: {
        create: {
          customId: await generateCustomId(UserRole.ASIN),
          advisorType: AdvisorType.INTERNAL,
          specialization: ["Contabilidad", "Sistemas Contables"],
          region: "Bogotá",
          territory: ["Bogotá", "Cundinamarca"],
          commissionRate: 2.5,
          isActive: true,
          hireDate: new Date("2023-01-15"),
          performanceScore: 4.8,
        },
      },
    },
  });

  const advisor2 = await prisma.user.create({
    data: {
      email: "miguel.rojas@amaxoft.com",
      name: "Miguel Ángel Rojas",
      password: advisorPasswordHash,
      role: UserRole.ASIN,
      customId: await generateCustomId(UserRole.ASIN),
      isActive: true,
      hasCompletedPurchase: true,
      profile: {
        create: {
          userType: UserType.NATURAL,
          email: "miguel.rojas@amaxoft.com",
          phone: "+57 300 901 2345",
          address: "Carrera 70 #52-20",
          cityLegacy: "Medellín",
          departmentLegacy: "Antioquia",
          fullName: "Miguel Ángel Rojas Pérez",
          documentType: DocumentType.CEDULA_CIUDADANIA,
          documentNumber: "90123456",
          taxRegime: TaxRegime.COMUN,
          rutNumber: "90123456-7",
        },
      },
      advisor: {
        create: {
          customId: await generateCustomId(UserRole.ASIN),
          advisorType: AdvisorType.INTERNAL,
          specialization: ["POS Restaurantes", "Gestión Gastronómica"],
          region: "Medellín",
          territory: ["Medellín", "Antioquia", "Valle del Cauca"],
          commissionRate: 3.0,
          isActive: true,
          hireDate: new Date("2023-03-20"),
          performanceScore: 4.6,
        },
      },
    },
  });

  const advisor3 = await prisma.user.create({
    data: {
      email: "valentina.castro@amaxoft.com",
      name: "Valentina Castro",
      password: advisorPasswordHash,
      role: UserRole.ASIN,
      customId: await generateCustomId(UserRole.ASIN),
      isActive: true,
      hasCompletedPurchase: true,
      profile: {
        create: {
          userType: UserType.NATURAL,
          email: "valentina.castro@amaxoft.com",
          phone: "+57 300 012 3456",
          address: "Carrera 1 #5-15",
          cityLegacy: "Cali",
          departmentLegacy: "Valle del Cauca",
          fullName: "Valentina Isabel Castro Morales",
          documentType: DocumentType.CEDULA_CIUDADANIA,
          documentNumber: "01234567",
          taxRegime: TaxRegime.COMUN,
          rutNumber: "01234567-8",
        },
      },
      advisor: {
        create: {
          customId: await generateCustomId(UserRole.ASIN),
          advisorType: AdvisorType.INTERNAL,
          specialization: ["Gestión Empresarial", "ADM"],
          region: "Cali",
          territory: ["Cali", "Valle del Cauca", "Nariño"],
          commissionRate: 2.8,
          isActive: true,
          hireDate: new Date("2023-06-10"),
          performanceScore: 4.9,
        },
      },
    },
  });

  // Asesores Externos (2)
  const advisor4 = await prisma.user.create({
    data: {
      email: "roberto.mendoza@freelance.com",
      name: "Roberto Mendoza",
      password: advisorPasswordHash,
      role: UserRole.ASEX,
      customId: await generateCustomId(UserRole.ASEX),
      isActive: true,
      hasCompletedPurchase: true,
      profile: {
        create: {
          userType: UserType.NATURAL,
          email: "roberto.mendoza@freelance.com",
          phone: "+57 300 123 4567",
          address: "Carrera 15 #93-47",
          cityLegacy: "Bogotá",
          departmentLegacy: "Cundinamarca",
          fullName: "Roberto Carlos Mendoza Gutiérrez",
          documentType: DocumentType.CEDULA_CIUDADANIA,
          documentNumber: "12345678",
          taxRegime: TaxRegime.COMUN,
          rutNumber: "12345678-9",
        },
      },
      advisor: {
        create: {
          customId: await generateCustomId(UserRole.ASEX),
          advisorType: AdvisorType.EXTERNAL,
          specialization: ["Multi-región", "Consultoría Estratégica"],
          region: "Multi-región",
          territory: ["Bogotá", "Medellín", "Cali", "Barranquilla", "Cartagena"],
          commissionRate: 4.0,
          isActive: true,
          hireDate: new Date("2022-11-05"),
          performanceScore: 4.7,
        },
      },
    },
  });

  const advisor5 = await prisma.user.create({
    data: {
      email: "carolina.vargas@retail.com",
      name: "Carolina Vargas",
      password: advisorPasswordHash,
      role: UserRole.ASEX,
      customId: await generateCustomId(UserRole.ASEX),
      isActive: true,
      hasCompletedPurchase: true,
      profile: {
        create: {
          userType: UserType.NATURAL,
          email: "carolina.vargas@retail.com",
          phone: "+57 300 234 5678",
          address: "Carrera 50 #53-55",
          cityLegacy: "Medellín",
          departmentLegacy: "Antioquia",
          fullName: "Carolina Esperanza Vargas Jiménez",
          documentType: DocumentType.CEDULA_CIUDADANIA,
          documentNumber: "23456789",
          taxRegime: TaxRegime.COMUN,
          rutNumber: "23456789-0",
        },
      },
      advisor: {
        create: {
          customId: await generateCustomId(UserRole.ASEX),
          advisorType: AdvisorType.EXTERNAL,
          specialization: ["Retail", "POS Almacenes"],
          region: "Zona Norte",
          territory: ["Medellín", "Bucaramanga", "Pereira", "Manizales"],
          commissionRate: 3.5,
          isActive: true,
          hireDate: new Date("2023-02-28"),
          performanceScore: 4.5,
        },
      },
    },
  });

  // Administradores (2)
  // Hash de contraseña para administradores: "password123"
  const adminPasswordHash = await bcrypt.hash("password123", 10);

  const admin1 = await prisma.user.create({
    data: {
      email: "admin.general@amaxoft.com",
      name: "Admin General",
      password: adminPasswordHash,
      role: UserRole.ADM1,
      customId: await generateCustomId(UserRole.ADM1),
      isActive: true,
      hasCompletedPurchase: true, // Los administradores tienen acceso completo
      profile: {
        create: {
          userType: UserType.NATURAL,
          email: "admin.general@amaxoft.com",
          phone: "+57 300 345 6789",
          address: "Carrera 7 #32-16",
          cityLegacy: "Bogotá",
          departmentLegacy: "Cundinamarca",
          fullName: "Administrador General del Sistema",
          documentType: DocumentType.CEDULA_CIUDADANIA,
          documentNumber: "34567890",
          taxRegime: TaxRegime.COMUN,
          rutNumber: "34567890-1",
        },
      },
    },
  });

  const admin2 = await prisma.user.create({
    data: {
      email: "admin.comercial@amaxoft.com",
      name: "Admin Comercial",
      password: adminPasswordHash,
      role: UserRole.ADM2,
      customId: await generateCustomId(UserRole.ADM2),
      isActive: true,
      hasCompletedPurchase: true, // Los administradores tienen acceso completo
      profile: {
        create: {
          userType: UserType.NATURAL,
          email: "admin.comercial@amaxoft.com",
          phone: "+57 300 456 7890",
          address: "Carrera 7 #32-16",
          cityLegacy: "Bogotá",
          departmentLegacy: "Cundinamarca",
          fullName: "Administrador Comercial",
          documentType: DocumentType.CEDULA_CIUDADANIA,
          documentNumber: "45678901",
          taxRegime: TaxRegime.COMUN,
          rutNumber: "45678901-2",
        },
      },
    },
  });

  // Directivos (3)
  // Usar el mismo hash de contraseña para CEO
  const ceo1 = await prisma.user.create({
    data: {
      email: "director.general@amaxoft.com",
      name: "Director General",
      password: adminPasswordHash,
      role: UserRole.CEO1,
      customId: await generateCustomId(UserRole.CEO1),
      isActive: true,
      hasCompletedPurchase: true, // Los CEO tienen acceso completo
      profile: {
        create: {
          userType: UserType.NATURAL,
          email: "director.general@amaxoft.com",
          phone: "+57 300 567 8901",
          address: "Carrera 7 #32-16",
          cityLegacy: "Bogotá",
          departmentLegacy: "Cundinamarca",
          fullName: "Director General de Amaxoft",
          documentType: DocumentType.CEDULA_CIUDADANIA,
          documentNumber: "56789012",
          taxRegime: TaxRegime.COMUN,
          rutNumber: "56789012-3",
        },
      },
    },
  });

  const ceo2 = await prisma.user.create({
    data: {
      email: "director.financiero@amaxoft.com",
      name: "Director Financiero",
      password: adminPasswordHash,
      role: UserRole.CEO2,
      customId: await generateCustomId(UserRole.CEO2),
      isActive: true,
      hasCompletedPurchase: true, // Los CEO tienen acceso completo
      profile: {
        create: {
          userType: UserType.NATURAL,
          email: "director.financiero@amaxoft.com",
          phone: "+57 300 678 9012",
          address: "Carrera 7 #32-16",
          cityLegacy: "Bogotá",
          departmentLegacy: "Cundinamarca",
          fullName: "Director Financiero de Amaxoft",
          documentType: DocumentType.CEDULA_CIUDADANIA,
          documentNumber: "67890123",
          taxRegime: TaxRegime.COMUN,
          rutNumber: "67890123-4",
        },
      },
    },
  });

  const ceom = await prisma.user.create({
    data: {
      email: "gerente.general@amaxoft.com",
      name: "Gerente General",
      password: adminPasswordHash,
      role: UserRole.CEOM,
      customId: await generateCustomId(UserRole.CEOM),
      isActive: true,
      hasCompletedPurchase: true, // Los CEO tienen acceso completo
      profile: {
        create: {
          userType: UserType.NATURAL,
          email: "gerente.general@amaxoft.com",
          phone: "+57 300 789 0123",
          address: "Carrera 7 #32-16",
          cityLegacy: "Bogotá",
          departmentLegacy: "Cundinamarca",
          fullName: "Gerente General de Amaxoft",
          documentType: DocumentType.CEDULA_CIUDADANIA,
          documentNumber: "78901234",
          taxRegime: TaxRegime.COMUN,
          rutNumber: "78901234-5",
        },
      },
    },
  });

  // Crear historiales de membresías
  console.log("📊 Creando historiales de membresías...");
  const users = [user1, user2, user3, user4, user5, user6, user7];
  const memberships = [
    basicMembership,
    basicMembership,
    basicMembership,
    proMembership,
    proMembership,
    plusMembership,
    plusMembership,
  ];

  for (let i = 0; i < users.length; i++) {
    await prisma.membershipHistory.create({
      data: {
        userId: users[i].id,
        membershipId: memberships[i].id,
        startDate: new Date("2024-01-01"),
        endDate: new Date("2024-12-31"),
        price: memberships[i].price,
        status: MembershipStatus.ACTIVE,
        changeReason: "Membresía inicial",
        authorizedBy: admin1.id,
        authorizedAt: new Date("2024-01-01"),
      },
    });
  }

  // Crear códigos de descuento
  console.log("🎫 Creando códigos de descuento...");
  const discountCodes = await Promise.all([
    prisma.discountCode.create({
      data: {
        code: "BIENVENIDA2025",
        description: "Descuento de bienvenida para nuevos clientes",
        discountType: "PERCENTAGE",
        discountValue: 10,
        validFrom: new Date("2025-01-01"),
        validUntil: new Date("2025-03-31"),
        usageLimit: 100,
        timesUsed: 0,
        isActive: true,
        createdBy: admin1.id,
        authorizedBy: ceo2.id,
        authorizedAt: new Date("2024-12-15"),
        financialApproval: ceo2.id,
      },
    }),
    prisma.discountCode.create({
      data: {
        code: "FIDELIDAD15",
        description: "Descuento por fidelidad de clientes",
        discountType: "PERCENTAGE",
        discountValue: 15,
        validFrom: new Date("2025-01-01"),
        validUntil: new Date("2025-06-30"),
        usageLimit: 50,
        timesUsed: 0,
        isActive: true,
        createdBy: admin2.id,
        authorizedBy: ceo2.id,
        authorizedAt: new Date("2024-12-10"),
        financialApproval: ceo2.id,
      },
    }),
    prisma.discountCode.create({
      data: {
        code: "EMPRESA50K",
        description: "Descuento fijo para empresas grandes",
        discountType: "FIXED_AMOUNT",
        discountValue: 50000,
        validFrom: new Date("2025-01-01"),
        validUntil: new Date("2025-12-31"),
        usageLimit: 25,
        timesUsed: 0,
        isActive: true,
        createdBy: admin1.id,
        authorizedBy: ceo2.id,
        authorizedAt: new Date("2024-12-20"),
        financialApproval: ceo2.id,
      },
    }),
  ]);

  // Crear cotizaciones de ejemplo
  console.log("📋 Creando cotizaciones...");
  const quotations = await Promise.all([
    prisma.quotation.create({
      data: {
        userId: user1.id,
        membershipId: basicMembership.id,
        contractPlanId: contractPlans[2].id, // Plan 12 meses
        subtotal: 450000,
        membershipDiscount: 0,
        contractDiscount: 22500,
        totalDiscount: 22500,
        finalTotal: 427500,
        status: QuotationStatus.OPEN,
        validity: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        clientName: "Juan Carlos Pérez García",
        clientEmail: "juan.perez@email.com",
        clientPhone: "+57 300 123 4567",
        clientCompany: "Juan Pérez",
        consecutiveNumber: "COT-000001",
      },
    }),
    prisma.quotation.create({
      data: {
        userId: user4.id,
        membershipId: proMembership.id,
        contractPlanId: contractPlans[3].id, // Plan 24 meses
        subtotal: 600000,
        membershipDiscount: 30000,
        contractDiscount: 60000,
        totalDiscount: 90000,
        finalTotal: 510000,
        status: QuotationStatus.AUTHORIZED,
        validity: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        clientName: "Ana María Martínez Rodríguez",
        clientEmail: "ana.martinez@laterraza.com",
        clientPhone: "+57 300 456 7890",
        clientCompany: "Restaurante La Terraza S.A.S.",
        consecutiveNumber: "COT-000002",
        authorizedBy: admin1.id,
        authorizedAt: new Date("2024-12-20"),
      },
    }),
    prisma.quotation.create({
      data: {
        userId: user6.id,
        membershipId: plusMembership.id,
        contractPlanId: contractPlans[3].id, // Plan 24 meses
        subtotal: 800000,
        membershipDiscount: 80000,
        contractDiscount: 80000,
        totalDiscount: 160000,
        finalTotal: 640000,
        status: QuotationStatus.PAID,
        validity: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        clientName: "Laura Patricia Sánchez Vargas",
        clientEmail: "laura.sanchez@saludtotal.com",
        clientPhone: "+57 300 678 9012",
        clientCompany: "Cadena de Farmacias Salud Total S.A.S.",
        consecutiveNumber: "COT-000003",
        authorizedBy: admin1.id,
        authorizedAt: new Date("2024-12-18"),
        paidAt: new Date("2024-12-19"),
      },
    }),
  ]);

  // Crear items de cotización
  console.log("🛒 Creando items de cotización...");
  await prisma.quotationItem.createMany({
    data: [
      {
        quotationId: quotations[0].id,
        productId: products[0].id,
        quantity: 1,
        unitPrice: 300000,
        totalPrice: 300000,
      },
      {
        quotationId: quotations[0].id,
        productId: products[1].id,
        quantity: 1,
        unitPrice: 150000,
        totalPrice: 150000,
      },
      {
        quotationId: quotations[1].id,
        productId: products[3].id,
        quantity: 2,
        unitPrice: 200000,
        totalPrice: 400000,
      },
      {
        quotationId: quotations[1].id,
        productId: products[4].id,
        quantity: 1,
        unitPrice: 120000,
        totalPrice: 120000,
      },
      {
        quotationId: quotations[2].id,
        productId: products[2].id,
        quantity: 3,
        unitPrice: 180000,
        totalPrice: 540000,
      },
      {
        quotationId: quotations[2].id,
        productId: products[0].id,
        quantity: 1,
        unitPrice: 300000,
        totalPrice: 300000,
      },
    ],
  });

  // Crear Cuentas por Cobrar
  console.log("💰 Creando Cuentas por Cobrar...");
  const currentDate = new Date();
  const nextMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);

  await Promise.all([
    prisma.accountReceivable.create({
      data: {
        userId: user1.id,
        membershipId: basicMembership.id,
        amount: 600000,
        dueDate: nextMonth,
        status: CxCStatus.PENDING,
        generatedDate: new Date(),
        consecutiveNumber: "CXC-202501-000001",
      },
    }),
    prisma.accountReceivable.create({
      data: {
        userId: user4.id,
        membershipId: proMembership.id,
        amount: 960000,
        dueDate: nextMonth,
        status: CxCStatus.PENDING,
        generatedDate: new Date(),
        consecutiveNumber: "CXC-202501-000002",
      },
    }),
    prisma.accountReceivable.create({
      data: {
        userId: user6.id,
        membershipId: plusMembership.id,
        amount: 1200000,
        dueDate: nextMonth,
        status: CxCStatus.PAID,
        generatedDate: new Date(),
        paidDate: new Date("2024-12-19"),
        consecutiveNumber: "CXC-202501-000003",
      },
    }),
  ]);

  // Crear proyectos
  console.log("🚀 Creando proyectos...");
  const projects = await Promise.all([
    prisma.project.create({
      data: {
        userId: user4.id,
        quotationId: quotations[1].id,
        name: "Implementación POS Restaurante La Terraza",
        description: "Implementación completa del sistema POS para el restaurante",
        status: ProjectStatus.IN_PROGRESS,
        startDate: new Date("2024-12-20"),
        endDate: new Date("2025-01-20"),
      },
    }),
    prisma.project.create({
      data: {
        userId: user6.id,
        quotationId: quotations[2].id,
        name: "Implementación POS Farmacias Salud Total",
        description: "Implementación del sistema POS para la cadena de farmacias",
        status: ProjectStatus.PLANNING,
        startDate: new Date("2025-01-15"),
        endDate: new Date("2025-02-15"),
      },
    }),
  ]);

  // Crear hitos de proyecto
  console.log("🎯 Creando hitos de proyecto...");
  await prisma.projectMilestone.createMany({
    data: [
      {
        projectId: projects[0].id,
        name: "Análisis de Requerimientos",
        description: "Reunión inicial para definir requerimientos específicos",
        status: "COMPLETED",
        dueDate: new Date("2024-12-22"),
        completedAt: new Date("2024-12-22"),
      },
      {
        projectId: projects[0].id,
        name: "Configuración del Sistema",
        description: "Configuración inicial del POS según necesidades del restaurante",
        status: "IN_PROGRESS",
        dueDate: new Date("2025-01-05"),
      },
      {
        projectId: projects[0].id,
        name: "Capacitación del Personal",
        description: "Capacitación del personal en el uso del sistema",
        status: "PENDING",
        dueDate: new Date("2025-01-15"),
      },
      {
        projectId: projects[0].id,
        name: "Entrega Final",
        description: "Entrega del proyecto y firma de acta de entrega",
        status: "PENDING",
        dueDate: new Date("2025-01-20"),
      },
    ],
  });

  // Crear notificaciones
  console.log("🔔 Creando notificaciones...");
  await prisma.notification.createMany({
    data: [
      {
        userId: user1.id,
        type: NotificationType.QUOTATION_CREATED,
        title: "Cotización Creada",
        message: "Su cotización COT-000001 ha sido creada exitosamente",
        channel: NotificationChannel.EMAIL,
        sent: true,
        sentAt: new Date(),
      },
      {
        userId: user4.id,
        type: NotificationType.QUOTATION_APPROVED,
        title: "Cotización Aprobada",
        message: "Su cotización COT-000002 ha sido aprobada y está lista para pago",
        channel: NotificationChannel.EMAIL,
        sent: true,
        sentAt: new Date(),
      },
      {
        userId: user6.id,
        type: NotificationType.PAYMENT_RECEIVED,
        title: "Pago Confirmado",
        message: "Su pago ha sido confirmado. El proyecto será iniciado próximamente",
        channel: NotificationChannel.EMAIL,
        sent: true,
        sentAt: new Date(),
      },
      {
        userId: admin1.id,
        type: NotificationType.GENERAL,
        title: "Nueva Cotización",
        message: "Se ha creado una nueva cotización que requiere revisión",
        channel: NotificationChannel.IN_APP,
        sent: false,
      },
    ],
  });

  // Crear códigos de verificación
  console.log("🔐 Creando códigos de verificación...");
  await prisma.verificationCode.createMany({
    data: [
      {
        userId: user1.id,
        code: "123456",
        purpose: "quotation_authorization",
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutos
        used: false,
        sentVia: NotificationChannel.EMAIL,
        attempts: 0,
        maxAttempts: 3,
      },
      {
        userId: user4.id,
        code: "789012",
        purpose: "quotation_authorization",
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        used: true,
        sentVia: NotificationChannel.EMAIL,
        attempts: 1,
        maxAttempts: 3,
        verifiedAt: new Date("2024-12-20"),
      },
    ],
  });

  // Crear logs de auditoría
  console.log("📝 Creando logs de auditoría...");
  await prisma.auditLog.createMany({
    data: [
      {
        userId: admin1.id,
        action: "CREATE",
        entityType: "Quotation",
        entityId: quotations[0].id,
        newValue: { status: "OPEN", clientName: "Juan Carlos Pérez García" },
        ipAddress: "192.168.1.100",
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        timestamp: new Date(),
      },
      {
        userId: admin1.id,
        action: "UPDATE",
        entityType: "Quotation",
        entityId: quotations[1].id,
        oldValue: { status: "OPEN" },
        newValue: { status: "AUTHORIZED" },
        ipAddress: "192.168.1.100",
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        timestamp: new Date("2024-12-20"),
      },
      {
        userId: user6.id,
        action: "PAYMENT",
        entityType: "Quotation",
        entityId: quotations[2].id,
        newValue: { status: "PAID", paidAt: new Date("2024-12-19") },
        ipAddress: "192.168.1.105",
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        timestamp: new Date("2024-12-19"),
      },
    ],
  });

  console.log("✅ Seed completado exitosamente!");
  console.log(`📊 Resumen de datos creados:`);
  console.log(`   👥 Usuarios: 17 (3 USST, 2 USPR, 2 USPL, 3 ASIN, 2 ASEX, 2 ADM, 3 CEO)`);
  console.log(`   💎 Membresías: 3 (BÁSICA, PRO, PLUS)`);
  console.log(`   📅 Planes de contrato: 4`);
  console.log(`   🛍️ Productos: 6`);
  console.log(`   📋 Cotizaciones: 3`);
  console.log(`   🎫 Códigos de descuento: 3`);
  console.log(`   💰 Cuentas por cobrar: 3`);
  console.log(`   🚀 Proyectos: 2`);
  console.log(`   🔔 Notificaciones: 4`);
  console.log(`   📝 Logs de auditoría: 3`);
}

main()
  .catch((e) => {
    console.error("❌ Error durante el seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
