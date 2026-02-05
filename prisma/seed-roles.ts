/**
 * Seed de Roles y Permisos Iniciales
 *
 * Este script inicializa los tipos de aplicación, roles y permisos predefinidos
 * para el sistema multi-tenant de Amaxoft.
 *
 * Ejecutar con: npx ts-node prisma/seed-roles.ts
 * O agregarlo al seed principal de Prisma
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// ============================================
// PERMISOS PREDEFINIDOS POR APP TYPE
// ============================================

interface PredefinedPermission {
  code: string;
  name: string;
  description: string;
  module: string;
}

const PREDEFINED_PERMISSIONS: Record<string, PredefinedPermission[]> = {
  "adm-gerencial": [
    // Órdenes de Trabajo
    {
      code: "ordenes.ver",
      name: "Ver Órdenes",
      description: "Ver lista de órdenes de trabajo",
      module: "ordenes",
    },
    {
      code: "ordenes.crear",
      name: "Crear Órdenes",
      description: "Crear nuevas órdenes de trabajo",
      module: "ordenes",
    },
    {
      code: "ordenes.editar",
      name: "Editar Órdenes",
      description: "Editar órdenes existentes",
      module: "ordenes",
    },
    {
      code: "ordenes.eliminar",
      name: "Eliminar Órdenes",
      description: "Eliminar órdenes de trabajo",
      module: "ordenes",
    },
    {
      code: "ordenes.cerrar",
      name: "Cerrar Órdenes",
      description: "Cerrar órdenes de trabajo",
      module: "ordenes",
    },
    // Actividades
    {
      code: "actividades.ver",
      name: "Ver Actividades",
      description: "Ver actividades de órdenes",
      module: "actividades",
    },
    {
      code: "actividades.crear",
      name: "Crear Actividades",
      description: "Crear nuevas actividades",
      module: "actividades",
    },
    {
      code: "actividades.editar",
      name: "Editar Actividades",
      description: "Editar actividades existentes",
      module: "actividades",
    },
    {
      code: "actividades.asignar",
      name: "Asignar Actividades",
      description: "Asignar actividades a usuarios",
      module: "actividades",
    },
    // Proyectos
    {
      code: "proyectos.ver",
      name: "Ver Proyectos",
      description: "Ver lista de proyectos",
      module: "proyectos",
    },
    {
      code: "proyectos.crear",
      name: "Crear Proyectos",
      description: "Crear nuevos proyectos",
      module: "proyectos",
    },
    {
      code: "proyectos.editar",
      name: "Editar Proyectos",
      description: "Editar proyectos existentes",
      module: "proyectos",
    },
    {
      code: "proyectos.eliminar",
      name: "Eliminar Proyectos",
      description: "Eliminar proyectos",
      module: "proyectos",
    },
    // Recursos
    {
      code: "recursos.ver",
      name: "Ver Recursos",
      description: "Ver recursos del sistema",
      module: "recursos",
    },
    {
      code: "recursos.equipo.ver",
      name: "Ver Equipo",
      description: "Ver lista de miembros del equipo",
      module: "recursos",
    },
    {
      code: "recursos.equipo.editar",
      name: "Gestionar Equipo",
      description: "Crear y editar miembros del equipo",
      module: "recursos",
    },
    {
      code: "recursos.materiales.ver",
      name: "Ver Materiales",
      description: "Ver inventario de materiales",
      module: "recursos",
    },
    {
      code: "recursos.materiales.editar",
      name: "Gestionar Materiales",
      description: "Crear y editar materiales",
      module: "recursos",
    },
    {
      code: "recursos.horas.ver",
      name: "Ver Registro de Horas",
      description: "Ver registro de horas trabajadas",
      module: "recursos",
    },
    {
      code: "recursos.horas.crear",
      name: "Registrar Horas",
      description: "Registrar horas trabajadas",
      module: "recursos",
    },
    // Plantillas
    {
      code: "plantillas.ver",
      name: "Ver Plantillas",
      description: "Ver plantillas de órdenes",
      module: "plantillas",
    },
    {
      code: "plantillas.crear",
      name: "Crear Plantillas",
      description: "Crear nuevas plantillas",
      module: "plantillas",
    },
    {
      code: "plantillas.editar",
      name: "Editar Plantillas",
      description: "Editar plantillas existentes",
      module: "plantillas",
    },
    {
      code: "plantillas.eliminar",
      name: "Eliminar Plantillas",
      description: "Eliminar plantillas",
      module: "plantillas",
    },
    // Clientes
    {
      code: "clientes.ver",
      name: "Ver Clientes",
      description: "Ver lista de clientes",
      module: "clientes",
    },
    {
      code: "clientes.crear",
      name: "Crear Clientes",
      description: "Crear nuevos clientes",
      module: "clientes",
    },
    {
      code: "clientes.editar",
      name: "Editar Clientes",
      description: "Editar información de clientes",
      module: "clientes",
    },
    {
      code: "clientes.eliminar",
      name: "Eliminar Clientes",
      description: "Eliminar clientes",
      module: "clientes",
    },
    // Reportes
    {
      code: "reportes.ver",
      name: "Ver Reportes",
      description: "Ver reportes y estadísticas",
      module: "reportes",
    },
    {
      code: "reportes.exportar",
      name: "Exportar Reportes",
      description: "Exportar reportes a Excel/PDF",
      module: "reportes",
    },
    // Usuarios
    {
      code: "usuarios.ver",
      name: "Ver Usuarios",
      description: "Ver lista de usuarios",
      module: "usuarios",
    },
    {
      code: "usuarios.invitar",
      name: "Invitar Usuarios",
      description: "Invitar nuevos usuarios",
      module: "usuarios",
    },
    {
      code: "usuarios.editar",
      name: "Editar Usuarios",
      description: "Editar información de usuarios",
      module: "usuarios",
    },
    {
      code: "usuarios.revocar",
      name: "Revocar Acceso",
      description: "Revocar acceso de usuarios",
      module: "usuarios",
    },
    // Configuración
    {
      code: "configuracion.ver",
      name: "Ver Configuración",
      description: "Ver configuración del sistema",
      module: "configuracion",
    },
    {
      code: "configuracion.editar",
      name: "Editar Configuración",
      description: "Modificar configuración del sistema",
      module: "configuracion",
    },
  ],
  "adm-proyectos": [
    // Proyectos
    {
      code: "proyectos.ver",
      name: "Ver Proyectos",
      description: "Ver lista de proyectos",
      module: "proyectos",
    },
    {
      code: "proyectos.crear",
      name: "Crear Proyectos",
      description: "Crear nuevos proyectos",
      module: "proyectos",
    },
    {
      code: "proyectos.editar",
      name: "Editar Proyectos",
      description: "Editar proyectos existentes",
      module: "proyectos",
    },
    {
      code: "proyectos.eliminar",
      name: "Eliminar Proyectos",
      description: "Eliminar proyectos",
      module: "proyectos",
    },
    // Backlog
    {
      code: "backlog.ver",
      name: "Ver Backlog",
      description: "Ver product backlog",
      module: "backlog",
    },
    {
      code: "backlog.crear",
      name: "Crear Items Backlog",
      description: "Crear historias de usuario",
      module: "backlog",
    },
    {
      code: "backlog.editar",
      name: "Editar Backlog",
      description: "Editar y priorizar items del backlog",
      module: "backlog",
    },
    {
      code: "backlog.eliminar",
      name: "Eliminar Items Backlog",
      description: "Eliminar items del backlog",
      module: "backlog",
    },
    // Sprints
    {
      code: "sprints.ver",
      name: "Ver Sprints",
      description: "Ver lista de sprints",
      module: "sprints",
    },
    {
      code: "sprints.crear",
      name: "Crear Sprints",
      description: "Crear nuevos sprints",
      module: "sprints",
    },
    {
      code: "sprints.editar",
      name: "Editar Sprints",
      description: "Editar sprints existentes",
      module: "sprints",
    },
    {
      code: "sprints.cerrar",
      name: "Cerrar Sprints",
      description: "Cerrar sprints completados",
      module: "sprints",
    },
    // Equipos
    {
      code: "equipos.ver",
      name: "Ver Equipos",
      description: "Ver lista de equipos",
      module: "equipos",
    },
    {
      code: "equipos.crear",
      name: "Crear Equipos",
      description: "Crear nuevos equipos",
      module: "equipos",
    },
    {
      code: "equipos.editar",
      name: "Editar Equipos",
      description: "Editar equipos y asignar miembros",
      module: "equipos",
    },
    // Eventos Scrum
    {
      code: "eventos.ver",
      name: "Ver Eventos",
      description: "Ver calendario de eventos Scrum",
      module: "eventos",
    },
    {
      code: "eventos.crear",
      name: "Crear Eventos",
      description: "Programar eventos Scrum",
      module: "eventos",
    },
    {
      code: "eventos.editar",
      name: "Editar Eventos",
      description: "Modificar eventos Scrum",
      module: "eventos",
    },
    // Impedimentos
    {
      code: "impedimentos.ver",
      name: "Ver Impedimentos",
      description: "Ver lista de impedimentos",
      module: "impedimentos",
    },
    {
      code: "impedimentos.crear",
      name: "Crear Impedimentos",
      description: "Reportar nuevos impedimentos",
      module: "impedimentos",
    },
    {
      code: "impedimentos.editar",
      name: "Gestionar Impedimentos",
      description: "Resolver y asignar impedimentos",
      module: "impedimentos",
    },
    // Métricas
    {
      code: "metricas.ver",
      name: "Ver Métricas",
      description: "Ver métricas y gráficos",
      module: "metricas",
    },
    {
      code: "metricas.exportar",
      name: "Exportar Métricas",
      description: "Exportar reportes de métricas",
      module: "metricas",
    },
    // Usuarios
    {
      code: "usuarios.ver",
      name: "Ver Usuarios",
      description: "Ver lista de usuarios",
      module: "usuarios",
    },
    {
      code: "usuarios.invitar",
      name: "Invitar Usuarios",
      description: "Invitar nuevos usuarios",
      module: "usuarios",
    },
    {
      code: "usuarios.editar",
      name: "Editar Usuarios",
      description: "Editar información de usuarios",
      module: "usuarios",
    },
    {
      code: "usuarios.revocar",
      name: "Revocar Acceso",
      description: "Revocar acceso de usuarios",
      module: "usuarios",
    },
    // Configuración
    {
      code: "configuracion.ver",
      name: "Ver Configuración",
      description: "Ver configuración del sistema",
      module: "configuracion",
    },
    {
      code: "configuracion.editar",
      name: "Editar Configuración",
      description: "Modificar configuración del sistema",
      module: "configuracion",
    },
  ],
  "adm-reservas": [
    // Reservas
    {
      code: "reservas.ver",
      name: "Ver Reservas",
      description: "Ver lista de reservas",
      module: "reservas",
    },
    {
      code: "reservas.crear",
      name: "Crear Reservas",
      description: "Crear nuevas reservas",
      module: "reservas",
    },
    {
      code: "reservas.editar",
      name: "Editar Reservas",
      description: "Editar reservas existentes",
      module: "reservas",
    },
    {
      code: "reservas.cancelar",
      name: "Cancelar Reservas",
      description: "Cancelar reservas",
      module: "reservas",
    },
    {
      code: "reservas.confirmar",
      name: "Confirmar Reservas",
      description: "Confirmar reservas",
      module: "reservas",
    },
    // Calendario
    {
      code: "calendario.ver",
      name: "Ver Calendario",
      description: "Ver calendario de reservas",
      module: "calendario",
    },
    {
      code: "calendario.editar",
      name: "Editar Calendario",
      description: "Modificar horarios y disponibilidad",
      module: "calendario",
    },
    // Clientes
    {
      code: "clientes.ver",
      name: "Ver Clientes",
      description: "Ver lista de clientes",
      module: "clientes",
    },
    {
      code: "clientes.crear",
      name: "Crear Clientes",
      description: "Crear nuevos clientes",
      module: "clientes",
    },
    {
      code: "clientes.editar",
      name: "Editar Clientes",
      description: "Editar información de clientes",
      module: "clientes",
    },
    // Reportes
    {
      code: "reportes.ver",
      name: "Ver Reportes",
      description: "Ver reportes y analítica",
      module: "reportes",
    },
    {
      code: "reportes.exportar",
      name: "Exportar Reportes",
      description: "Exportar reportes a Excel/PDF",
      module: "reportes",
    },
    // Calculadora
    {
      code: "calculadora.ver",
      name: "Ver Calculadora",
      description: "Ver calculadora de platos",
      module: "calculadora",
    },
    {
      code: "calculadora.usar",
      name: "Usar Calculadora",
      description: "Crear cálculos de platos",
      module: "calculadora",
    },
    // Usuarios
    {
      code: "usuarios.ver",
      name: "Ver Usuarios",
      description: "Ver lista de usuarios",
      module: "usuarios",
    },
    {
      code: "usuarios.invitar",
      name: "Invitar Usuarios",
      description: "Invitar nuevos usuarios",
      module: "usuarios",
    },
    {
      code: "usuarios.editar",
      name: "Editar Usuarios",
      description: "Editar información de usuarios",
      module: "usuarios",
    },
    {
      code: "usuarios.revocar",
      name: "Revocar Acceso",
      description: "Revocar acceso de usuarios",
      module: "usuarios",
    },
    // Carga Histórica
    {
      code: "historica.manual",
      name: "Carga Histórica Manual",
      description: "Registrar reservas históricas manualmente",
      module: "historica",
    },
    {
      code: "historica.excel",
      name: "Importar desde Excel",
      description: "Importar reservas históricas desde Excel",
      module: "historica",
    },
    // Staff
    {
      code: "staff.ver",
      name: "Ver Staff",
      description: "Ver lista de miembros del staff",
      module: "staff",
    },
    {
      code: "staff.crear",
      name: "Crear Staff",
      description: "Crear nuevos miembros del staff",
      module: "staff",
    },
    {
      code: "staff.editar",
      name: "Editar Staff",
      description: "Editar información del staff",
      module: "staff",
    },
    {
      code: "staff.estadisticas",
      name: "Ver Estadísticas Staff",
      description: "Ver estadísticas por miembro del staff",
      module: "staff",
    },
    // Motivos
    {
      code: "motivos.ver",
      name: "Ver Motivos",
      description: "Ver motivos de reserva",
      module: "motivos",
    },
    {
      code: "motivos.crear",
      name: "Crear Motivos",
      description: "Crear nuevos motivos de reserva",
      module: "motivos",
    },
    {
      code: "motivos.editar",
      name: "Editar Motivos",
      description: "Editar motivos de reserva",
      module: "motivos",
    },
    // Menú de Eventos
    {
      code: "menu.ver",
      name: "Ver Menú de Eventos",
      description: "Ver menús de eventos guardados",
      module: "menu",
    },
    {
      code: "menu.crear",
      name: "Crear Menú",
      description: "Crear nuevos menús de eventos",
      module: "menu",
    },
    {
      code: "menu.editar",
      name: "Editar Menú",
      description: "Editar menús de eventos",
      module: "menu",
    },
    // Novedades
    {
      code: "novedades.ver",
      name: "Ver Novedades",
      description: "Ver novedades y seguimiento de reservas",
      module: "novedades",
    },
    {
      code: "novedades.crear",
      name: "Crear Novedades",
      description: "Agregar novedades a reservas",
      module: "novedades",
    },
    // Evidencias
    {
      code: "evidencias.ver",
      name: "Ver Evidencias",
      description: "Ver evidencias del servicio",
      module: "evidencias",
    },
    {
      code: "evidencias.subir",
      name: "Subir Evidencias",
      description: "Subir evidencias del servicio",
      module: "evidencias",
    },
    // Analítica
    {
      code: "analitica.ver",
      name: "Ver Dashboard Analítico",
      description: "Ver dashboard analítico histórico",
      module: "analitica",
    },
    // Productos para Calculadora
    {
      code: "productos.ver",
      name: "Ver Productos",
      description: "Ver productos/ingredientes para calculadora",
      module: "productos",
    },
    {
      code: "productos.crear",
      name: "Crear Productos",
      description: "Crear productos para calculadora",
      module: "productos",
    },
    {
      code: "productos.editar",
      name: "Editar Productos",
      description: "Editar productos para calculadora",
      module: "productos",
    },
    // Configuración
    {
      code: "configuracion.ver",
      name: "Ver Configuración",
      description: "Ver configuración del sistema",
      module: "configuracion",
    },
    {
      code: "configuracion.editar",
      name: "Editar Configuración",
      description: "Modificar configuración del sistema",
      module: "configuracion",
    },
  ],
};

// ============================================
// ROLES PREDEFINIDOS POR APP TYPE
// ============================================

interface PredefinedRole {
  name: string;
  displayName: string;
  description: string;
  level: number;
  isDefault: boolean;
  isSystem: boolean;
  permissions: string[]; // códigos de permisos, "*" para todos
}

const PREDEFINED_ROLES: Record<string, PredefinedRole[]> = {
  "adm-gerencial": [
    {
      name: "PROPIETARIO",
      displayName: "Propietario",
      description: "Dueño del tenant con acceso total",
      level: 100,
      isDefault: false,
      isSystem: true,
      permissions: ["*"],
    },
    {
      name: "ADMIN",
      displayName: "Administrador",
      description: "Administrador con acceso completo",
      level: 90,
      isDefault: false,
      isSystem: false,
      permissions: [
        "ordenes.ver",
        "ordenes.crear",
        "ordenes.editar",
        "ordenes.eliminar",
        "ordenes.cerrar",
        "actividades.ver",
        "actividades.crear",
        "actividades.editar",
        "actividades.asignar",
        "proyectos.ver",
        "proyectos.crear",
        "proyectos.editar",
        "proyectos.eliminar",
        "recursos.ver",
        "recursos.equipo.ver",
        "recursos.equipo.editar",
        "recursos.materiales.ver",
        "recursos.materiales.editar",
        "recursos.horas.ver",
        "recursos.horas.crear",
        "plantillas.ver",
        "plantillas.crear",
        "plantillas.editar",
        "plantillas.eliminar",
        "clientes.ver",
        "clientes.crear",
        "clientes.editar",
        "clientes.eliminar",
        "reportes.ver",
        "reportes.exportar",
        "usuarios.ver",
        "usuarios.invitar",
        "usuarios.editar",
        "usuarios.revocar",
        "configuracion.ver",
        "configuracion.editar",
      ],
    },
    {
      name: "SUPERVISOR",
      displayName: "Supervisor",
      description: "Supervisor de equipos y proyectos",
      level: 50,
      isDefault: false,
      isSystem: false,
      permissions: [
        "ordenes.ver",
        "ordenes.crear",
        "ordenes.editar",
        "ordenes.cerrar",
        "actividades.ver",
        "actividades.crear",
        "actividades.editar",
        "actividades.asignar",
        "proyectos.ver",
        "proyectos.crear",
        "proyectos.editar",
        "recursos.ver",
        "recursos.equipo.ver",
        "recursos.equipo.editar",
        "recursos.materiales.ver",
        "recursos.materiales.editar",
        "recursos.horas.ver",
        "recursos.horas.crear",
        "plantillas.ver",
        "plantillas.crear",
        "plantillas.editar",
        "clientes.ver",
        "clientes.crear",
        "clientes.editar",
        "reportes.ver",
        "usuarios.ver",
      ],
    },
    {
      name: "COLABORADOR",
      displayName: "Colaborador",
      description: "Usuario básico con acceso limitado",
      level: 10,
      isDefault: true,
      isSystem: false,
      permissions: [
        "ordenes.ver",
        "actividades.ver",
        "actividades.editar",
        "proyectos.ver",
        "recursos.horas.crear",
        "reportes.ver",
      ],
    },
    {
      name: "VISUALIZADOR",
      displayName: "Visualizador",
      description: "Solo puede ver información",
      level: 1,
      isDefault: false,
      isSystem: false,
      permissions: ["ordenes.ver", "actividades.ver", "proyectos.ver", "reportes.ver"],
    },
  ],
  "adm-proyectos": [
    {
      name: "PROPIETARIO",
      displayName: "Propietario",
      description: "Dueño del tenant con acceso total",
      level: 100,
      isDefault: false,
      isSystem: true,
      permissions: ["*"],
    },
    {
      name: "ADMIN",
      displayName: "Administrador",
      description: "Administrador con acceso completo",
      level: 90,
      isDefault: false,
      isSystem: false,
      permissions: [
        "proyectos.ver",
        "proyectos.crear",
        "proyectos.editar",
        "proyectos.eliminar",
        "backlog.ver",
        "backlog.crear",
        "backlog.editar",
        "backlog.eliminar",
        "sprints.ver",
        "sprints.crear",
        "sprints.editar",
        "sprints.cerrar",
        "equipos.ver",
        "equipos.crear",
        "equipos.editar",
        "eventos.ver",
        "eventos.crear",
        "eventos.editar",
        "impedimentos.ver",
        "impedimentos.crear",
        "impedimentos.editar",
        "metricas.ver",
        "metricas.exportar",
        "usuarios.ver",
        "usuarios.invitar",
        "usuarios.editar",
        "usuarios.revocar",
        "configuracion.ver",
        "configuracion.editar",
      ],
    },
    {
      name: "SCRUM_MASTER",
      displayName: "Scrum Master",
      description: "Facilitador de procesos Scrum",
      level: 70,
      isDefault: false,
      isSystem: false,
      permissions: [
        "proyectos.ver",
        "sprints.ver",
        "sprints.crear",
        "sprints.editar",
        "sprints.cerrar",
        "backlog.ver",
        "equipos.ver",
        "equipos.editar",
        "eventos.ver",
        "eventos.crear",
        "eventos.editar",
        "impedimentos.ver",
        "impedimentos.crear",
        "impedimentos.editar",
        "metricas.ver",
        "usuarios.ver",
      ],
    },
    {
      name: "PRODUCT_OWNER",
      displayName: "Product Owner",
      description: "Responsable del producto y backlog",
      level: 60,
      isDefault: false,
      isSystem: false,
      permissions: [
        "proyectos.ver",
        "proyectos.crear",
        "proyectos.editar",
        "backlog.ver",
        "backlog.crear",
        "backlog.editar",
        "backlog.eliminar",
        "sprints.ver",
        "equipos.ver",
        "eventos.ver",
        "metricas.ver",
        "metricas.exportar",
        "usuarios.ver",
      ],
    },
    {
      name: "DEVELOPER",
      displayName: "Desarrollador",
      description: "Miembro del equipo de desarrollo",
      level: 20,
      isDefault: false,
      isSystem: false,
      permissions: [
        "proyectos.ver",
        "backlog.ver",
        "sprints.ver",
        "equipos.ver",
        "eventos.ver",
        "impedimentos.ver",
        "impedimentos.crear",
        "metricas.ver",
      ],
    },
    {
      name: "COLABORADOR",
      displayName: "Colaborador",
      description: "Usuario básico con acceso limitado",
      level: 10,
      isDefault: true,
      isSystem: false,
      permissions: ["proyectos.ver", "backlog.ver", "sprints.ver", "metricas.ver"],
    },
    {
      name: "VISUALIZADOR",
      displayName: "Visualizador",
      description: "Solo puede ver información",
      level: 1,
      isDefault: false,
      isSystem: false,
      permissions: ["proyectos.ver", "backlog.ver", "sprints.ver", "metricas.ver"],
    },
  ],
  "adm-reservas": [
    {
      name: "PROPIETARIO",
      displayName: "Propietario",
      description: "Dueño del tenant con acceso total",
      level: 100,
      isDefault: false,
      isSystem: true,
      permissions: ["*"],
    },
    {
      name: "ADMIN",
      displayName: "Administrador",
      description: "Administrador con acceso completo",
      level: 90,
      isDefault: false,
      isSystem: false,
      permissions: [
        "reservas.ver",
        "reservas.crear",
        "reservas.editar",
        "reservas.cancelar",
        "reservas.confirmar",
        "calendario.ver",
        "calendario.editar",
        "clientes.ver",
        "clientes.crear",
        "clientes.editar",
        "reportes.ver",
        "reportes.exportar",
        "calculadora.ver",
        "calculadora.usar",
        "historica.manual",
        "historica.excel",
        "staff.ver",
        "staff.crear",
        "staff.editar",
        "staff.estadisticas",
        "motivos.ver",
        "motivos.crear",
        "motivos.editar",
        "menu.ver",
        "menu.crear",
        "menu.editar",
        "novedades.ver",
        "novedades.crear",
        "evidencias.ver",
        "evidencias.subir",
        "analitica.ver",
        "productos.ver",
        "productos.crear",
        "productos.editar",
        "usuarios.ver",
        "usuarios.invitar",
        "usuarios.editar",
        "usuarios.revocar",
        "configuracion.ver",
        "configuracion.editar",
      ],
    },
    {
      name: "GERENTE",
      displayName: "Gerente",
      description: "Gerente con acceso a gestión",
      level: 70,
      isDefault: false,
      isSystem: false,
      permissions: [
        "reservas.ver",
        "reservas.crear",
        "reservas.editar",
        "reservas.cancelar",
        "reservas.confirmar",
        "calendario.ver",
        "calendario.editar",
        "clientes.ver",
        "clientes.crear",
        "clientes.editar",
        "reportes.ver",
        "reportes.exportar",
        "calculadora.ver",
        "calculadora.usar",
        "historica.manual",
        "staff.ver",
        "staff.crear",
        "staff.editar",
        "staff.estadisticas",
        "motivos.ver",
        "motivos.crear",
        "motivos.editar",
        "menu.ver",
        "menu.crear",
        "menu.editar",
        "novedades.ver",
        "novedades.crear",
        "evidencias.ver",
        "evidencias.subir",
        "analitica.ver",
        "productos.ver",
        "productos.crear",
        "productos.editar",
        "usuarios.ver",
      ],
    },
    {
      name: "COLABORADOR",
      displayName: "Colaborador",
      description: "Usuario básico con acceso limitado",
      level: 10,
      isDefault: true,
      isSystem: false,
      permissions: [
        "reservas.ver",
        "reservas.crear",
        "reservas.editar",
        "calendario.ver",
        "clientes.ver",
      ],
    },
    {
      name: "VISUALIZADOR",
      displayName: "Visualizador",
      description: "Solo puede ver información",
      level: 1,
      isDefault: false,
      isSystem: false,
      permissions: [
        "reservas.ver",
        "calendario.ver",
        "clientes.ver",
        "reportes.ver",
        "analitica.ver",
        "menu.ver",
        "productos.ver",
      ],
    },
  ],
};

// ============================================
// APP TYPE CONFIGS
// ============================================

const APP_TYPE_CONFIGS = [
  {
    appType: "adm-gerencial",
    name: "ADM Gerencial",
    description: "Sistema de gestión de proyectos tradicional con órdenes de trabajo y actividades",
  },
  {
    appType: "adm-proyectos",
    name: "ADM Proyectos",
    description:
      "Sistema de gestión de proyectos con metodologías ágiles (Scrum), sprints y backlog",
  },
  {
    appType: "adm-reservas",
    name: "ADM Restaurante",
    description: "Sistema de gestión de reservas, calendario y calculadora de eventos",
  },
];

// ============================================
// FUNCIÓN DE SEED PRINCIPAL
// ============================================

async function seedRolesAndPermissions() {
  console.log("🌱 Iniciando seed de roles y permisos...\n");

  for (const appConfig of APP_TYPE_CONFIGS) {
    console.log(`📦 Procesando tipo de app: ${appConfig.appType}`);

    // 1. Crear o actualizar AppTypeConfig
    let appTypeConfig = await prisma.appTypeConfig.findUnique({
      where: { appType: appConfig.appType },
    });

    if (!appTypeConfig) {
      appTypeConfig = await prisma.appTypeConfig.create({
        data: {
          appType: appConfig.appType,
          name: appConfig.name,
          description: appConfig.description,
        },
      });
      console.log(`  ✅ AppTypeConfig creado: ${appConfig.name}`);
    } else {
      console.log(`  ⏭️  AppTypeConfig ya existe: ${appConfig.name}`);
    }

    // 2. Crear permisos
    const permissions = PREDEFINED_PERMISSIONS[appConfig.appType] || [];
    console.log(`  📝 Creando ${permissions.length} permisos...`);

    for (const perm of permissions) {
      const existingPerm = await prisma.permission.findUnique({
        where: {
          appTypeId_code: {
            appTypeId: appTypeConfig.id,
            code: perm.code,
          },
        },
      });

      if (!existingPerm) {
        await prisma.permission.create({
          data: {
            appTypeId: appTypeConfig.id,
            code: perm.code,
            name: perm.name,
            description: perm.description,
            module: perm.module,
          },
        });
      }
    }
    console.log(`  ✅ Permisos procesados`);

    // 3. Crear roles
    const roles = PREDEFINED_ROLES[appConfig.appType] || [];
    console.log(`  👥 Creando ${roles.length} roles...`);

    for (const roleData of roles) {
      let role = await prisma.appRole.findUnique({
        where: {
          appTypeId_name: {
            appTypeId: appTypeConfig.id,
            name: roleData.name,
          },
        },
      });

      if (!role) {
        role = await prisma.appRole.create({
          data: {
            appTypeId: appTypeConfig.id,
            name: roleData.name,
            displayName: roleData.displayName,
            description: roleData.description,
            level: roleData.level,
            isDefault: roleData.isDefault,
            isSystem: roleData.isSystem,
          },
        });
        console.log(`    ➕ Rol creado: ${roleData.displayName}`);

        // 4. Asignar permisos al rol
        if (roleData.permissions.includes("*")) {
          // Asignar todos los permisos
          const allPerms = await prisma.permission.findMany({
            where: { appTypeId: appTypeConfig.id },
          });

          for (const perm of allPerms) {
            await prisma.rolePermission.create({
              data: {
                roleId: role.id,
                permissionId: perm.id,
              },
            });
          }
          console.log(`    📋 Asignados todos los permisos (${allPerms.length})`);
        } else {
          // Asignar permisos específicos
          for (const permCode of roleData.permissions) {
            const perm = await prisma.permission.findUnique({
              where: {
                appTypeId_code: {
                  appTypeId: appTypeConfig.id,
                  code: permCode,
                },
              },
            });

            if (perm) {
              await prisma.rolePermission.create({
                data: {
                  roleId: role.id,
                  permissionId: perm.id,
                },
              });
            }
          }
          console.log(`    📋 Asignados ${roleData.permissions.length} permisos`);
        }
      } else {
        console.log(`    ⏭️  Rol ya existe: ${roleData.displayName}`);
      }
    }

    console.log(`  ✅ Roles procesados\n`);
  }

  console.log("🎉 Seed de roles y permisos completado!");
}

// ============================================
// EJECUTAR SEED
// ============================================

seedRolesAndPermissions()
  .catch((e) => {
    console.error("❌ Error durante el seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
