/**
 * Configuración del Producto: ADM Proyectos
 *
 * Sistema de gestión de proyectos CON metodologías ágiles (Scrum completo).
 * Enfocado en sprints, backlog, equipos y eventos Scrum.
 */

import type { ProductConfig } from "../types";

export const admProyectosConfig: ProductConfig = {
  id: "adm-proyectos",
  name: "ADM Proyectos",
  description: "Sistema de gestión de proyectos con metodologías ágiles (Scrum), sprints y backlog",
  version: "1.0.0",
  schemaPath: "prisma/tenant-schemas/adm-proyectos.prisma",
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
        id: "backlog",
        label: "Product Backlog",
        icon: "ListTodo",
        path: "/backlog",
        children: [
          {
            id: "backlog-list",
            label: "Backlog",
            path: "/backlog",
          },
          {
            id: "backlog-board",
            label: "Tablero Kanban",
            path: "/backlog/kanban",
          },
        ],
      },
      {
        id: "sprints",
        label: "Sprints",
        icon: "Timer",
        path: "/sprints",
        children: [
          {
            id: "sprint-actual",
            label: "Sprint Actual",
            path: "/sprints/actual",
          },
          {
            id: "sprints-list",
            label: "Todos los Sprints",
            path: "/sprints",
          },
          {
            id: "sprint-board",
            label: "Tablero Sprint",
            path: "/sprints/board",
          },
        ],
      },
      {
        id: "equipos",
        label: "Equipos",
        icon: "Users",
        path: "/equipos",
        children: [
          {
            id: "equipos-list",
            label: "Lista de Equipos",
            path: "/equipos",
          },
          {
            id: "miembros",
            label: "Miembros",
            path: "/equipos/miembros",
          },
          {
            id: "capacidad",
            label: "Capacidad",
            path: "/equipos/capacidad",
          },
        ],
      },
      {
        id: "eventos",
        label: "Eventos Scrum",
        icon: "Calendar",
        path: "/eventos",
        children: [
          {
            id: "eventos-list",
            label: "Calendario",
            path: "/eventos",
          },
          {
            id: "dailies",
            label: "Daily Scrum",
            path: "/eventos/dailies",
          },
          {
            id: "retrospectivas",
            label: "Retrospectivas",
            path: "/eventos/retrospectivas",
          },
        ],
      },
      {
        id: "impedimentos",
        label: "Impedimentos",
        icon: "AlertTriangle",
        path: "/impedimentos",
      },
      {
        id: "metricas",
        label: "Métricas",
        icon: "BarChart3",
        path: "/metricas",
        children: [
          {
            id: "velocity",
            label: "Velocidad",
            path: "/metricas/velocity",
          },
          {
            id: "burndown",
            label: "Burndown Chart",
            path: "/metricas/burndown",
          },
          {
            id: "valor-ganado",
            label: "Valor Ganado (EVM)",
            path: "/metricas/valor-ganado",
          },
          {
            id: "reportes",
            label: "Reportes",
            path: "/metricas/reportes",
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
        id: "proyectos-activos",
        title: "Proyectos Activos",
        component: () => import("@/modules/proyectos/components/widgets/ProyectosActivosWidget"),
        size: "large",
      },
      // TODO: Agregar widgets específicos de Scrum cuando se implementen:
      // - SprintActualWidget
      // - BurndownWidget
      // - VelocityWidget
      // - ImpedimentosActivosWidget
      // - ProximosEventosWidget
    ],
    theme: {
      primaryColor: "#059669",
      secondaryColor: "#4B5563",
      logo: "/logos/adm-proyectos.svg",
    },
  },

  features: [
    {
      id: "proyectos-scrum",
      name: "Proyectos Scrum",
      description: "Gestión de proyectos con metodología Scrum completa",
      enabled: true,
    },
    {
      id: "sprints",
      name: "Sprints",
      description: "Planificación y gestión de sprints",
      enabled: true,
    },
    {
      id: "product-backlog",
      name: "Product Backlog",
      description: "Gestión del product backlog con historias de usuario",
      enabled: true,
    },
    {
      id: "sprint-backlog",
      name: "Sprint Backlog",
      description: "Gestión del sprint backlog con tablero Kanban",
      enabled: true,
    },
    {
      id: "equipos-scrum",
      name: "Equipos Scrum",
      description: "Gestión de equipos con roles Scrum (PO, SM, Dev)",
      enabled: true,
    },
    {
      id: "eventos-scrum",
      name: "Eventos Scrum",
      description: "Planning, Daily, Review, Retrospective, Refinement",
      enabled: true,
    },
    {
      id: "impedimentos",
      name: "Gestión de Impedimentos",
      description: "Seguimiento y resolución de bloqueos",
      enabled: true,
    },
    {
      id: "valor-ganado",
      name: "Valor Ganado (EVM)",
      description: "Métricas de valor ganado para seguimiento de costos",
      enabled: true,
    },
    {
      id: "metricas-agiles",
      name: "Métricas Ágiles",
      description: "Velocidad, burndown, lead time, cycle time",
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
      "backlog.manage": {
        name: "Gestionar Backlog",
        description: "Puede crear y priorizar items del backlog (Product Owner)",
        defaultRoles: ["ADM1", "ADM2", "CEO1"],
      },
      "sprints.manage": {
        name: "Gestionar Sprints",
        description: "Puede crear, planificar y cerrar sprints (Scrum Master)",
        defaultRoles: ["ADM1", "ADM2"],
      },
      "equipos.manage": {
        name: "Gestionar Equipos",
        description: "Puede crear y modificar equipos y asignar miembros",
        defaultRoles: ["ADM1", "ADM2", "CEO1"],
      },
      "eventos.manage": {
        name: "Gestionar Eventos",
        description: "Puede programar y facilitar eventos Scrum",
        defaultRoles: ["ADM1", "ADM2"],
      },
      "impedimentos.manage": {
        name: "Gestionar Impedimentos",
        description: "Puede crear, asignar y resolver impedimentos",
        defaultRoles: ["ADM1", "ADM2"],
      },
      "metricas.view": {
        name: "Ver Métricas",
        description: "Puede ver métricas y reportes del proyecto",
        defaultRoles: ["USST", "USPR", "USPL", "ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
      },
      "config.manage": {
        name: "Gestionar Configuración",
        description: "Puede modificar configuración del sistema",
        defaultRoles: ["ADM2", "CEO1", "CEOM"],
      },
    },
  },

  metadata: {
    category: "gestion-proyectos-agil",
    targetIndustry: ["tecnologia", "software", "servicios", "consultoria"],
    requiredAddons: [],
    methodology: "scrum",
    includesScrum: true,
  },
};
