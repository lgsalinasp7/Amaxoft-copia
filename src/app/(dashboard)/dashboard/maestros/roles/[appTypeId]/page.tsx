/**
 * Página de Gestión de Roles de un Tipo de App
 *
 * Permite ver, crear, editar y eliminar roles.
 * Permite asignar permisos a cada rol.
 * Ubicada en el módulo Maestros (/dashboard/maestros/roles).
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  Plus,
  Edit2,
  Trash2,
  Shield,
  Loader2,
  AlertCircle,
  Check,
  X,
  Lock,
} from "lucide-react";
import { toast } from "sonner";

interface AppRole {
  id: string;
  name: string;
  displayName: string;
  description: string | null;
  level: number;
  isDefault: boolean;
  isSystem: boolean;
  isActive: boolean;
  permissions: Array<{
    permission: {
      id: string;
      code: string;
      name: string;
      module: string;
    };
  }>;
}

interface AppTypeConfig {
  id: string;
  appType: string;
  name: string;
  description: string | null;
  isActive: boolean;
}

interface PermissionsByModule {
  module: string;
  permissions: Array<{
    id: string;
    code: string;
    name: string;
    description: string | null;
  }>;
}

export default function AppTypeRolesPage() {
  const params = useParams();
  const router = useRouter();
  const appTypeId = params?.appTypeId as string;

  const [appType, setAppType] = useState<AppTypeConfig | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [permissionsByModule, setPermissionsByModule] = useState<PermissionsByModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Modal states
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [editingRole, setEditingRole] = useState<AppRole | null>(null);
  const [selectedRole, setSelectedRole] = useState<AppRole | null>(null);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  // Form states
  const [roleName, setRoleName] = useState("");
  const [roleDisplayName, setRoleDisplayName] = useState("");
  const [roleDescription, setRoleDescription] = useState("");
  const [roleLevel, setRoleLevel] = useState(0);
  const [roleIsDefault, setRoleIsDefault] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      // Fetch app type details
      const appTypeRes = await fetch(`/api/admin/roles/${appTypeId}`);
      const appTypeData = await appTypeRes.json();
      if (appTypeData.success) {
        setAppType(appTypeData.data);
      }

      // Fetch roles
      const rolesRes = await fetch(`/api/admin/roles/${appTypeId}/roles?activeOnly=false`);
      const rolesData = await rolesRes.json();
      if (rolesData.success) {
        setRoles(rolesData.data);
      }

      // Fetch permissions
      const permsRes = await fetch(`/api/admin/roles/${appTypeId}/permissions`);
      const permsData = await permsRes.json();
      if (permsData.success) {
        setPermissionsByModule(permsData.data);
      }
    } catch (error) {
      toast.error("Error al cargar datos");
    } finally {
      setLoading(false);
    }
  }, [appTypeId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreateRoleModal = () => {
    setEditingRole(null);
    setRoleName("");
    setRoleDisplayName("");
    setRoleDescription("");
    setRoleLevel(10);
    setRoleIsDefault(false);
    setShowRoleModal(true);
  };

  const openEditRoleModal = (role: AppRole) => {
    setEditingRole(role);
    setRoleName(role.name);
    setRoleDisplayName(role.displayName);
    setRoleDescription(role.description || "");
    setRoleLevel(role.level);
    setRoleIsDefault(role.isDefault);
    setShowRoleModal(true);
  };

  const openPermissionsModal = async (role: AppRole) => {
    setSelectedRole(role);
    // Get current permissions for the role
    const permIds = role.permissions.map((p) => p.permission.id);
    setSelectedPermissions(permIds);
    setShowPermissionsModal(true);
  };

  const handleSaveRole = async () => {
    if (!roleName || !roleDisplayName) {
      toast.error("Nombre y nombre para mostrar son requeridos");
      return;
    }

    setSaving(true);
    try {
      const url = editingRole
        ? `/api/admin/roles/${appTypeId}/roles/${editingRole.id}`
        : `/api/admin/roles/${appTypeId}/roles`;

      const method = editingRole ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: roleName,
          displayName: roleDisplayName,
          description: roleDescription,
          level: roleLevel,
          isDefault: roleIsDefault,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(editingRole ? "Rol actualizado" : "Rol creado");
        setShowRoleModal(false);
        fetchData();
      } else {
        toast.error(data.error || "Error al guardar");
      }
    } catch (error) {
      toast.error("Error de conexión");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    if (!confirm("¿Estás seguro de eliminar este rol?")) return;

    try {
      const response = await fetch(`/api/admin/roles/${appTypeId}/roles/${roleId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Rol eliminado");
        fetchData();
      } else {
        toast.error(data.error || "Error al eliminar");
      }
    } catch (error) {
      toast.error("Error de conexión");
    }
  };

  const handleSavePermissions = async () => {
    if (!selectedRole) return;

    setSaving(true);
    try {
      const response = await fetch(
        `/api/admin/roles/${appTypeId}/roles/${selectedRole.id}/permissions`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ permissionIds: selectedPermissions }),
        }
      );

      const data = await response.json();

      if (data.success) {
        toast.success("Permisos actualizados");
        setShowPermissionsModal(false);
        fetchData();
      } else {
        toast.error(data.error || "Error al guardar");
      }
    } catch (error) {
      toast.error("Error de conexión");
    } finally {
      setSaving(false);
    }
  };

  const togglePermission = (permissionId: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permissionId)
        ? prev.filter((id) => id !== permissionId)
        : [...prev, permissionId]
    );
  };

  const toggleModulePermissions = (modulePerms: PermissionsByModule) => {
    const modulePermIds = modulePerms.permissions.map((p) => p.id);
    const allSelected = modulePermIds.every((id) => selectedPermissions.includes(id));

    if (allSelected) {
      setSelectedPermissions((prev) => prev.filter((id) => !modulePermIds.includes(id)));
    } else {
      setSelectedPermissions((prev) => [...new Set([...prev, ...modulePermIds])]);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!appType) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center">
        <AlertCircle className="h-12 w-12 text-gray-300 mb-4" />
        <p className="text-gray-500">Tipo de app no encontrado</p>
        <Button variant="link" onClick={() => router.push("/dashboard/maestros/roles")}>
          Volver a Roles
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/dashboard/maestros/roles")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{appType.name}</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Gestión de roles y permisos - {appType.appType}
          </p>
        </div>
        <Button onClick={openCreateRoleModal}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Rol
        </Button>
      </div>

      {/* Roles Table */}
      <Card>
        <CardHeader>
          <CardTitle>Roles Configurados</CardTitle>
          <CardDescription>Lista de roles disponibles para este tipo de aplicación</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rol</TableHead>
                <TableHead>Nivel</TableHead>
                <TableHead>Permisos</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="w-32">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roles.map((role) => (
                <TableRow key={role.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {role.isSystem && <Lock className="h-4 w-4 text-gray-400" />}
                      <div>
                        <p className="font-medium">{role.displayName}</p>
                        <p className="text-xs text-gray-500">{role.name}</p>
                        {role.description && (
                          <p className="text-xs text-gray-400">{role.description}</p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{role.level}</Badge>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => openPermissionsModal(role)}
                      className="p-0 h-auto"
                    >
                      {role.permissions.length} permisos
                    </Button>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      {role.isActive ? (
                        <Badge variant="outline" className="text-green-600 border-green-200">
                          <Check className="h-3 w-3 mr-1" />
                          Activo
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-red-600 border-red-200">
                          <X className="h-3 w-3 mr-1" />
                          Inactivo
                        </Badge>
                      )}
                      {role.isDefault && (
                        <Badge variant="secondary" className="text-xs">
                          Por defecto
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openPermissionsModal(role)}
                        title="Editar permisos"
                      >
                        <Shield className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditRoleModal(role)}
                        disabled={role.isSystem}
                        title="Editar rol"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteRole(role.id)}
                        disabled={role.isSystem}
                        className="text-red-600 hover:text-red-700"
                        title="Eliminar rol"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Role Modal */}
      <Dialog open={showRoleModal} onOpenChange={setShowRoleModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingRole ? "Editar Rol" : "Nuevo Rol"}</DialogTitle>
            <DialogDescription>
              {editingRole
                ? "Modifica la configuración del rol"
                : "Crea un nuevo rol para este tipo de aplicación"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="roleName">Nombre (código)</Label>
                <Input
                  id="roleName"
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value.toUpperCase())}
                  placeholder="SUPERVISOR"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="roleDisplayName">Nombre para mostrar</Label>
                <Input
                  id="roleDisplayName"
                  value={roleDisplayName}
                  onChange={(e) => setRoleDisplayName(e.target.value)}
                  placeholder="Supervisor"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="roleDescription">Descripción</Label>
              <Textarea
                id="roleDescription"
                value={roleDescription}
                onChange={(e) => setRoleDescription(e.target.value)}
                placeholder="Descripción del rol..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="roleLevel">Nivel de jerarquía</Label>
                <Input
                  id="roleLevel"
                  type="number"
                  value={roleLevel}
                  onChange={(e) => setRoleLevel(Number(e.target.value))}
                  min={0}
                  max={100}
                />
                <p className="text-xs text-gray-500">Mayor nivel = más autoridad</p>
              </div>
              <div className="flex items-center space-x-2 pt-6">
                <Checkbox
                  id="roleIsDefault"
                  checked={roleIsDefault}
                  onCheckedChange={(checked) => setRoleIsDefault(checked === true)}
                />
                <Label htmlFor="roleIsDefault">Rol por defecto</Label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRoleModal(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveRole} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {editingRole ? "Guardar Cambios" : "Crear Rol"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Permissions Modal */}
      <Dialog open={showPermissionsModal} onOpenChange={setShowPermissionsModal}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Permisos de {selectedRole?.displayName}</DialogTitle>
            <DialogDescription>Selecciona los permisos que tendrá este rol</DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {permissionsByModule.map((module) => {
              const modulePermIds = module.permissions.map((p) => p.id);
              const allSelected = modulePermIds.every((id) => selectedPermissions.includes(id));
              const someSelected =
                !allSelected && modulePermIds.some((id) => selectedPermissions.includes(id));

              return (
                <div key={module.module} className="space-y-2">
                  <div className="flex items-center space-x-2 border-b pb-2">
                    <Checkbox
                      id={`module-${module.module}`}
                      checked={allSelected}
                      ref={(input) => {
                        if (input) {
                          (input as HTMLInputElement).indeterminate = someSelected;
                        }
                      }}
                      onCheckedChange={() => toggleModulePermissions(module)}
                    />
                    <Label
                      htmlFor={`module-${module.module}`}
                      className="font-medium capitalize cursor-pointer"
                    >
                      {module.module}
                    </Label>
                    <Badge variant="outline" className="ml-auto">
                      {modulePermIds.filter((id) => selectedPermissions.includes(id)).length} /{" "}
                      {modulePermIds.length}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pl-6">
                    {module.permissions.map((perm) => (
                      <div key={perm.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`perm-${perm.id}`}
                          checked={selectedPermissions.includes(perm.id)}
                          onCheckedChange={() => togglePermission(perm.id)}
                        />
                        <Label htmlFor={`perm-${perm.id}`} className="text-sm cursor-pointer">
                          {perm.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPermissionsModal(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSavePermissions} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Guardar Permisos
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
