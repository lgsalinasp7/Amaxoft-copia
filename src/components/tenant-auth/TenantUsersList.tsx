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
  isActive: boolean;
  lastAccessAt: string | null;
  mustChangePassword: boolean;
  invitedAt: string;
  acceptedAt: string | null;
}

interface TenantUsersListProps {
  tenantId: string;
  currentUserRole: string;
}

export function TenantUsersList({ tenantId, currentUserRole }: TenantUsersListProps) {
  const [users, setUsers] = useState<TenantUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [revokeDialog, setRevokeDialog] = useState<{ open: boolean; user: TenantUser | null }>({
    open: false,
    user: null,
  });
  const [revoking, setRevoking] = useState(false);

  const canManageUsers = ["ADM1", "ADM2", "CEO1", "PROPIETARIO"].includes(currentUserRole);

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

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      PROPIETARIO: "bg-purple-100 text-purple-800",
      CEO1: "bg-blue-100 text-blue-800",
      ADM2: "bg-green-100 text-green-800",
      ADM1: "bg-teal-100 text-teal-800",
      SUPERVISOR: "bg-yellow-100 text-yellow-800",
      COLABORADOR: "bg-gray-100 text-gray-800",
    };
    return colors[role] || "bg-gray-100 text-gray-800";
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
                    <Badge className={getRoleBadgeColor(user.rolTenant)}>{user.rolTenant}</Badge>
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
                          <DropdownMenuItem disabled>
                            <Shield className="h-4 w-4 mr-2" />
                            Cambiar rol
                          </DropdownMenuItem>
                          {user.isActive && (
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
    </div>
  );
}
