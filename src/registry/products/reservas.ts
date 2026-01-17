/**
 * Configuración del Producto: Sistema de Reservas
 *
 * Sistema de gestión de reservas para restaurantes, hoteles, etc.
 */

import type { ProductConfig } from "../types";

export const reservasConfig: ProductConfig = {
  id: "reservas",
  name: "Sistema de Reservas",
  description: "Gestión de reservas para restaurantes, hoteles y servicios",
  version: "1.0.0",
  schemaPath: "prisma/tenant-schemas/reservas.prisma",
  enabled: true,

  dashboard: {
    basePath: "/tenant/[tenantId]/reservas",
    menuItems: [
      {
        id: "home",
        label: "Inicio",
        icon: "Home",
        path: "/",
      },
      {
        id: "reservas",
        label: "Reservas",
        icon: "Calendar",
        path: "/reservas",
        children: [
          {
            id: "reservas-list",
            label: "Todas las Reservas",
            path: "/reservas",
          },
          {
            id: "reservas-calendar",
            label: "Calendario",
            path: "/reservas/calendario",
          },
          {
            id: "reservas-new",
            label: "Nueva Reserva",
            path: "/reservas/nueva",
          },
        ],
      },
      {
        id: "mesas",
        label: "Mesas/Espacios",
        icon: "Grid3x3",
        path: "/mesas",
      },
      {
        id: "clientes",
        label: "Clientes",
        icon: "Users",
        path: "/clientes",
      },
      {
        id: "horarios",
        label: "Horarios",
        icon: "Clock",
        path: "/horarios",
      },
      {
        id: "reportes",
        label: "Reportes",
        icon: "BarChart3",
        path: "/reportes",
      },
      {
        id: "configuracion",
        label: "Configuración",
        icon: "Settings",
        path: "/configuracion",
        permissions: ["admin"],
      },
    ],
    homeWidgets: [
      {
        id: "reservas-hoy",
        title: "Reservas de Hoy",
        component: () => import("@/components/tenant/widgets/ReservasHoyWidget"),
        size: "large",
      },
      {
        id: "ocupacion",
        title: "Ocupación",
        component: () => import("@/components/tenant/widgets/OcupacionWidget"),
        size: "medium",
      },
    ],
    theme: {
      primaryColor: "#059669",
      secondaryColor: "#6B7280",
      logo: "/logos/reservas.svg",
    },
  },

  features: [
    {
      id: "reservas-online",
      name: "Reservas Online",
      description: "Permite reservas desde la web",
      enabled: true,
    },
    {
      id: "confirmaciones-auto",
      name: "Confirmaciones Automáticas",
      description: "Envío automático de confirmaciones por email/SMS",
      enabled: true,
    },
    {
      id: "widget-integracion",
      name: "Widget de Integración",
      description: "Widget embebible para sitio web externo",
      enabled: true,
    },
    {
      id: "lista-espera",
      name: "Lista de Espera",
      description: "Gestión de lista de espera",
      enabled: false,
    },
  ],

  permissions: {
    allowedRoles: ["USST", "USPR", "USPL", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    customPermissions: {
      "reservas.create": {
        name: "Crear Reservas",
        description: "Puede crear nuevas reservas",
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
      "mesas.manage": {
        name: "Gestionar Mesas",
        description: "Puede crear/editar/eliminar mesas",
        defaultRoles: ["ADM1", "ADM2"],
      },
      "horarios.manage": {
        name: "Gestionar Horarios",
        description: "Puede modificar horarios de operación",
        defaultRoles: ["ADM2", "CEO1"],
      },
    },
  },

  metadata: {
    category: "hospitality",
    targetIndustry: ["restaurantes", "hoteles", "spas", "eventos"],
    requiredAddons: [],
  },
};
