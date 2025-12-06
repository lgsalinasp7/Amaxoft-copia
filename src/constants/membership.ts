import { MembershipPlan, ContractPlan, Product, ServiceItem } from "@/types/membership";

// Planes de membresía
export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: "basica",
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
    detailedSpecs: {
      title: "Membresía BÁSICA - Soporte Confiable y Económico",
      description: "Perfecta para quienes necesitan iniciar con un soporte confiable y económico.",
      features: [
        "Reunión virtual para creación del plan de montaje",
        "Asesoría virtual grupal (2 sesiones de control de montaje)",
        "Soporte técnico vía telefónica y WhatsApp",
        "Horario: Lunes a Viernes 8:00 AM - 12:00 PM y 2:00 PM - 5:00 PM",
      ],
      image: "",
      benefits: [
        "Implementación en 24 horas",
        "Capacitación básica incluida",
        "Soporte durante horario laboral",
        "VALOR ANUAL",
      ],
    },
  },
  {
    id: "pro",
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
    detailedSpecs: {
      title: "Membresía PRO - Ideal para Pymes con Mediano Volumen",
      description: "Ideal para Pymes con mediano volumen de información.",
      features: [
        "Asesoría virtual grupal (4 sesiones de control de montaje)",
        "Asesoría virtual personalizada (1 al mes, no acumulable)",
        "Descuento del 5% en compra de software y servicios",
        "Diseñada para empresas que requieren mayor acompañamiento y beneficios adicionales",
      ],
      image: "",
      benefits: [
        "Implementación express en 12 horas",
        "Capacitación avanzada personalizada",
        "Soporte prioritario 24/7",
        "VALOR ANUAL",
        "Descuento 5% en productos y servicios",
      ],
    },
  },
  {
    id: "plus",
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
    detailedSpecs: {
      title: "Membresía PLUS - Ideal para Pymes con Alto Volumen",
      description:
        "La mejor opción para empresas que necesitan un soporte más completo con ventajas exclusivas.",
      features: [
        "Incluye todo lo de la membresía PRO más:",
        "Asesoría virtual personalizada (2 al mes, no acumulables)",
        "Descuento del 10% en compra de software y servicios",
        "Transferencia de datos de Excel a base de datos (en montaje) gratis",
      ],
      image: "",
      benefits: [
        "Implementación VIP en 6 horas",
        "Capacitación ejecutiva personalizada",
        "Account Manager dedicado",
        "VALOR ANUAL",
        "Descuento 10% en productos y servicios",
      ],
    },
  },
];

// Planes de contrato
export const CONTRACT_PLANS: ContractPlan[] = [
  {
    id: "plan-3",
    name: "Plan 3 Meses",
    duration: 3,
    discount: 0,
    description: "Ideal para pruebas o proyectos cortos",
    isActive: true,
  },
  {
    id: "plan-6",
    name: "Plan 6 Meses",
    duration: 6,
    discount: 3,
    description: "Ahorro moderado con proyección media",
    isActive: true,
  },
  {
    id: "plan-12",
    name: "Plan 12 Meses",
    duration: 12,
    discount: 5,
    description: "Mejor relación costo-beneficio",
    isActive: true,
  },
  {
    id: "plan-24",
    name: "Plan 24 Meses",
    duration: 24,
    discount: 10,
    description: "Máximo ahorro y estabilidad a largo plazo",
    isActive: true,
  },
];

// Catálogo de productos - Orden reorganizado
export const PRODUCTS: Product[] = [
  // 1. ADM - Gestión Empresarial
  {
    id: "gestion-empresarial-adm",
    name: "Gestión Empresarial ADM",
    description: "Sistema integral de gestión administrativa empresarial",
    basePrice: 300000,
    category: "gestion-adm",
    features: [
      "Módulo de recursos humanos",
      "Gestión de inventarios",
      "Contabilidad integrada",
      "Reportes gerenciales",
      "Dashboard ejecutivo",
    ],
    isActive: true,
    image: "/optimized/adminProduct_md.webp",
    color: "from-amaxoft-blue-light to-amaxoft-blue",
    bgColor: "from-amaxoft-blue-light/20 to-amaxoft-blue/10",
    detailedSpecs: {
      title: "Gestión Empresarial ADM",
      description:
        "Sistema integral de gestión administrativa empresarial que centraliza todas las operaciones de la empresa en una sola plataforma.",
      features: [
        "Módulo de recursos humanos completo",
        "Gestión de inventarios avanzada",
        "Contabilidad integrada",
        "Reportes gerenciales personalizables",
        "Dashboard ejecutivo en tiempo real",
        "Gestión de proyectos",
        "Control de presupuestos",
        "Integración con sistemas externos",
      ],
      benefits: [
        "Centralización de información empresarial",
        "Mejora en la toma de decisiones",
        "Automatización de procesos administrativos",
        "Visibilidad completa del negocio",
        "Reducción de costos operativos",
        "Escalabilidad empresarial",
      ],
      image: "/optimized/adminProduct_md.webp",
    },
  },
  // 2. Amaxoft Contable Web
  {
    id: "sistema-contable",
    name: "Amaxoft Contable Web",
    description:
      "La evolución web de un software contable con más de 25 años de experiencia comprobada en empresas.",
    basePrice: 150000,
    category: "contable",
    features: [
      "Migración sin pérdida de datos y conocimiento informático",
      "Sencillez operativa para contadores y auxiliares contables",
      "Seguridad empresarial con AWS AMAZON",
      "Integración total con POS Almacén, Bar-Restaurante, Hostal y Comandero",
      "Sincronización automática con ADM Gestión Empresarial",
      "Contabilización automática en tiempo real",
      "Escalabilidad desde PYMEs hasta múltiples sucursales",
      "Acceso multiplataforma (PC, Tablet, Móvil)",
    ],
    isActive: true,
    image: "/optimized/contproduct_md.webp",
    color: "from-amaxoft-blue to-amaxoft-blue-light",
    bgColor: "from-amaxoft-blue/20 to-amaxoft-blue-light/10",
    detailedSpecs: {
      title: "Amaxoft Contable Web",
      description:
        "La evolución web de un software contable de Escritorio, con más de 25 años de experiencia comprobada en empresas. Manteniendo la robustez funcional de la versión de escritorio, proponemos una plataforma web moderna, simple de configurar y usar, diseñada para agilizar procesos contables, administrativos y comerciales.",
      features: [
        "Migración sin pérdida de datos y conocimiento informático",
        "Sencillez operativa para contadores y auxiliares contables",
        "Seguridad empresarial con AWS AMAZON",
        "Integración total con POS Almacén, Bar-Restaurante, Hostal y Comandero",
        "Sincronización automática con ADM Gestión Empresarial",
        "Contabilización automática en tiempo real",
        "Escalabilidad desde PYMEs hasta múltiples sucursales",
        "Acceso multiplataforma (PC, Tablet, Móvil)",
      ],
      benefits: [
        "25 años de experiencia comprobada en empresas",
        "Alta disponibilidad, seguridad y escalabilidad con AWS",
        "Portabilidad de datos para consulta en cualquier dispositivo",
        "Integración nativa con todos los módulos AMAXOFT",
        "Configuración sin soporte técnico intensivo",
        "Cumplimiento de estándares de calidad en seguridad",
      ],
      image: "/optimized/contproduct_md.webp",
    },
  },
  // 3. POS Almacén-Tiendas
  {
    id: "pos-almacen-tiendas",
    name: "POS Almacén-Tiendas",
    description: "Sistema de punto de venta para almacenes y tiendas minoristas",
    basePrice: 180000,
    category: "pos-almacen",
    features: [
      "Control de stock en tiempo real",
      "Códigos de barras",
      "Promociones y descuentos",
      "Clientes frecuentes",
      "Reportes de ventas",
    ],
    isActive: true,
    image: "/optimized/almacenProduct_md.webp",
    color: "from-amaxoft-red to-amaxoft-red-dark",
    bgColor: "from-amaxoft-red/20 to-amaxoft-red-dark/10",
    detailedSpecs: {
      title: "POS Almacén-Tiendas",
      description:
        "Sistema de punto de venta especializado para almacenes y tiendas minoristas con control total del inventario y ventas.",
      features: [
        "Control de stock en tiempo real",
        "Sistema de códigos de barras",
        "Promociones y descuentos automáticos",
        "Programa de clientes frecuentes",
        "Reportes de ventas detallados",
        "Gestión de proveedores",
        "Control de precios dinámico",
        "Integración con sistemas de inventario",
      ],
      benefits: [
        "Control preciso del inventario",
        "Reducción de pérdidas por robo",
        "Mejora en la rotación de productos",
        "Optimización de precios",
        "Fidelización de clientes",
        "Aumento en las ventas",
      ],
      image: "/optimized/almacenProduct_md.webp",
    },
  },
  // 4. POS Bar-Restaurante
  {
    id: "pos-bar-restaurante",
    name: "POS Bar-Restaurante",
    description: "Sistema de punto de venta especializado para bares y restaurantes",
    basePrice: 200000,
    category: "pos-restaurante",
    features: [
      "Gestión de mesas y comandas",
      "Control de inventario",
      "Reportes de ventas",
      "Integración con cocina",
      "Módulo de delivery",
    ],
    isActive: true,
    image: "/optimized/restProduct_md.webp",
    color: "from-amaxoft-red to-amaxoft-red-dark",
    bgColor: "from-amaxoft-red/20 to-amaxoft-red-dark/10",
    detailedSpecs: {
      title: "POS Bar-Restaurante",
      description:
        "Sistema de punto de venta especializado para bares y restaurantes con funcionalidades avanzadas para la gestión completa del negocio gastronómico.",
      features: [
        "Gestión de mesas y comandas",
        "Control de inventario en tiempo real",
        "Reportes de ventas detallados",
        "Integración con cocina",
        "Módulo de delivery integrado",
        "Gestión de personal y turnos",
        "Control de costos y márgenes",
        "Integración con sistemas de pago",
      ],
      benefits: [
        "Optimización del flujo de trabajo en cocina",
        "Control total del inventario",
        "Reportes en tiempo real",
        "Mejora en la experiencia del cliente",
        "Reducción de errores en pedidos",
        "Aumento en la eficiencia operativa",
      ],
      image: "/optimized/restProduct_md.webp",
    },
  },
  // 5. POS Comandero
  {
    id: "pos-comandero",
    name: "POS Comandero",
    description: "Sistema de comandas digitales para restaurantes",
    basePrice: 120000,
    category: "pos-comandero",
    features: [
      "Comandas digitales",
      "Comunicación cocina-sala",
      "Tiempos de preparación",
      "Estados de pedidos",
      "Reportes de productividad",
    ],
    isActive: true,
    image: "/optimized/ComanderoProduct_md.webp",
    color: "from-amaxoft-red to-amaxoft-red-dark",
    bgColor: "from-amaxoft-red/20 to-amaxoft-red-dark/10",
    detailedSpecs: {
      title: "POS Comandero",
      description:
        "Sistema de comandas digitales que revoluciona la comunicación entre cocina y sala en restaurantes.",
      features: [
        "Comandas digitales en tiempo real",
        "Comunicación directa cocina-sala",
        "Control de tiempos de preparación",
        "Estados de pedidos en vivo",
        "Reportes de productividad",
        "Gestión de menús dinámicos",
        "Control de ingredientes",
        "Integración con sistemas de pago",
      ],
      benefits: [
        "Eliminación de errores en pedidos",
        "Reducción de tiempos de espera",
        "Mejora en la comunicación",
        "Aumento en la productividad",
        "Mejor experiencia del cliente",
        "Control preciso de inventarios",
      ],
      image: "/optimized/ComanderoProduct_md.webp",
    },
  },
  // 6. POS Hostal-Hotel
  {
    id: "pos-hostal-hotel",
    name: "POS Hostal-Hotel",
    description: "Sistema especializado para hoteles y hostales",
    basePrice: 250000,
    category: "pos-hostal",
    features: [
      "Gestión de habitaciones",
      "Reservas online",
      "Check-in/Check-out",
      "Servicios adicionales",
      "Reportes de ocupación",
    ],
    isActive: true,
    image: "/optimized/hostalProduct_md.webp",
    color: "from-amaxoft-blue to-amaxoft-blue-light",
    bgColor: "from-amaxoft-blue/20 to-amaxoft-blue-light/10",
    detailedSpecs: {
      title: "POS Hostal-Hotel",
      description:
        "Sistema especializado para la gestión completa de hoteles y hostales, desde reservas hasta servicios adicionales.",
      features: [
        "Gestión completa de habitaciones",
        "Sistema de reservas online",
        "Check-in/Check-out automatizado",
        "Gestión de servicios adicionales",
        "Reportes de ocupación detallados",
        "Control de tarifas dinámicas",
        "Gestión de huéspedes",
        "Integración con sistemas de pago",
      ],
      benefits: [
        "Optimización de la ocupación",
        "Mejora en la experiencia del huésped",
        "Automatización de procesos",
        "Control de ingresos en tiempo real",
        "Reducción de errores manuales",
        "Aumento en la eficiencia operativa",
      ],
      image: "/optimized/hostalProduct_md.webp",
    },
  },
];

// Configuración de pestañas del modal
export const QUOTATION_TABS = [
  {
    id: "membership",
    label: "Membresía",
    icon: "💎",
    description: "Plan de membresía seleccionado",
  },
  {
    id: "contract",
    label: "Plan de Contrato",
    icon: "📅",
    description: "Duración y descuentos",
  },
  {
    id: "products",
    label: "Productos",
    icon: "🛍️",
    description: "Selecciona los productos",
  },
  {
    id: "quotation",
    label: "Cotización",
    icon: "📋",
    description: "Resumen y generación",
  },
] as const;

// Utilidades para cálculos
export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

export const calculateQuotationPricing = (
  products: Product[],
  membership: MembershipPlan,
  contractPlan: ContractPlan | null,
  services: ServiceItem[] = []
) => {
  const productSubtotal = products.reduce((sum, product) => sum + product.basePrice, 0);

  // Calcular subtotal de servicios
  const serviceSubtotal = services.reduce((sum, service) => {
    const quantity = service.quantity || 1;
    return sum + service.price * quantity;
  }, 0);

  const subtotal = productSubtotal + serviceSubtotal;

  // Descuento de membresía se aplica sobre la membresía, descuento del plan sobre productos + servicios
  const membershipDiscount = membership.price * (membership.discount / 100);
  const contractDiscount = contractPlan ? subtotal * (contractPlan.discount / 100) : 0;
  const totalDiscount = membershipDiscount + contractDiscount;
  // finalTotal es productos + servicios después de descuentos del plan (no incluye descuento de membresía)
  const finalTotal = subtotal - contractDiscount;

  // Calcular impuestos (IVA 19%) sobre membresía con descuento + productos + servicios con descuentos
  const taxRate = 0.19; // 19%
  const membershipWithDiscount = membership.price - membershipDiscount;
  const baseForTax = membershipWithDiscount + finalTotal; // Membresía con descuento + productos + servicios con descuentos del plan
  const taxes = baseForTax * taxRate;

  // Subtotal con impuestos (membresía + productos + servicios con descuentos + IVA)
  const subtotalWithTaxes = baseForTax + taxes;

  // Gran total (ya incluye membresía)
  const grandTotal = subtotalWithTaxes;

  return {
    subtotal,
    serviceSubtotal,
    productSubtotal,
    membershipDiscount,
    contractDiscount,
    totalDiscount,
    finalTotal,
    taxes,
    subtotalWithTaxes,
    grandTotal,
  };
};
