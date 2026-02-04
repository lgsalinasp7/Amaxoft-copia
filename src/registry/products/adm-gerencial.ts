/**
 * Configuración del Producto: ADM Gerencial
 *
 * Sistema de gestión de proyectos tradicional SIN metodologías ágiles.
 * Enfocado en órdenes de trabajo, actividades y proyectos simples.
 */

import type { ProductConfig } from "../types";

export const admGerencialConfig: ProductConfig = {
  id: "adm-gerencial",
  name: "ADM Gerencial",
  description: "Sistema de gestión de proyectos tradicional con órdenes de trabajo y actividades",
  version: "1.0.0",
  schemaPath: "prisma/tenant-schemas/adm-gerencial.prisma",
  enabled: true,

  dashboard: {
    basePath: "/tenant/[tenantId]/dashboard",
    menuItems: [
      {
        id: "home",
        label: "Inicio",
        icon: "Home",
        path: "/",
      },
      {
        id: "ordenes",
        label: "Órdenes de Trabajo",
        icon: "ClipboardList",
        path: "/ordenes-trabajo",
        children: [
          {
            id: "ordenes-list",
            label: "Lista de Órdenes",
            path: "/ordenes-trabajo",
          },
          {
            id: "ordenes-new",
            label: "Nueva Orden",
            path: "/ordenes-trabajo/nueva",
          },
          {
            id: "plantillas",
            label: "Plantillas",
            path: "/ordenes-trabajo/plantillas",
          },
        ],
      },
      {
        id: "proyectos",
        label: "Proyectos",
        icon: "FolderKanban",
        path: "/proyectos",
        children: [
          {
            id: "proyectos-list",
            label: "Lista de Proyectos",
            path: "/proyectos",
          },
          {
            id: "proyectos-new",
            label: "Nuevo Proyecto",
            path: "/proyectos/nuevo",
          },
        ],
      },
      {
        id: "recursos",
        label: "Recursos",
        icon: "Users",
        path: "/recursos",
        children: [
          {
            id: "equipo",
            label: "Equipo",
            path: "/recursos/equipo",
          },
          {
            id: "materiales",
            label: "Materiales",
            path: "/recursos/materiales",
          },
          {
            id: "horas",
            label: "Registro de Horas",
            path: "/recursos/horas",
          },
        ],
      },
      {
        id: "clientes",
        label: "Clientes",
        icon: "Building",
        path: "/clientes",
      },
      {
        id: "reportes",
        label: "Reportes",
        icon: "BarChart3",
        path: "/reportes",
        children: [
          {
            id: "reportes-ordenes",
            label: "Órdenes de Trabajo",
            path: "/reportes/ordenes",
          },
          {
            id: "reportes-proyectos",
            label: "Proyectos",
            path: "/reportes/proyectos",
          },
          {
            id: "reportes-recursos",
            label: "Recursos",
            path: "/reportes/recursos",
          },
        ],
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
        id: "ordenes-pendientes",
        title: "Órdenes Pendientes",
        component: () =>
          import("@/modules/ordenes-trabajo/components/widgets/OrdenesPendientesWidget"),
        size: "medium",
      },
      {
        id: "proyectos-activos",
        title: "Proyectos Activos",
        component: () => import("@/modules/proyectos/components/widgets/ProyectosActivosWidget"),
        size: "medium",
      },
    ],
    theme: {
      primaryColor: "#166099",
      secondaryColor: "#4B5563",
      logo: "/logos/adm-gerencial.svg",
    },
  },

  features: [
    {
      id: "ordenes-trabajo",
      name: "Órdenes de Trabajo",
      description: "Gestión completa de órdenes de trabajo con actividades y recursos",
      enabled: true,
    },
    {
      id: "proyectos-simples",
      name: "Proyectos Simples",
      description: "Gestión de proyectos basados en órdenes de trabajo (sin metodologías ágiles)",
      enabled: true,
    },
    {
      id: "recursos",
      name: "Gestión de Recursos",
      description: "Control de recursos humanos y materiales",
      enabled: true,
    },
    {
      id: "plantillas",
      name: "Plantillas de Órdenes",
      description: "Plantillas reutilizables para crear órdenes de trabajo",
      enabled: true,
    },
    {
      id: "registro-horas",
      name: "Registro de Horas",
      description: "Control de horas trabajadas por actividad",
      enabled: true,
    },
    {
      id: "actas-cierre",
      name: "Actas de Cierre",
      description: "Documentación de cierre de órdenes de trabajo",
      enabled: true,
    },
    {
      id: "lecciones-aprendidas",
      name: "Lecciones Aprendidas",
      description: "Registro de lecciones aprendidas por proyecto",
      enabled: true,
    },
  ],

  permissions: {
    allowedRoles: [
      "USST",
      "USPR",
      "USPL",
      "ASIN",
      "ASEX",
      "ADM1",
      "ADM2",
      "CEO1",
      "CEO2",
      "CEO3",
      "CEOM",
    ],
    customPermissions: {
      "ordenes.create": {
        name: "Crear Órdenes",
        description: "Puede crear nuevas órdenes de trabajo",
        defaultRoles: ["USST", "USPR", "USPL", "ADM1", "ADM2"],
      },
      "ordenes.edit": {
        name: "Editar Órdenes",
        description: "Puede editar órdenes existentes",
        defaultRoles: ["ADM1", "ADM2", "CEO1"],
      },
      "ordenes.delete": {
        name: "Eliminar Órdenes",
        description: "Puede eliminar órdenes",
        defaultRoles: ["ADM2", "CEO1"],
      },
      "proyectos.create": {
        name: "Crear Proyectos",
        description: "Puede crear nuevos proyectos",
        defaultRoles: ["ADM1", "ADM2", "CEO1"],
      },
      "proyectos.edit": {
        name: "Editar Proyectos",
        description: "Puede editar proyectos existentes",
        defaultRoles: ["ADM1", "ADM2", "CEO1"],
      },
      "recursos.manage": {
        name: "Gestionar Recursos",
        description: "Puede gestionar recursos humanos y materiales",
        defaultRoles: ["ADM1", "ADM2", "CEO1"],
      },
      "plantillas.manage": {
        name: "Gestionar Plantillas",
        description: "Puede crear y editar plantillas de órdenes",
        defaultRoles: ["ADM1", "ADM2"],
      },
      "reportes.view": {
        name: "Ver Reportes",
        description: "Puede ver reportes y estadísticas",
        defaultRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
      },
      "config.manage": {
        name: "Gestionar Configuración",
        description: "Puede modificar configuración del sistema",
        defaultRoles: ["ADM2", "CEO1", "CEOM"],
      },
    },
  },

  metadata: {
    category: "gestion-proyectos",
    targetIndustry: ["general", "servicios", "construccion", "manufactura"],
    requiredAddons: [],
    excludesScrum: true,
  },
};
