/**
 * Servicio de Gestión de Roles
 *
 * Orquesta las operaciones de gestión de roles y permisos para el admin de Amaxoft.
 */

import { logger } from "@/infrastructure/logging";
import { appTypeConfigRepository, appRoleRepository, permissionRepository } from "../repository";
import {
  type AppTypeConfigWithRoles,
  type AppRoleWithPermissions,
  type PermissionsByModule,
  type CreateAppTypeConfigDTO,
  type UpdateAppTypeConfigDTO,
  type CreateAppRoleDTO,
  type UpdateAppRoleDTO,
  type CreatePermissionDTO,
  PREDEFINED_PERMISSIONS,
  PREDEFINED_ROLES,
} from "../types";

export class RoleManagementService {
  // ============================================
  // APP TYPE CONFIG
  // ============================================

  /**
   * Obtener todos los tipos de app
   */
  async getAppTypes(activeOnly = false): Promise<AppTypeConfigWithRoles[]> {
    return appTypeConfigRepository.findAll({ isActive: activeOnly ? true : undefined });
  }

  /**
   * Obtener un tipo de app por ID
   */
  async getAppTypeById(id: string): Promise<AppTypeConfigWithRoles | null> {
    return appTypeConfigRepository.findById(id);
  }

  /**
   * Obtener un tipo de app por código
   */
  async getAppTypeByCode(appType: string): Promise<AppTypeConfigWithRoles | null> {
    return appTypeConfigRepository.findByAppType(appType);
  }

  /**
   * Crear un nuevo tipo de app
   */
  async createAppType(
    data: CreateAppTypeConfigDTO
  ): Promise<{ success: boolean; data?: AppTypeConfigWithRoles; error?: string }> {
    // Verificar si ya existe
    if (await appTypeConfigRepository.exists(data.appType)) {
      return { success: false, error: "Ya existe un tipo de app con ese código" };
    }

    const config = await appTypeConfigRepository.create(data);

    logger.info({ appType: data.appType }, "App type created");

    return { success: true, data: config as unknown as AppTypeConfigWithRoles };
  }

  /**
   * Actualizar un tipo de app
   */
  async updateAppType(
    id: string,
    data: UpdateAppTypeConfigDTO
  ): Promise<{ success: boolean; data?: AppTypeConfigWithRoles; error?: string }> {
    if (!(await appTypeConfigRepository.existsById(id))) {
      return { success: false, error: "Tipo de app no encontrado" };
    }

    const config = await appTypeConfigRepository.update(id, data);

    logger.info({ appTypeId: id }, "App type updated");

    return { success: true, data: config as unknown as AppTypeConfigWithRoles };
  }

  // ============================================
  // APP ROLES
  // ============================================

  /**
   * Obtener roles de un tipo de app
   */
  async getRolesByAppType(appTypeId: string, activeOnly = true): Promise<AppRoleWithPermissions[]> {
    return appRoleRepository.findByAppType(appTypeId, activeOnly);
  }

  /**
   * Obtener un rol por ID
   */
  async getRoleById(id: string): Promise<AppRoleWithPermissions | null> {
    return appRoleRepository.findById(id);
  }

  /**
   * Obtener el rol por defecto de un tipo de app
   */
  async getDefaultRole(appTypeId: string): Promise<AppRoleWithPermissions | null> {
    return appRoleRepository.findDefault(appTypeId);
  }

  /**
   * Crear un nuevo rol
   */
  async createRole(
    data: CreateAppRoleDTO
  ): Promise<{ success: boolean; data?: AppRoleWithPermissions; error?: string }> {
    // Verificar si el tipo de app existe
    if (!(await appTypeConfigRepository.existsById(data.appTypeId))) {
      return { success: false, error: "Tipo de app no encontrado" };
    }

    // Verificar si ya existe el rol
    if (await appRoleRepository.exists(data.appTypeId, data.name)) {
      return { success: false, error: "Ya existe un rol con ese nombre" };
    }

    const role = await appRoleRepository.create(data);
    const fullRole = await appRoleRepository.findById(role.id);

    logger.info({ roleId: role.id, roleName: role.name }, "Role created");

    return { success: true, data: fullRole! };
  }

  /**
   * Actualizar un rol
   */
  async updateRole(
    id: string,
    data: UpdateAppRoleDTO
  ): Promise<{ success: boolean; data?: AppRoleWithPermissions; error?: string }> {
    const existing = await appRoleRepository.findById(id);

    if (!existing) {
      return { success: false, error: "Rol no encontrado" };
    }

    if (existing.isSystem && (data.name || data.isActive === false)) {
      return { success: false, error: "No se puede modificar un rol de sistema" };
    }

    // Verificar nombre duplicado si se está cambiando
    if (data.name && data.name.toUpperCase() !== existing.name) {
      if (await appRoleRepository.exists(existing.appTypeId, data.name)) {
        return { success: false, error: "Ya existe un rol con ese nombre" };
      }
    }

    const role = await appRoleRepository.update(id, data);
    const fullRole = await appRoleRepository.findById(role.id);

    logger.info({ roleId: id }, "Role updated");

    return { success: true, data: fullRole! };
  }

  /**
   * Eliminar un rol (soft delete)
   */
  async deleteRole(id: string): Promise<{ success: boolean; error?: string }> {
    const existing = await appRoleRepository.findById(id);

    if (!existing) {
      return { success: false, error: "Rol no encontrado" };
    }

    if (existing.isSystem) {
      return { success: false, error: "No se puede eliminar un rol de sistema" };
    }

    // Verificar si hay usuarios con este rol
    const usersCount = await appRoleRepository.countUsersWithRole(id);
    if (usersCount > 0) {
      return {
        success: false,
        error: `No se puede eliminar el rol porque ${usersCount} usuario(s) lo tienen asignado`,
      };
    }

    await appRoleRepository.delete(id);

    logger.info({ roleId: id }, "Role deleted");

    return { success: true };
  }

  // ============================================
  // PERMISSIONS
  // ============================================

  /**
   * Obtener permisos de un tipo de app agrupados por módulo
   */
  async getPermissionsByAppType(appTypeId: string): Promise<PermissionsByModule[]> {
    return permissionRepository.findByAppTypeGroupedByModule(appTypeId);
  }

  /**
   * Obtener módulos de un tipo de app
   */
  async getModules(appTypeId: string): Promise<string[]> {
    return permissionRepository.getModules(appTypeId);
  }

  /**
   * Asignar permisos a un rol
   */
  async assignPermissionsToRole(
    roleId: string,
    permissionIds: string[]
  ): Promise<{ success: boolean; error?: string }> {
    const role = await appRoleRepository.findById(roleId);

    if (!role) {
      return { success: false, error: "Rol no encontrado" };
    }

    await permissionRepository.assignPermissionsToRole({ roleId, permissionIds });

    logger.info({ roleId, permissionCount: permissionIds.length }, "Permissions assigned to role");

    return { success: true };
  }

  /**
   * Obtener IDs de permisos de un rol
   */
  async getRolePermissionIds(roleId: string): Promise<string[]> {
    return permissionRepository.getRolePermissionIds(roleId);
  }

  // ============================================
  // INICIALIZACIÓN / SEED
  // ============================================

  /**
   * Inicializar un tipo de app con sus permisos y roles predefinidos
   */
  async initializeAppType(appType: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Importar registro de productos para obtener nombres y descripciones actualizados
      const { productRegistry } = await import("@/registry");

      // Verificar si ya existe
      let config = await appTypeConfigRepository.findByAppType(appType);

      // Obtener nombre y descripción del registro de productos
      const product = productRegistry[appType];
      const productName = product?.name || appType;
      const productDescription = product?.description || `Sistema ${productName}`;

      if (!config) {
        // Crear el tipo de app
        config = (await appTypeConfigRepository.create({
          appType,
          name: productName,
          description: productDescription,
        })) as unknown as AppTypeConfigWithRoles;

        logger.info({ appType }, "App type config created during initialization");
      } else {
        // Actualizar nombre y descripción si han cambiado en el registro
        if (config.name !== productName || config.description !== productDescription) {
          config = (await appTypeConfigRepository.update(config.id, {
            name: productName,
            description: productDescription,
          })) as unknown as AppTypeConfigWithRoles;

          logger.info(
            { appType, oldName: config.name, newName: productName },
            "App type config updated during initialization"
          );
        }
      }

      // Crear permisos predefinidos
      const predefinedPermissions = PREDEFINED_PERMISSIONS[appType] || [];
      if (predefinedPermissions.length > 0) {
        const permissionsToCreate: CreatePermissionDTO[] = [];

        for (const perm of predefinedPermissions) {
          const exists = await permissionRepository.exists(config.id, perm.code);
          if (!exists) {
            permissionsToCreate.push({
              appTypeId: config.id,
              code: perm.code,
              name: perm.name,
              description: perm.description,
              module: perm.module,
            });
          }
        }

        if (permissionsToCreate.length > 0) {
          await permissionRepository.createMany(permissionsToCreate);
          logger.info(
            { appType, count: permissionsToCreate.length },
            "Permissions created during initialization"
          );
        }
      }

      // Crear roles predefinidos
      const predefinedRoles = PREDEFINED_ROLES[appType] || [];
      for (const roleData of predefinedRoles) {
        const existingRole = await appRoleRepository.findByName(config.id, roleData.name);

        if (!existingRole) {
          // Crear el rol
          const createdRole = await appRoleRepository.create({
            appTypeId: config.id,
            name: roleData.name,
            displayName: roleData.displayName,
            description: roleData.description,
            level: roleData.level,
            isDefault: roleData.isDefault,
            isSystem: roleData.isSystem,
          });

          // Asignar permisos
          if (roleData.permissions.includes("*")) {
            // Asignar todos los permisos
            const allPermissions = await permissionRepository.findAll({ appTypeId: config.id });
            await permissionRepository.assignPermissionsToRole({
              roleId: createdRole.id,
              permissionIds: allPermissions.map((p) => p.id),
            });
          } else {
            // Asignar permisos específicos
            const permissionIds: string[] = [];
            for (const permCode of roleData.permissions) {
              const perm = await permissionRepository.findByCode(config.id, permCode);
              if (perm) {
                permissionIds.push(perm.id);
              }
            }

            if (permissionIds.length > 0) {
              await permissionRepository.assignPermissionsToRole({
                roleId: createdRole.id,
                permissionIds,
              });
            }
          }

          logger.info({ appType, roleName: roleData.name }, "Role created during initialization");
        }
      }

      return { success: true };
    } catch (error) {
      logger.error({ error, appType }, "Error initializing app type");
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error desconocido",
      };
    }
  }

  /**
   * Inicializar todos los tipos de app predefinidos
   */
  async initializeAllAppTypes(): Promise<{ success: boolean; results: Record<string, boolean> }> {
    const appTypes = Object.keys(PREDEFINED_PERMISSIONS);
    const results: Record<string, boolean> = {};

    for (const appType of appTypes) {
      const result = await this.initializeAppType(appType);
      results[appType] = result.success;
    }

    return { success: Object.values(results).every(Boolean), results };
  }
}

export const roleManagementService = new RoleManagementService();
