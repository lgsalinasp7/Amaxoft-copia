/**
 * Configuración del Producto: Gestión Empresarial ADM
 *
 * Sistema de gestión empresarial para tenants.
 *
 * @deprecated Este producto es LEGACY. Para nuevos tenants usar:
 * - "adm-gerencial" para proyectos sin metodologías ágiles
 * - "adm-proyectos" para proyectos con Scrum
 *
 * Se mantiene enabled: false para que no aparezca en la creación de nuevas empresas,
 * pero la configuración se preserva para los tenants existentes.
 */

import type { ProductConfig } from "../types";

export const gestionAdmConfig: ProductConfig = {
  id: "gestion-adm",
  name: "Gestión Empresarial ADM",
  description: "Sistema completo de gestión empresarial con órdenes de trabajo, proyectos y más",
  version: "1.0.0",
  schemaPath: "prisma/tenant-schemas/gestion-adm.prisma",
  enabled: false, // LEGACY: Deshabilitado para nuevas creaciones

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
        ],
      },
      {
        id: "proyectos",
        label: "Proyectos",
        icon: "FolderKanban",
        path: "/proyectos",
      },
      {
        id: "clientes",
        label: "Clientes",
        icon: "Users",
        path: "/clientes",
      },
      {
        id: "inventario",
        label: "Inventario",
        icon: "Package",
        path: "/inventario",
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
      logo: "/logos/gestion-adm.svg",
    },
  },

  features: [
    {
      id: "ordenes-trabajo",
      name: "Órdenes de Trabajo",
      description: "Gestión completa de órdenes de trabajo",
      enabled: true,
    },
    {
      id: "proyectos",
      name: "Proyectos",
      description: "Gestión de proyectos y tareas",
      enabled: true,
    },
    {
      id: "inventario",
      name: "Inventario",
      description: "Control de inventario",
      enabled: true,
    },
    {
      id: "facturacion",
      name: "Facturación Electrónica",
      description: "Integración con facturación electrónica DIAN",
      enabled: false,
      config: {
        provider: "siigo",
        testMode: true,
      },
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
    category: "erp",
    targetIndustry: ["general", "servicios", "manufactura"],
    requiredAddons: [],
  },
};
