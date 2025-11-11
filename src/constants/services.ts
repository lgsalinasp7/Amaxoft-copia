import { ServiceCategory, ServiceItem } from "@/types/membership";

// Definición de servicios disponibles
export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: "soporte",
    name: "Soporte",
    description: "Consultas de soporte y asistencia continua para tu sistema",
    image: "/optimized/publicidad1_md.jpg",
    color: "#166099",
    icon: "Headphones",
    items: [
      {
        id: "soporte-001",
        name: "Consulta de Soporte",
        description: "Manejo/Activación de rutinas y procesos que el sistema brinda al usuario",
        price: 120000,
        pricingType: "PER_HOUR",
        minQuantity: 1,
        maxQuantity: 999,
        quantity: 1,
      },
      {
        id: "soporte-002",
        name: "Soporte Continuo",
        description:
          "Contrato de prestación de servicios con estructura pactada y valor mensual. Una visita o comunicación virtual semanal y seguimiento de ejecución de tareas o procesos",
        price: 520000,
        pricingType: "PER_MONTH",
      },
      {
        id: "soporte-003",
        name: "Montaje Tipo 1",
        description:
          "Se asesora y se entrega un plan paso a paso de lo que se debe hacer y se supervisa con reportes de tareas cumplidas",
        price: 520000,
        pricingType: "FIXED",
      },
      {
        id: "soporte-004",
        name: "Montaje Tipo 2",
        description:
          "Se asesora y se entrega un plan paso a paso de las tareas a realizar, se asesora en la ejecución de cada tarea. 2 visitas o comunicación virtual semanal",
        price: 820000,
        pricingType: "FIXED",
      },
      {
        id: "soporte-005",
        name: "Montaje Tipo 3",
        description:
          "Se planifica, se ejecuta y se controla con responsabilidad de ejecución y calidad de información digital por un miembro del equipo de AMAXOFT. Visita o comunicación diaria y una revisión semanal con reporte a gerencia",
        price: 1120000,
        pricingType: "FIXED",
      },
    ],
  },
  {
    id: "profesionales",
    name: "Servicios Profesionales",
    description: "Asesoría empresarial, contable, jurídica, tributaria y marketing",
    image: "/optimized/publicidad2_md.jpg",
    color: "#cc131c",
    icon: "Briefcase",
    items: [
      {
        id: "prof-001",
        name: "Asesoría Empresarial para Diagnóstico",
        description:
          "Una visita - Por cada hora (60 minutos). Contable, tributaria, jurídica y marketing-medios",
        price: 220000,
        pricingType: "PER_HOUR",
        minQuantity: 1,
        maxQuantity: 999,
        quantity: 1,
      },
      {
        id: "prof-002",
        name: "Asesoría Contable/Tributaria/Jurídica",
        description: "Una (1) visita semanal presencial o virtual",
        price: 2200000,
        pricingType: "PER_MONTH",
      },
      {
        id: "prof-003",
        name: "Análisis, Configuración y Estructuración de Proyectos",
        description:
          "Servicio de consultoría personalizada que incluye: análisis de necesidades, escucha activa de la épica e historia del proyecto, evaluación del estado actual, definición de alcance y objetivos. Este servicio permite solicitar ajustes personalizados a aplicaciones existentes, desarrollo a la medida para necesidades específicas, e implementación de procesos o modelos personalizados según los requerimientos de su empresa.",
        price: 0,
        pricingType: "FIXED",
      },
      {
        id: "prof-004",
        name: "Servicios Profesionales de Marketing - Medios y Estrategias",
        description: "Innovación e implementación",
        price: 0,
        pricingType: "FIXED",
      },
      {
        id: "prof-005",
        name: "Servicios Técnicos",
        description:
          "Instalaciones de herramientas y equipos, sistemas operacionales, sistemas de cámaras de vigilancia, redes y sistemas eléctricos complementarios. Visita diagnóstico (2 horas)",
        price: 280000,
        pricingType: "FIXED",
      },
    ],
  },
  {
    id: "capacitacion",
    name: "Servicios de Capacitación (Certificada)",
    description:
      "Capacitación certificada en sistemas AMAXOFT y entrenamiento en Metodologías Gerenciales de Proyectos TI(PMP, AGIL_SCRUM, Canva y Project de Microsoft).",
    image: "/optimized/CONTA1_md.jpg",
    color: "#3698d0",
    icon: "GraduationCap",
    items: [
      {
        id: "cap-001",
        name: "Sistema Contable AMAXOFT",
        description: "6 módulos de capacitación certificada",
        price: 500000,
        pricingType: "FIXED",
      },
      {
        id: "cap-002",
        name: "Sistemas POS AMAXOFT",
        description: "5 módulos de capacitación certificada",
        price: 600000,
        pricingType: "FIXED",
      },
      {
        id: "cap-003",
        name: "Sistema ADM AMAXOFT",
        description: "2 módulos de capacitación certificada",
        price: 300000,
        pricingType: "FIXED",
      },
      {
        id: "cap-004",
        name: "Análisis Contable - Financiero Gerencial",
        description: "2 módulos de capacitación certificada",
        price: 400000,
        pricingType: "FIXED",
      },
      {
        id: "cap-005",
        name: "PMP - Gerencia, Dirección y Administración de Proyectos",
        description: "4 módulos PMP de capacitación certificada",
        price: 800000,
        pricingType: "FIXED",
      },
      {
        id: "cap-006",
        name: "PMP ÁGIL - Product Owner, Scrum, Developed Team",
        description: "4 módulos PMP-ÁGIL de capacitación certificada",
        price: 900000,
        pricingType: "FIXED",
      },
    ],
  },
];

// Función helper para formatear precio según tipo
export const formatServicePrice = (service: ServiceItem): string => {
  // Si el precio es 0, indicar que requiere cotización personalizada
  if (service.price === 0) {
    return "Cotización personalizada";
  }

  switch (service.pricingType) {
    case "PER_HOUR":
      return `${service.price.toLocaleString("es-CO")} COP/hora`;
    case "PER_MONTH":
      return `${service.price.toLocaleString("es-CO")} COP/mes`;
    case "PER_MODULE":
      return `${service.price.toLocaleString("es-CO")} COP/módulo`;
    case "FIXED":
      // Todos los servicios FIXED muestran COP/Unidad
      return `${service.price.toLocaleString("es-CO")} COP/Unidad`;
    default:
      // Por defecto, también mostrar COP/Unidad
      return `${service.price.toLocaleString("es-CO")} COP/Unidad`;
  }
};
