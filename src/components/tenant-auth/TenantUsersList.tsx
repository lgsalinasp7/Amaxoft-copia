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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Mail,
  MailX,
  RefreshCw,
  Clock,
  Users,
  UserPlus,
  Trash2,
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

interface PendingInvitation {
  id: string;
  email: string;
  tenantName: string;
  tenantSlug: string;
  rolTenant: string;
  appRoleId?: string | null;
  status: string;
  invitedBy: string;
  invitedById: string;
  expiresAt: string;
  createdAt: string;
  acceptedAt?: string | null;
  acceptedById?: string | null;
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
  // Tab state
  const [activeTab, setActiveTab] = useState<"users" | "invitations">("users");

  // Users state
  const [users, setUsers] = useState<TenantUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [userSearch, setUserSearch] = useState("");
  const [userPage, setUserPage] = useState(1);
  const [userTotalPages, setUserTotalPages] = useState(1);

  // Invitations state
  const [invitations, setInvitations] = useState<PendingInvitation[]>([]);
  const [loadingInvitations, setLoadingInvitations] = useState(false);
  const [invitationSearch, setInvitationSearch] = useState("");
  const [invitationPage, setInvitationPage] = useState(1);
  const [invitationTotalPages, setInvitationTotalPages] = useState(1);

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
  const [cancelInviteDialog, setCancelInviteDialog] = useState<{
    open: boolean;
    invitation: PendingInvitation | null;
  }>({
    open: false,
    invitation: null,
  });
  const [deleteInviteDialog, setDeleteInviteDialog] = useState<{
    open: boolean;
    invitation: PendingInvitation | null;
  }>({
    open: false,
    invitation: null,
  });
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");

  // Loading states for actions
  const [revoking, setRevoking] = useState(false);
  const [changingRole, setChangingRole] = useState(false);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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

  // Fetch users
  const fetchUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const params = new URLSearchParams({
        tenantId,
        page: userPage.toString(),
        limit: "10",
        ...(userSearch && { search: userSearch }),
      });

      const response = await fetch(`/api/tenant-auth/access?${params}`);
      const data = await response.json();

      if (data.success) {
        setUsers(data.data);
        setUserTotalPages(data.pagination.totalPages);
      } else {
        toast.error(data.error || "Error al cargar usuarios");
      }
    } catch (err) {
      toast.error("Error de conexión");
    } finally {
      setLoadingUsers(false);
    }
  }, [tenantId, userPage, userSearch]);

  // Fetch pending invitations
  const fetchInvitations = useCallback(async () => {
    setLoadingInvitations(true);
    try {
      const params = new URLSearchParams({
        tenantId,
        page: invitationPage.toString(),
        limit: "10",
        ...(invitationSearch && { search: invitationSearch }),
      });

      const response = await fetch(`/api/tenant-auth/invitations?${params}`);
      const data = await response.json();

      if (data.success) {
        setInvitations(data.data);
        if (data.pagination) {
          setInvitationTotalPages(data.pagination.totalPages);
        }
      } else {
        toast.error(data.error || "Error al cargar invitaciones");
      }
    } catch (err) {
      toast.error("Error de conexión");
    } finally {
      setLoadingInvitations(false);
    }
  }, [tenantId, invitationPage, invitationSearch]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    if (activeTab === "invitations" && invitations.length === 0) {
      fetchInvitations();
    }
  }, [activeTab, fetchInvitations]);

  // Refresh invitations when tab changes
  useEffect(() => {
    if (activeTab === "invitations") {
      fetchInvitations();
    }
  }, [activeTab]);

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
          rolTenant: selectedRole?.name || changeRoleDialog.user.rolTenant,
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

  // Resend invitation
  const handleResendInvitation = async (invitationId: string) => {
    setResendingId(invitationId);
    try {
      const response = await fetch(`/api/tenant-auth/invitations/${invitationId}/resend`, {
        method: "POST",
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Invitación reenviada exitosamente");
        fetchInvitations();
      } else {
        toast.error(data.error || "Error al reenviar invitación");
      }
    } catch (err) {
      toast.error("Error de conexión");
    } finally {
      setResendingId(null);
    }
  };

  // Cancel invitation
  const handleCancelInvitation = async () => {
    if (!cancelInviteDialog.invitation) return;

    setCancellingId(cancelInviteDialog.invitation.id);
    try {
      const response = await fetch(
        `/api/tenant-auth/invitations/${cancelInviteDialog.invitation.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (data.success) {
        toast.success("Invitación cancelada exitosamente");
        fetchInvitations();
      } else {
        toast.error(data.error || "Error al cancelar invitación");
      }
    } catch (err) {
      toast.error("Error de conexión");
    } finally {
      setCancellingId(null);
      setCancelInviteDialog({ open: false, invitation: null });
    }
  };

  // Delete invitation (for REVOKED or EXPIRED)
  const handleDeleteInvitation = async () => {
    if (!deleteInviteDialog.invitation) return;

    setDeletingId(deleteInviteDialog.invitation.id);
    try {
      const response = await fetch(
        `/api/tenant-auth/invitations/${deleteInviteDialog.invitation.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (data.success) {
        toast.success("Invitación eliminada exitosamente");
        fetchInvitations();
      } else {
        toast.error(data.error || "Error al eliminar invitación");
      }
    } catch (err) {
      toast.error("Error de conexión");
    } finally {
      setDeletingId(null);
      setDeleteInviteDialog({ open: false, invitation: null });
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

  const getInvitationStatusBadge = (invitation: PendingInvitation) => {
    const expiresAt = new Date(invitation.expiresAt);
    const now = new Date();
    const isExpired = expiresAt < now;

    if (invitation.status === "ACCEPTED") {
      return (
        <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
          Aceptada
        </Badge>
      );
    }

    if (invitation.status === "REVOKED") {
      return (
        <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50">
          Cancelada
        </Badge>
      );
    }

    if (isExpired || invitation.status === "EXPIRED") {
      return (
        <Badge variant="outline" className="text-orange-600 border-orange-200 bg-orange-50">
          Expirada
        </Badge>
      );
    }

    return (
      <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50">
        Pendiente
      </Badge>
    );
  };

  const getDaysUntilExpiry = (expiresAt: string) => {
    const expires = new Date(expiresAt);
    const now = new Date();
    const diffTime = expires.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Count pending invitations for badge
  const pendingCount = invitations.filter((inv) => {
    const isExpired = new Date(inv.expiresAt) < new Date();
    return inv.status === "PENDING" && !isExpired;
  }).length;

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "users" | "invitations")}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Usuarios Activos
            {users.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                {users.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="invitations" className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            Invitaciones
            {pendingCount > 0 && (
              <Badge className="ml-1 h-5 px-1.5 text-xs bg-blue-600">{pendingCount}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          {/* Search */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar por nombre o email..."
                value={userSearch}
                onChange={(e) => {
                  setUserSearch(e.target.value);
                  setUserPage(1);
                }}
                className="pl-9"
              />
            </div>
          </div>

          {/* Users Table */}
          {loadingUsers ? (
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

          {/* Users Pagination */}
          {userTotalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                disabled={userPage === 1}
              >
                Anterior
              </Button>
              <span className="text-sm text-gray-500">
                Página {userPage} de {userTotalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setUserPage((p) => Math.min(userTotalPages, p + 1))}
                disabled={userPage === userTotalPages}
              >
                Siguiente
              </Button>
            </div>
          )}
        </TabsContent>

        {/* Invitations Tab */}
        <TabsContent value="invitations" className="space-y-4">
          {/* Search */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar por email..."
                value={invitationSearch}
                onChange={(e) => {
                  setInvitationSearch(e.target.value);
                  setInvitationPage(1);
                }}
                className="pl-9"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchInvitations()}
              disabled={loadingInvitations}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loadingInvitations ? "animate-spin" : ""}`} />
              Actualizar
            </Button>
          </div>

          {/* Invitations Table */}
          {loadingInvitations ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            </div>
          ) : invitations.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Mail className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <p>No hay invitaciones pendientes</p>
              <p className="text-sm text-gray-400 mt-1">
                Las invitaciones enviadas aparecerán aquí
              </p>
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Invitado por</TableHead>
                    <TableHead>Expira</TableHead>
                    {canManageUsers && <TableHead className="w-12"></TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invitations.map((invitation) => {
                    const daysLeft = getDaysUntilExpiry(invitation.expiresAt);
                    const isExpired = daysLeft < 0;
                    const isPending = invitation.status === "PENDING" && !isExpired;

                    return (
                      <TableRow key={invitation.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-gray-400" />
                            <span className="font-medium">{invitation.email}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getRoleBadgeColor(invitation.rolTenant)}>
                            {invitation.rolTenant}
                          </Badge>
                        </TableCell>
                        <TableCell>{getInvitationStatusBadge(invitation)}</TableCell>
                        <TableCell>
                          <span className="text-sm text-gray-600">{invitation.invitedBy}</span>
                        </TableCell>
                        <TableCell>
                          {isPending ? (
                            <div className="flex items-center gap-1 text-sm">
                              <Clock className="h-3 w-3 text-gray-500" />
                              <span
                                className={
                                  daysLeft <= 2 ? "text-orange-600 font-medium" : "text-gray-600"
                                }
                              >
                                {daysLeft} {daysLeft === 1 ? "día" : "días"}
                              </span>
                            </div>
                          ) : isExpired ? (
                            <span className="text-sm text-gray-400">Expirada</span>
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
                        </TableCell>
                        {canManageUsers && (
                          <TableCell>
                            {invitation.status !== "ACCEPTED" && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  {invitation.status === "PENDING" && (
                                    <>
                                      <DropdownMenuItem
                                        onClick={() => handleResendInvitation(invitation.id)}
                                        disabled={resendingId === invitation.id}
                                      >
                                        {resendingId === invitation.id ? (
                                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        ) : (
                                          <RefreshCw className="h-4 w-4 mr-2" />
                                        )}
                                        Reenviar invitación
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        className="text-red-600"
                                        onClick={() =>
                                          setCancelInviteDialog({ open: true, invitation })
                                        }
                                      >
                                        <MailX className="h-4 w-4 mr-2" />
                                        Cancelar invitación
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                  {(invitation.status === "REVOKED" ||
                                    invitation.status === "EXPIRED") && (
                                    <DropdownMenuItem
                                      className="text-red-600"
                                      onClick={() =>
                                        setDeleteInviteDialog({ open: true, invitation })
                                      }
                                      disabled={deletingId === invitation.id}
                                    >
                                      {deletingId === invitation.id ? (
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                      ) : (
                                        <Trash2 className="h-4 w-4 mr-2" />
                                      )}
                                      Eliminar invitación
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Invitations Pagination */}
          {invitationTotalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setInvitationPage((p) => Math.max(1, p - 1))}
                disabled={invitationPage === 1}
              >
                Anterior
              </Button>
              <span className="text-sm text-gray-500">
                Página {invitationPage} de {invitationTotalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setInvitationPage((p) => Math.min(invitationTotalPages, p + 1))}
                disabled={invitationPage === invitationTotalPages}
              >
                Siguiente
              </Button>
            </div>
          )}
        </TabsContent>
      </Tabs>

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

      {/* Cancel Invitation Dialog */}
      <AlertDialog
        open={cancelInviteDialog.open}
        onOpenChange={(open) => !open && setCancelInviteDialog({ open: false, invitation: null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Cancelar invitación?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción cancelará la invitación enviada a{" "}
              <span className="font-medium">{cancelInviteDialog.invitation?.email}</span>. El enlace
              de invitación dejará de funcionar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={!!cancellingId}>Mantener</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancelInvitation}
              disabled={!!cancellingId}
              className="bg-red-600 hover:bg-red-700"
            >
              {cancellingId ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Cancelar invitación
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Invitation Dialog */}
      <AlertDialog
        open={deleteInviteDialog.open}
        onOpenChange={(open) => !open && setDeleteInviteDialog({ open: false, invitation: null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar invitación?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente la invitación{" "}
              {deleteInviteDialog.invitation?.status === "REVOKED" ? "cancelada" : "expirada"} para{" "}
              <span className="font-medium">{deleteInviteDialog.invitation?.email}</span>. Después de
              eliminar, podrás crear una nueva invitación para este email.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={!!deletingId}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteInvitation}
              disabled={!!deletingId}
              className="bg-red-600 hover:bg-red-700"
            >
              {deletingId ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Eliminar invitación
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
