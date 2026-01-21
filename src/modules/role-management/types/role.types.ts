/**
 * Tipos para el Sistema de Gestión de Roles
 *
 * Define DTOs, filtros y tipos de respuesta para la gestión de roles y permisos.
 */

// ============================================
// TIPOS DE APP TYPE CONFIG
// ============================================

export interface AppTypeConfigDTO {
  id: string;
  appType: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAppTypeConfigDTO {
  appType: string;
  name: string;
  description?: string;
}

export interface UpdateAppTypeConfigDTO {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface AppTypeConfigWithRoles extends AppTypeConfigDTO {
  roles: AppRoleDTO[];
  _count?: {
    roles: number;
    permissions: number;
    tenants: number;
  };
}

// ============================================
// TIPOS DE APP ROLE
// ============================================

export interface AppRoleDTO {
  id: string;
  appTypeId: string;
  name: string;
  displayName: string;
  description: string | null;
  level: number;
  isDefault: boolean;
  isSystem: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAppRoleDTO {
  appTypeId: string;
  name: string;
  displayName: string;
  description?: string;
  level?: number;
  isDefault?: boolean;
  isSystem?: boolean;
}

export interface UpdateAppRoleDTO {
  name?: string;
  displayName?: string;
  description?: string;
  level?: number;
  isDefault?: boolean;
  isActive?: boolean;
}

export interface AppRoleWithPermissions extends AppRoleDTO {
  permissions: RolePermissionDTO[];
  appTypeConfig?: {
    appType: string;
    name: string;
  };
}

// ============================================
// TIPOS DE PERMISSION
// ============================================

export interface PermissionDTO {
  id: string;
  appTypeId: string;
  code: string;
  name: string;
  description: string | null;
  module: string;
  createdAt: Date;
}

export interface CreatePermissionDTO {
  appTypeId: string;
  code: string;
  name: string;
  description?: string;
  module: string;
}

export interface PermissionsByModule {
  module: string;
  permissions: PermissionDTO[];
}

// ============================================
// TIPOS DE ROLE PERMISSION
// ============================================

export interface RolePermissionDTO {
  id: string;
  roleId: string;
  permissionId: string;
  permission?: PermissionDTO;
  createdAt: Date;
}

export interface AssignPermissionsDTO {
  roleId: string;
  permissionIds: string[];
}

// ============================================
// FILTROS
// ============================================

export interface AppTypeConfigFilters {
  isActive?: boolean;
  search?: string;
}

export interface AppRoleFilters {
  appTypeId?: string;
  isActive?: boolean;
  isSystem?: boolean;
  search?: string;
}

export interface PermissionFilters {
  appTypeId?: string;
  module?: string;
  search?: string;
}

// ============================================
// RESPUESTAS DE API
// ============================================

export interface RoleManagementResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ============================================
// PERMISOS PREDEFINIDOS POR APP TYPE
// ============================================

export interface PredefinedPermission {
  code: string;
  name: string;
  description: string;
  module: string;
}

export const PREDEFINED_PERMISSIONS: Record<string, PredefinedPermission[]> = {
  "gestion-adm": [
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
  pos: [
    // Ventas
    {
      code: "ventas.ver",
      name: "Ver Ventas",
      description: "Ver historial de ventas",
      module: "ventas",
    },
    {
      code: "ventas.crear",
      name: "Crear Ventas",
      description: "Realizar ventas",
      module: "ventas",
    },
    {
      code: "ventas.anular",
      name: "Anular Ventas",
      description: "Anular ventas realizadas",
      module: "ventas",
    },
    // Caja
    { code: "caja.ver", name: "Ver Caja", description: "Ver estado de caja", module: "caja" },
    { code: "caja.abrir", name: "Abrir Caja", description: "Abrir turno de caja", module: "caja" },
    {
      code: "caja.cerrar",
      name: "Cerrar Caja",
      description: "Cerrar turno de caja",
      module: "caja",
    },
    // Inventario
    {
      code: "inventario.ver",
      name: "Ver Inventario",
      description: "Ver inventario de productos",
      module: "inventario",
    },
    {
      code: "inventario.editar",
      name: "Editar Inventario",
      description: "Modificar cantidades de inventario",
      module: "inventario",
    },
    // Reportes
    {
      code: "reportes.ver",
      name: "Ver Reportes",
      description: "Ver reportes de ventas",
      module: "reportes",
    },
    {
      code: "reportes.exportar",
      name: "Exportar Reportes",
      description: "Exportar reportes",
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
};

// ============================================
// ROLES PREDEFINIDOS POR APP TYPE
// ============================================

export interface PredefinedRole {
  name: string;
  displayName: string;
  description: string;
  level: number;
  isDefault: boolean;
  isSystem: boolean;
  permissions: string[]; // códigos de permisos
}

export const PREDEFINED_ROLES: Record<string, PredefinedRole[]> = {
  "gestion-adm": [
    {
      name: "PROPIETARIO",
      displayName: "Propietario",
      description: "Dueño del tenant con acceso total",
      level: 100,
      isDefault: false,
      isSystem: true,
      permissions: ["*"], // Todos los permisos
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
      description: "Supervisor de equipos",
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
        "proyectos.editar",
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
      permissions: ["ordenes.ver", "actividades.ver", "actividades.editar", "proyectos.ver"],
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
      permissions: ["reservas.ver", "calendario.ver", "clientes.ver", "reportes.ver"],
    },
  ],
  pos: [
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
        "ventas.ver",
        "ventas.crear",
        "ventas.anular",
        "caja.ver",
        "caja.abrir",
        "caja.cerrar",
        "inventario.ver",
        "inventario.editar",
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
      name: "GERENTE",
      displayName: "Gerente",
      description: "Gerente con acceso a gestión",
      level: 70,
      isDefault: false,
      isSystem: false,
      permissions: [
        "ventas.ver",
        "ventas.crear",
        "ventas.anular",
        "caja.ver",
        "caja.abrir",
        "caja.cerrar",
        "inventario.ver",
        "inventario.editar",
        "reportes.ver",
        "usuarios.ver",
      ],
    },
    {
      name: "CAJERO",
      displayName: "Cajero",
      description: "Operador de caja",
      level: 20,
      isDefault: true,
      isSystem: false,
      permissions: ["ventas.ver", "ventas.crear", "caja.ver", "caja.abrir", "caja.cerrar"],
    },
    {
      name: "MESERO",
      displayName: "Mesero",
      description: "Personal de servicio",
      level: 10,
      isDefault: false,
      isSystem: false,
      permissions: ["ventas.ver", "ventas.crear"],
    },
  ],
};
