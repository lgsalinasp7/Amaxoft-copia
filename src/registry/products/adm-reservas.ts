/**
 * Configuración del Producto: ADM Gestión de Reservas
 *
 * Sistema SaaS para gestión integral de reservas de mesas y eventos
 * para restaurantes. Incluye calendario, calculadora de platos,
 * carga histórica, analítica y gestión de staff.
 *
 * SKU: ADM-02
 * appType: adm-reservas
 */

import type { ProductConfig } from "../types";

export const admReservasConfig: ProductConfig = {
  id: "adm-reservas",
  name: "ADM Gestión de Reservas",
  description:
    "Sistema integral de gestión de reservas de mesas y eventos para restaurantes con análisis histórico y seguimiento comercial",
  version: "1.3.0",
  schemaPath: "prisma/tenant-schemas/adm-reservas.prisma",
  enabled: true,

  dashboard: {
    basePath: "/tenant/[tenantId]/",
    menuItems: [
      {
        id: "calendario",
        label: "Calendario",
        icon: "Calendar",
        path: "/",
      },
      {
        id: "reservas",
        label: "Nueva Reserva",
        icon: "CalendarPlus",
        path: "/reservas/nueva",
      },
      {
        id: "calculadora",
        label: "Calculadora de Platos",
        icon: "Calculator",
        path: "/calculadora-platos",
      },
      {
        id: "historica",
        label: "Carga Histórica",
        icon: "History",
        path: "/carga-historica",
        children: [
          {
            id: "historica-manual",
            label: "Carga Manual",
            path: "/carga-historica/manual",
          },
          {
            id: "historica-excel",
            label: "Importar desde Excel",
            path: "/carga-historica/excel",
          },
        ],
      },
      {
        id: "analitica",
        label: "Dashboard Analítico",
        icon: "BarChart3",
        path: "/analitica",
      },
      {
        id: "reportes",
        label: "Reportes",
        icon: "FileText",
        path: "/reportes",
      },
      {
        id: "staff",
        label: "Equipo de Atención",
        icon: "Users",
        path: "/staff",
      },
      {
        id: "motivos",
        label: "Motivos de Reserva",
        icon: "Tag",
        path: "/motivos",
      },
      {
        id: "menu-eventos",
        label: "Menú de Eventos",
        icon: "UtensilsCrossed",
        path: "/menu-eventos",
      },
      {
        id: "configuracion",
        label: "Configuración",
        icon: "Settings",
        path: "/configuracion",
        permissions: ["admin"],
      },
    ],
    // Widgets serán implementados en una fase posterior
    homeWidgets: [],
    theme: {
      primaryColor: "#7c3aed", // Violeta distintivo para reservas
      secondaryColor: "#6B7280",
      logo: "/logos/adm-reservas.svg",
    },
  },

  features: [
    {
      id: "calendario-reservas",
      name: "Calendario de Reservas",
      description: "Vista de calendario con reservas de mesas y eventos",
      enabled: true,
    },
    {
      id: "reservas-mesas",
      name: "Reservas de Mesas",
      description: "Gestión de reservas de mesas",
      enabled: true,
    },
    {
      id: "reservas-eventos",
      name: "Reservas de Eventos",
      description: "Gestión de eventos especiales (cumpleaños, empresariales, etc.)",
      enabled: true,
    },
    {
      id: "calculadora-platos",
      name: "Calculadora de Platos",
      description: "Diseño y costeo dinámico de platos para eventos",
      enabled: true,
    },
    {
      id: "carga-historica",
      name: "Carga Histórica",
      description: "Registro manual e importación Excel de reservas pasadas",
      enabled: true,
    },
    {
      id: "dashboard-analitico",
      name: "Dashboard Analítico",
      description: "KPIs y gráficos históricos de reservas",
      enabled: true,
    },
    {
      id: "gestion-staff",
      name: "Gestión de Staff",
      description: "Control de personal y estadísticas por miembro",
      enabled: true,
    },
    {
      id: "novedades-seguimiento",
      name: "Novedades y Seguimiento",
      description: "Registro de comentarios, avances y cambios",
      enabled: true,
    },
    {
      id: "evidencias",
      name: "Evidencias del Servicio",
      description: "Adjuntar imágenes y comentarios",
      enabled: true,
    },
    {
      id: "exportar-reportes",
      name: "Exportar Reportes",
      description: "Generación de reportes en PDF y Excel",
      enabled: true,
    },
    {
      id: "integracion-whatsapp",
      name: "Integración WhatsApp",
      description: "Integración futura con WhatsApp Business API",
      enabled: false,
      config: {
        provider: "whatsapp-business",
        status: "planned",
      },
    },
  ],

  permissions: {
    allowedRoles: ["USST", "USPR", "USPL", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    customPermissions: {
      // Reservas
      "reservas.create": {
        name: "Crear Reservas",
        description: "Puede crear nuevas reservas de mesas y eventos",
        defaultRoles: ["USST", "USPR", "USPL", "ADM1", "ADM2"],
      },
      "reservas.edit": {
        name: "Editar Reservas",
        description: "Puede editar reservas existentes",
        defaultRoles: ["USST", "USPR", "ADM1", "ADM2"],
      },
      "reservas.cancel": {
        name: "Cancelar Reservas",
        description: "Puede cancelar reservas",
        defaultRoles: ["ADM1", "ADM2", "CEO1"],
      },
      "reservas.close": {
        name: "Cerrar Reservas",
        description: "Puede cerrar reservas por terminación",
        defaultRoles: ["ADM1", "ADM2"],
      },
      // Estados
      "estados.change": {
        name: "Cambiar Estados",
        description: "Puede cambiar estados de reservas",
        defaultRoles: ["USST", "USPR", "ADM1", "ADM2"],
      },
      // Carga histórica
      "historica.manual": {
        name: "Carga Histórica Manual",
        description: "Puede registrar reservas históricas manualmente",
        defaultRoles: ["ADM1", "ADM2"],
      },
      "historica.excel": {
        name: "Importar desde Excel",
        description: "Puede importar reservas históricas desde Excel",
        defaultRoles: ["ADM2", "CEO1"],
      },
      // Calculadora de platos
      "calculadora.use": {
        name: "Usar Calculadora",
        description: "Puede usar la calculadora de platos",
        defaultRoles: ["USST", "USPR", "ADM1", "ADM2"],
      },
      "menu.save": {
        name: "Guardar en Menú",
        description: "Puede guardar platos calculados en el menú de eventos",
        defaultRoles: ["ADM1", "ADM2"],
      },
      // Staff
      "staff.manage": {
        name: "Gestionar Staff",
        description: "Puede crear/editar/eliminar miembros del staff",
        defaultRoles: ["ADM1", "ADM2"],
      },
      "staff.stats": {
        name: "Ver Estadísticas Staff",
        description: "Puede ver estadísticas por miembro del staff",
        defaultRoles: ["ADM1", "ADM2", "CEO1"],
      },
      // Motivos
      "motivos.manage": {
        name: "Gestionar Motivos",
        description: "Puede crear/editar/eliminar motivos de reserva",
        defaultRoles: ["ADM1", "ADM2"],
      },
      // Analítica y reportes
      "analitica.view": {
        name: "Ver Dashboard Analítico",
        description: "Puede ver el dashboard analítico histórico",
        defaultRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
      },
      "reportes.generate": {
        name: "Generar Reportes",
        description: "Puede generar reportes en PDF y Excel",
        defaultRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
      },
      // Configuración
      "config.manage": {
        name: "Gestionar Configuración",
        description: "Puede modificar configuración del sistema",
        defaultRoles: ["ADM2", "CEO1", "CEOM"],
      },
    },
  },

  metadata: {
    category: "hospitality",
    targetIndustry: ["restaurantes"],
    requiredAddons: [],
    sku: "ADM-02",
    createsTenant: true,
  },
};
