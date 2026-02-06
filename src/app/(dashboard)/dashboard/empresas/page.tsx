/**
 * Página de Gestión de Empresas (Tenants)
 *
 * Panel de administración para ver, crear y gestionar
 * las empresas/tenants del sistema multi-tenant.
 */

"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Plus, Building2, Search, Filter, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TenantList, useTenants } from "@/modules/tenants";
import type { Tenant, TenantStatus, TenantPlan } from "@/modules/tenants";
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

export default function EmpresasPage() {
  const router = useRouter();
  const {
    tenants,
    isLoading,
    error,
    pagination,
    fetchTenants,
    provisionTenant,
    suspendTenant,
    filters,
    setFilters,
  } = useTenants();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<TenantStatus | "all">("all");
  const [planFilter, setPlanFilter] = useState<TenantPlan | "all">("all");
  const [summary, setSummary] = useState<{
    total: number;
    byStatus: Record<string, number>;
  } | null>(null);
  const [suspendDialog, setSuspendDialog] = useState<{ isOpen: boolean; tenant: Tenant | null }>({
    isOpen: false,
    tenant: null,
  });
  const isSuspendingRef = useRef(false);

  // Cargar resumen de tenants
  const fetchSummary = useCallback(async () => {
    try {
      const response = await fetch("/api/tenants/summary");
      if (response.ok) {
        const data = await response.json();
        setSummary(data);
      }
    } catch {
      // Ignorar errores del summary
    }
  }, []);

  // Cargar datos iniciales
  useEffect(() => {
    fetchTenants();
    fetchSummary();
  }, [fetchTenants, fetchSummary]);

  // Aplicar filtros
  const handleSearch = () => {
    setFilters({
      ...filters,
      search: searchTerm || undefined,
      status: statusFilter !== "all" ? statusFilter : undefined,
      plan: planFilter !== "all" ? planFilter : undefined,
      page: 1,
    });
    fetchTenants({
      search: searchTerm || undefined,
      status: statusFilter !== "all" ? statusFilter : undefined,
      plan: planFilter !== "all" ? planFilter : undefined,
      page: 1,
    });
  };

  // Manejar selección de tenant
  const handleSelectTenant = (tenant: Tenant) => {
    router.push(`/dashboard/empresas/${tenant.id}`);
  };

  // Manejar aprovisionamiento
  const handleProvision = async (tenant: Tenant) => {
    try {
      await provisionTenant(tenant.id);
      toast.success("Empresa aprovisionada", {
        description: `${tenant.name} está lista para usar`,
      });
      fetchSummary();
    } catch (err) {
      toast.error("Error al aprovisionar", {
        description: err instanceof Error ? err.message : "Error desconocido",
      });
    }
  };

  // Manejar suspensión
  const handleSuspend = (tenant: Tenant) => {
    setSuspendDialog({ isOpen: true, tenant });
  };

  // Confirmar suspensión
  const confirmSuspend = async () => {
    if (!suspendDialog.tenant || isSuspendingRef.current) return;

    const tenantName = suspendDialog.tenant.name;
    const tenantId = suspendDialog.tenant.id;

    // Marcar como procesando para evitar ejecuciones duplicadas
    isSuspendingRef.current = true;

    // Cerrar diálogo primero para evitar doble renderizado
    setSuspendDialog({ isOpen: false, tenant: null });

    try {
      // Usar toast.promise para manejar automáticamente el estado y evitar duplicados
      const suspendPromise = suspendTenant(tenantId).then(async () => {
        // Refrescar datos después de suspender exitosamente
        await Promise.all([fetchSummary(), fetchTenants()]);
      });

      await toast.promise(suspendPromise, {
        loading: "Suspendiendo empresa...",
        success: {
          title: "Empresa suspendida",
          description: `${tenantName} ha sido suspendida`,
        },
        error: {
          title: "Error al suspender",
          description: (err) => (err instanceof Error ? err.message : "Error desconocido"),
        },
      });
    } finally {
      // Resetear flag después de completar
      isSuspendingRef.current = false;
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Empresas</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Gestiona las empresas que usan el sistema ADM
          </p>
        </div>
        <Button onClick={() => router.push("/dashboard/empresas/nueva")}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva Empresa
        </Button>
      </div>

      {/* Resumen */}
      {summary && (
        <div className="grid gap-4 md:grid-cols-5">
          <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-blue-100 p-2 dark:bg-blue-900">
                <Building2 className="h-5 w-5 text-blue-600 dark:text-blue-300" />
              </div>
              <div>
                <p className="text-2xl font-bold">{summary.total}</p>
                <p className="text-sm text-gray-500">Total</p>
              </div>
            </div>
          </div>
          <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
            <p className="text-2xl font-bold text-green-600">{summary.byStatus?.ACTIVE || 0}</p>
            <p className="text-sm text-gray-500">Activas</p>
          </div>
          <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
            <p className="text-2xl font-bold text-yellow-600">{summary.byStatus?.PENDING || 0}</p>
            <p className="text-sm text-gray-500">Pendientes</p>
          </div>
          <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
            <p className="text-2xl font-bold text-red-600">{summary.byStatus?.SUSPENDED || 0}</p>
            <p className="text-sm text-gray-500">Suspendidas</p>
          </div>
          <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
            <p className="text-2xl font-bold text-gray-600">{summary.byStatus?.CANCELLED || 0}</p>
            <p className="text-sm text-gray-500">Canceladas</p>
          </div>
        </div>
      )}

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-4 rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        <div className="flex flex-1 items-center gap-2">
          <Search className="h-5 w-5 text-gray-400" />
          <Input
            placeholder="Buscar por nombre, slug o email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="max-w-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-gray-400" />
          <Select
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as TenantStatus | "all")}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="ACTIVE">Activos</SelectItem>
              <SelectItem value="PENDING">Pendientes</SelectItem>
              <SelectItem value="SUSPENDED">Suspendidos</SelectItem>
              <SelectItem value="CANCELLED">Cancelados</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={planFilter}
            onValueChange={(value) => setPlanFilter(value as TenantPlan | "all")}
          >
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Plan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="BASIC">Básico</SelectItem>
              <SelectItem value="PRO">Profesional</SelectItem>
              <SelectItem value="ENTERPRISE">Empresarial</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button onClick={handleSearch}>Buscar</Button>
        <Button
          variant="outline"
          onClick={() => {
            setSearchTerm("");
            setStatusFilter("all");
            setPlanFilter("all");
            fetchTenants({ page: 1 });
          }}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Limpiar
        </Button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
          <p className="text-red-600 dark:text-red-400">{error.message}</p>
        </div>
      )}

      {/* Lista de Tenants */}
      <TenantList
        tenants={tenants}
        isLoading={isLoading}
        onSelect={handleSelectTenant}
        onProvision={handleProvision}
        onSuspend={handleSuspend}
      />

      {/* Paginación */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Mostrando {tenants.length} de {pagination.total} empresas
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasPrev}
              onClick={() => {
                const newPage = pagination.page - 1;
                setFilters({ ...filters, page: newPage });
                fetchTenants({ ...filters, page: newPage });
              }}
            >
              Anterior
            </Button>
            <span className="flex items-center px-3 text-sm">
              Página {pagination.page} de {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasNext}
              onClick={() => {
                const newPage = pagination.page + 1;
                setFilters({ ...filters, page: newPage });
                fetchTenants({ ...filters, page: newPage });
              }}
            >
              Siguiente
            </Button>
          </div>
        </div>
      )}

      {/* Diálogo de confirmación de suspensión */}
      <AlertDialog
        open={suspendDialog.isOpen}
        onOpenChange={(open) => !open && setSuspendDialog({ isOpen: false, tenant: null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Suspender empresa?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de suspender {suspendDialog.tenant?.name}? Esta acción deshabilitará
              temporalmente el acceso de la empresa al sistema.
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
    </div>
  );
}
