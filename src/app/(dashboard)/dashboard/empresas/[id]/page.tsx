/**
 * Página de Detalle de Empresa (Tenant)
 *
 * Muestra información completa del tenant, métricas,
 * usuarios y permite acciones de gestión.
 */

"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, RefreshCw, UserPlus } from "lucide-react";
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

export default function EmpresaDetailPage() {
  const params = useParams();
  const router = useRouter();
  const tenantId = (params?.id as string) || "";

  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [metrics, setMetrics] = useState<TenantMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [showSuspendDialog, setShowSuspendDialog] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [usersListKey, setUsersListKey] = useState(0); // Para refrescar la lista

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
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="flex items-center gap-2">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span>Cargando empresa...</span>
        </div>
      </div>
    );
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
