"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  Loader2,
  Search,
  MoreVertical,
  UserMinus,
  Shield,
  Calendar,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

interface TenantUser {
  userId: string;
  email: string;
  name: string | null;
  rolTenant: string;
  appRoleId?: string | null;
  appRole?: {
    id: string;
    name: string;
    displayName: string;
    level: number;
  } | null;
  isActive: boolean;
  lastAccessAt: string | null;
  mustChangePassword: boolean;
  invitedAt: string;
  acceptedAt: string | null;
}

interface DynamicRole {
  id: string;
  name: string;
  displayName: string;
  description: string | null;
  level: number;
  isDefault: boolean;
}

interface TenantUsersListProps {
  tenantId: string;
  tenantAppType?: string;
  currentUserRole: string;
  currentUserRoleLevel?: number;
}

export function TenantUsersList({
  tenantId,
  tenantAppType,
  currentUserRole,
  currentUserRoleLevel = 100,
}: TenantUsersListProps) {
  const [users, setUsers] = useState<TenantUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Roles dinámicos
  const [availableRoles, setAvailableRoles] = useState<DynamicRole[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(false);

  // Dialogs
  const [revokeDialog, setRevokeDialog] = useState<{ open: boolean; user: TenantUser | null }>({
    open: false,
    user: null,
  });
  const [changeRoleDialog, setChangeRoleDialog] = useState<{
    open: boolean;
    user: TenantUser | null;
  }>({
    open: false,
    user: null,
  });
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");
  const [revoking, setRevoking] = useState(false);
  const [changingRole, setChangingRole] = useState(false);

  const canManageUsers = ["ADM1", "ADM2", "CEO1", "PROPIETARIO", "ADMIN"].includes(currentUserRole);

  // Cargar roles dinámicos cuando se abre el dialog de cambio de rol
  useEffect(() => {
    if (changeRoleDialog.open && tenantAppType && availableRoles.length === 0) {
      fetchAvailableRoles();
    }
  }, [changeRoleDialog.open, tenantAppType]);

  const fetchAvailableRoles = async () => {
    if (!tenantAppType) return;

    setLoadingRoles(true);
    try {
      const response = await fetch(`/api/admin/roles/by-app-type/${tenantAppType}`);
      const data = await response.json();

      if (data.success && data.data.roles.length > 0) {
        // Filtrar roles según el nivel del usuario actual
        const userLevel = currentUserRoleLevel || getLevelForLegacyRole(currentUserRole);
        const filteredRoles = data.data.roles.filter(
          (role: DynamicRole) => role.level <= userLevel || currentUserRole === "PROPIETARIO"
        );
        setAvailableRoles(filteredRoles);
      }
    } catch (error) {
      console.error("Error fetching roles:", error);
    } finally {
      setLoadingRoles(false);
    }
  };

  const getLevelForLegacyRole = (roleName: string): number => {
    const levels: Record<string, number> = {
      PROPIETARIO: 100,
      CEO1: 95,
      ADM2: 90,
      ADM1: 80,
      ADMIN: 90,
      GERENTE: 70,
      SUPERVISOR: 50,
      COLABORADOR: 10,
      VISUALIZADOR: 1,
    };
    return levels[roleName.toUpperCase()] || 10;
  };

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        tenantId,
        page: page.toString(),
        limit: "10",
        ...(search && { search }),
      });

      const response = await fetch(`/api/tenant-auth/access?${params}`);
      const data = await response.json();

      if (data.success) {
        setUsers(data.data);
        setTotalPages(data.pagination.totalPages);
      } else {
        toast.error(data.error || "Error al cargar usuarios");
      }
    } catch (err) {
      toast.error("Error de conexión");
    } finally {
      setLoading(false);
    }
  }, [tenantId, page, search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRevokeAccess = async () => {
    if (!revokeDialog.user) return;

    setRevoking(true);
    try {
      const response = await fetch("/api/tenant-auth/access", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId,
          targetUserId: revokeDialog.user.userId,
          reason: "Revocado desde panel de administración",
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Acceso revocado correctamente");
        fetchUsers();
      } else {
        toast.error(data.error || "Error al revocar acceso");
      }
    } catch (err) {
      toast.error("Error de conexión");
    } finally {
      setRevoking(false);
      setRevokeDialog({ open: false, user: null });
    }
  };

  const handleOpenChangeRoleDialog = (user: TenantUser) => {
    setSelectedRoleId(user.appRoleId || "");
    setChangeRoleDialog({ open: true, user });
  };

  const handleChangeRole = async () => {
    if (!changeRoleDialog.user || !selectedRoleId) return;

    setChangingRole(true);
    try {
      const selectedRole = availableRoles.find((r) => r.id === selectedRoleId);

      const response = await fetch("/api/tenant-auth/access", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId,
          targetUserId: changeRoleDialog.user.userId,
          appRoleId: selectedRoleId,
          rolTenant: selectedRole?.name || changeRoleDialog.user.rolTenant, // Compatibilidad
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Rol actualizado correctamente");
        fetchUsers();
        setChangeRoleDialog({ open: false, user: null });
      } else {
        toast.error(data.error || "Error al cambiar rol");
      }
    } catch (err) {
      toast.error("Error de conexión");
    } finally {
      setChangingRole(false);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      PROPIETARIO: "bg-purple-100 text-purple-800",
      CEO1: "bg-blue-100 text-blue-800",
      ADM2: "bg-green-100 text-green-800",
      ADM1: "bg-teal-100 text-teal-800",
      ADMIN: "bg-green-100 text-green-800",
      GERENTE: "bg-blue-100 text-blue-800",
      SUPERVISOR: "bg-yellow-100 text-yellow-800",
      COLABORADOR: "bg-gray-100 text-gray-800",
      VISUALIZADOR: "bg-gray-100 text-gray-600",
    };
    return colors[role] || "bg-gray-100 text-gray-800";
  };

  const getRoleDisplayName = (user: TenantUser): string => {
    if (user.appRole?.displayName) {
      return user.appRole.displayName;
    }
    return user.rolTenant;
  };

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar por nombre o email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <AlertCircle className="h-8 w-8 mx-auto mb-2 text-gray-300" />
          <p>No se encontraron usuarios</p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Último acceso</TableHead>
                {canManageUsers && <TableHead className="w-12"></TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.userId}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{user.name || "Sin nombre"}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getRoleBadgeColor(user.rolTenant)}>
                      {getRoleDisplayName(user)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      {user.isActive ? (
                        <Badge variant="outline" className="text-green-600 border-green-200">
                          Activo
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-red-600 border-red-200">
                          Revocado
                        </Badge>
                      )}
                      {user.mustChangePassword && (
                        <Badge variant="outline" className="text-orange-600 border-orange-200">
                          Cambiar contraseña
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {user.lastAccessAt ? (
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        <Calendar className="h-3 w-3" />
                        {new Date(user.lastAccessAt).toLocaleDateString("es-CO")}
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">Nunca</span>
                    )}
                  </TableCell>
                  {canManageUsers && (
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleOpenChangeRoleDialog(user)}
                            disabled={user.rolTenant === "PROPIETARIO"}
                          >
                            <Shield className="h-4 w-4 mr-2" />
                            Cambiar rol
                          </DropdownMenuItem>
                          {user.isActive && user.rolTenant !== "PROPIETARIO" && (
                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={() => setRevokeDialog({ open: true, user })}
                            >
                              <UserMinus className="h-4 w-4 mr-2" />
                              Revocar acceso
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Anterior
          </Button>
          <span className="text-sm text-gray-500">
            Página {page} de {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Siguiente
          </Button>
        </div>
      )}

      {/* Revoke Dialog */}
      <AlertDialog
        open={revokeDialog.open}
        onOpenChange={(open) => !open && setRevokeDialog({ open: false, user: null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Revocar acceso?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción revocará el acceso de{" "}
              <span className="font-medium">
                {revokeDialog.user?.name || revokeDialog.user?.email}
              </span>{" "}
              a este espacio de trabajo. El usuario ya no podrá acceder hasta que se le vuelva a
              invitar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={revoking}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRevokeAccess}
              disabled={revoking}
              className="bg-red-600 hover:bg-red-700"
            >
              {revoking ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Revocar acceso
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Change Role Dialog */}
      <Dialog
        open={changeRoleDialog.open}
        onOpenChange={(open) => !open && setChangeRoleDialog({ open: false, user: null })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cambiar Rol</DialogTitle>
            <DialogDescription>
              Selecciona el nuevo rol para{" "}
              <span className="font-medium">
                {changeRoleDialog.user?.name || changeRoleDialog.user?.email}
              </span>
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <Label htmlFor="role">Nuevo rol</Label>
            {loadingRoles ? (
              <div className="flex items-center gap-2 p-3 text-sm text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Cargando roles...
              </div>
            ) : availableRoles.length === 0 ? (
              <div className="p-3 text-sm text-yellow-600 bg-yellow-50 rounded-md">
                <AlertCircle className="h-4 w-4 inline mr-2" />
                No hay roles disponibles para este tipo de aplicación
              </div>
            ) : (
              <Select value={selectedRoleId} onValueChange={setSelectedRoleId}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Selecciona un rol" />
                </SelectTrigger>
                <SelectContent>
                  {availableRoles.map((role) => (
                    <SelectItem key={role.id} value={role.id}>
                      <div className="flex flex-col">
                        <span className="font-medium">{role.displayName}</span>
                        {role.description && (
                          <span className="text-xs text-gray-500">{role.description}</span>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setChangeRoleDialog({ open: false, user: null })}
              disabled={changingRole}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleChangeRole}
              disabled={changingRole || !selectedRoleId || loadingRoles}
            >
              {changingRole ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Guardar cambios
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
