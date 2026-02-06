/**
 * Página de Detalle de Empresa (Tenant)
 *
 * Muestra información completa del tenant, métricas,
 * usuarios y permite acciones de gestión.
 */

"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, RefreshCw, UserPlus, AlertTriangle, Loader2 } from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TenantDetail } from "@/modules/tenants";
import type { Tenant, TenantMetrics } from "@/modules/tenants";
import { toast } from "sonner";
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
import { TenantUsersList } from "@/components/tenant-auth/TenantUsersList";
import { InviteUserModal } from "@/components/tenant-auth/InviteUserModal";
import { useAuthStore } from "@/stores/auth-store";
import { Input } from "@/components/ui/input";

// Roles que pueden eliminar tenants (solo administradores)
const ADMIN_DELETE_ROLES = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];

export default function EmpresaDetailPage() {
  const params = useParams();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const tenantId = (params?.id as string) || "";

  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [metrics, setMetrics] = useState<TenantMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [showSuspendDialog, setShowSuspendDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [usersListKey, setUsersListKey] = useState(0); // Para refrescar la lista

  // Verificar si el usuario puede eliminar tenants
  const canDelete = user?.role && ADMIN_DELETE_ROLES.includes(user.role);

  // Cargar datos del tenant
  const fetchTenant = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/tenants/${tenantId}`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Empresa no encontrada");
        }
        throw new Error("Error al cargar la empresa");
      }

      const data = await response.json();
      setTenant(data);
      setMetrics(data.metrics || null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Error desconocido"));
    } finally {
      setIsLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    if (tenantId) {
      fetchTenant();
    }
  }, [tenantId, fetchTenant]);

  // Aprovisionar tenant
  const handleProvision = async () => {
    if (!tenant) return;

    try {
      const response = await fetch(`/api/tenants/${tenant.id}/provision`, {
        method: "POST",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al aprovisionar");
      }

      toast.success("Empresa aprovisionada", {
        description: `${tenant.name} está lista para usar`,
      });

      fetchTenant();
    } catch (err) {
      toast.error("Error al aprovisionar", {
        description: err instanceof Error ? err.message : "Error desconocido",
      });
    }
  };

  // Suspender tenant
  const handleSuspend = async () => {
    if (!tenant) return;
    setShowSuspendDialog(true);
  };

  // Confirmar suspensión
  const confirmSuspend = async () => {
    if (!tenant) return;

    try {
      const response = await fetch(`/api/tenants/${tenant.id}/suspend`, {
        method: "POST",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al suspender");
      }

      toast.success("Empresa suspendida");
      fetchTenant();
    } catch (err) {
      toast.error("Error al suspender", {
        description: err instanceof Error ? err.message : "Error desconocido",
      });
    }
  };

  // Reactivar tenant
  const handleReactivate = async () => {
    if (!tenant) return;

    try {
      const response = await fetch(`/api/tenants/${tenant.id}/reactivate`, {
        method: "POST",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al reactivar");
      }

      toast.success("Empresa reactivada");
      fetchTenant();
    } catch (err) {
      toast.error("Error al reactivar", {
        description: err instanceof Error ? err.message : "Error desconocido",
      });
    }
  };

  // Mostrar modal de eliminación
  const handleDelete = () => {
    if (!tenant) return;
    // Resetear el texto de confirmación cuando se abre el modal
    setDeleteConfirmText("");
    setShowDeleteDialog(true);
  };

  // Función helper para comparar nombres (normalizada)
  const isNameMatch = (input: string, tenantName: string | undefined): boolean => {
    if (!tenantName) return false;
    // Normalizar: trim, convertir a minúsculas y eliminar espacios múltiples
    const normalizedInput = input.trim().toLowerCase().replace(/\s+/g, " ");
    const normalizedName = tenantName.trim().toLowerCase().replace(/\s+/g, " ");
    return normalizedInput === normalizedName;
  };

  // Confirmar eliminación permanente
  const confirmDelete = async () => {
    // Protección contra doble clic
    if (!tenant || isDeleting) return;

    // Verificar que el texto de confirmación sea correcto usando la función helper
    if (!isNameMatch(deleteConfirmText, tenant.name)) {
      toast.error("El nombre de la empresa no coincide");
      return;
    }

    setIsDeleting(true);
    setShowDeleteDialog(false); // Cerrar el modal inmediatamente para evitar doble clic

    try {
      const response = await fetch(`/api/tenants/${tenant.id}/delete`, {
        method: "POST",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al eliminar la empresa");
      }

      const data = await response.json();

      toast.success("Empresa eliminada permanentemente", {
        description: `${data.deletedName} ha sido eliminada junto con todos sus datos`,
      });

      // Redirigir a la lista de empresas
      router.push("/dashboard/empresas");
    } catch (err) {
      toast.error("Error al eliminar la empresa", {
        description: err instanceof Error ? err.message : "Error desconocido",
      });
      setIsDeleting(false);
    }
  };

  // Impersonar (acceder como admin del tenant)
  const handleImpersonate = async () => {
    if (!tenant) return;

    // TODO: Implementar impersonacion
    toast.info("Funcionalidad proximamente", {
      description: "La impersonacion estara disponible pronto",
    });
  };

  // Resetear password del usuario principal del tenant
  const handleResetPassword = async (): Promise<string> => {
    if (!tenant) throw new Error("Tenant no encontrado");

    // Generar un password temporal aleatorio
    const tempPassword = `Temp${Math.random().toString(36).substring(2, 8)}${Math.random().toString(36).substring(2, 4).toUpperCase()}!`;

    try {
      // Aqui iria la llamada al API para resetear el password
      // Por ahora solo retornamos el password generado
      // TODO: Implementar endpoint /api/tenants/[id]/reset-password

      // Simulacion de llamada al API
      await new Promise((resolve) => setTimeout(resolve, 500));

      return tempPassword;
    } catch (error) {
      throw new Error("Error al resetear el password");
    }
  };

  // Enviar credenciales por email al usuario del tenant
  const handleSendCredentials = async () => {
    if (!tenant) throw new Error("Tenant no encontrado");

    try {
      // TODO: Implementar endpoint /api/tenants/[id]/send-credentials
      // Por ahora solo simulamos el envio
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // La implementacion real haria:
      // const response = await fetch(`/api/tenants/${tenant.id}/send-credentials`, {
      //   method: "POST",
      // });
      // if (!response.ok) throw new Error("Error al enviar credenciales");
    } catch (error) {
      throw new Error("Error al enviar las credenciales");
    }
  };

  // Loading
  if (isLoading) {
    return <LoadingSpinner size="sm" />;
  }

  // Error
  if (error) {
    return (
      <div className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <Button variant="ghost" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver
          </Button>
        </div>
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center dark:border-red-800 dark:bg-red-900/20">
          <p className="text-red-600 dark:text-red-400">{error.message}</p>
          <Button variant="outline" className="mt-4" onClick={fetchTenant}>
            Reintentar
          </Button>
        </div>
      </div>
    );
  }

  // No encontrado
  if (!tenant) {
    return (
      <div className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <Button variant="ghost" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver
          </Button>
        </div>
        <div className="rounded-lg border p-6 text-center">
          <p className="text-gray-500">Empresa no encontrada</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" onClick={() => router.push("/dashboard/empresas")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Empresas
        </Button>
        <span className="text-gray-400">/</span>
        <span className="text-gray-600 dark:text-gray-300">{tenant.name}</span>
      </div>

      {/* Detalle del Tenant */}
      <TenantDetail
        tenant={tenant}
        metrics={metrics || undefined}
        onProvision={tenant.status === "PENDING" ? handleProvision : undefined}
        onSuspend={tenant.status === "ACTIVE" ? handleSuspend : undefined}
        onReactivate={tenant.status === "SUSPENDED" ? handleReactivate : undefined}
        onDelete={tenant.status === "SUSPENDED" ? handleDelete : undefined}
        canDelete={canDelete}
        onImpersonate={tenant.status === "ACTIVE" ? handleImpersonate : undefined}
        onResetPassword={handleResetPassword}
        onSendCredentials={handleSendCredentials}
      />

      {/* Tabs con información adicional */}
      <Tabs defaultValue="usuarios" className="mt-6">
        <TabsList>
          <TabsTrigger value="usuarios">Usuarios</TabsTrigger>
          <TabsTrigger value="ordenes">Órdenes de Trabajo</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
          <TabsTrigger value="configuracion">Configuración</TabsTrigger>
        </TabsList>

        <TabsContent value="usuarios" className="mt-4">
          <div className="rounded-lg border bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Usuarios del Tenant</h3>
              {tenant.status === "ACTIVE" && (
                <Button onClick={() => setShowInviteModal(true)}>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Invitar Usuario
                </Button>
              )}
            </div>
            {tenant.status === "ACTIVE" ? (
              <TenantUsersList
                key={usersListKey}
                tenantId={tenant.id}
                tenantAppType={tenant.appType}
                currentUserRole="ADM1" // Los admins de Amaxoft tienen permisos completos
                currentUserRoleLevel={100} // Nivel máximo para admin Amaxoft
              />
            ) : (
              <p className="text-gray-500">
                El tenant debe estar activo para ver y gestionar usuarios
              </p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="ordenes" className="mt-4">
          <div className="rounded-lg border bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 text-lg font-semibold">Órdenes de Trabajo</h3>
            <p className="text-gray-500">
              {tenant.status === "ACTIVE"
                ? "Próximamente: Lista de órdenes de trabajo del tenant"
                : "El tenant debe estar activo para ver órdenes"}
            </p>
          </div>
        </TabsContent>

        <TabsContent value="logs" className="mt-4">
          <div className="rounded-lg border bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 text-lg font-semibold">Logs de Actividad</h3>
            <p className="text-gray-500">
              Próximamente: Historial de actividad y cambios del tenant
            </p>
          </div>
        </TabsContent>

        <TabsContent value="configuracion" className="mt-4">
          <div className="rounded-lg border bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 text-lg font-semibold">Configuración</h3>
            <p className="text-gray-500">Próximamente: Configuración avanzada del tenant</p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Diálogo de confirmación de suspensión */}
      <AlertDialog open={showSuspendDialog} onOpenChange={setShowSuspendDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Suspender empresa?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de suspender {tenant?.name}? Esta acción deshabilitará temporalmente el
              acceso de la empresa al sistema.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmSuspend} className="bg-red-600 hover:bg-red-700">
              Suspender
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Diálogo de confirmación de eliminación permanente */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Eliminar Empresa Permanentemente
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-4">
                <div className="rounded-lg border-2 border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
                  <p className="font-semibold text-red-700 dark:text-red-400">
                    ⚠️ ADVERTENCIA: Esta acción es IRREVERSIBLE
                  </p>
                  <ul className="mt-2 list-inside list-disc text-sm text-red-600 dark:text-red-400">
                    <li>Se eliminará toda la base de datos de la empresa</li>
                    <li>Se eliminarán todos los usuarios y sus accesos</li>
                    <li>Se eliminarán todas las órdenes de trabajo y proyectos</li>
                    <li>Se eliminará toda la información de configuración</li>
                    <li>Esta información NO puede ser recuperada</li>
                  </ul>
                </div>

                <div>
                  <p className="mb-2 text-sm text-gray-600 dark:text-gray-400">
                    Para confirmar la eliminación, escribe el nombre exacto de la empresa:
                  </p>
                  <p className="mb-2 font-mono text-sm font-semibold text-gray-900 dark:text-white">
                    {tenant?.name}
                  </p>
                  <Input
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder="Escribe el nombre de la empresa"
                    className="border-red-300 focus:border-red-500 focus:ring-red-500"
                    disabled={isDeleting}
                  />
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                confirmDelete();
              }}
              disabled={
                isDeleting ||
                !tenant ||
                !isNameMatch(deleteConfirmText, tenant.name)
              }
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Eliminando...
                </>
              ) : (
                "Eliminar Permanentemente"
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Modal de invitación de usuario */}
      <InviteUserModal
        open={showInviteModal}
        onOpenChange={setShowInviteModal}
        tenantId={tenant.id}
        tenantName={tenant.name}
        appType={tenant.appType}
        currentUserRole="ADM1"
        currentUserRoleLevel={100} // Nivel máximo para admin Amaxoft
        onSuccess={() => {
          setUsersListKey((k) => k + 1); // Refrescar lista de usuarios
          toast.success("Invitación enviada correctamente");
        }}
      />
    </div>
  );
}
