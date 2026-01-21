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
  "gestion-adm": [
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

// ============================================
// APP TYPE CONFIGS
// ============================================

const APP_TYPE_CONFIGS = [
  {
    appType: "gestion-adm",
    name: "Gestión Empresarial ADM",
    description: "Sistema de gestión de órdenes de trabajo, proyectos y recursos empresariales",
  },
  {
    appType: "adm-reservas",
    name: "ADM Gestión de Reservas",
    description: "Sistema de gestión de reservas, calendario y calculadora de eventos",
  },
  {
    appType: "pos",
    name: "Punto de Venta",
    description: "Sistema de punto de venta, caja e inventario",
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
