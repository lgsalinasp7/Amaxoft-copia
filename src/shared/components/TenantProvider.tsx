/**
 * Provider de contexto para tenants
 *
 * Proporciona información del tenant actual a todos los componentes hijos.
 * Se usa en el layout de las rutas de tenant.
 */

"use client";

import React, { createContext, useContext, useMemo } from "react";
import type { TenantContext as TenantContextType } from "../types";

interface TenantProviderProps {
  children: React.ReactNode;
  slug?: string;
  tenantId: string;
  tenantSlug: string;
  tenantName: string;
  appType?: string;
}

interface TenantContextValue {
  tenant: TenantContextType | null;
  tenantSlug: string;
  appType: string;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

const TenantContext = createContext<TenantContextValue | null>(null);

export function TenantProvider({
  children,
  tenantId,
  tenantSlug,
  tenantName,
  appType = "gestion-adm",
}: TenantProviderProps) {
  // Crear objeto tenant a partir de los props
  const tenant = useMemo<TenantContextType>(
    () => ({
      id: tenantId,
      slug: tenantSlug,
      name: tenantName,
      status: "ACTIVE" as const,
      plan: "ADM-001",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
    [tenantId, tenantSlug, tenantName]
  );

  // No-op refetch cuando los datos vienen del server
  const refetch = async () => {
    // En este caso, los datos vienen del layout del servidor
    // No necesitamos refetch
  };

  return (
    <TenantContext.Provider
      value={{
        tenant,
        tenantSlug,
        appType,
        isLoading: false,
        error: null,
        refetch,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
}

/**
 * Hook para acceder al contexto del tenant
 */
export function useTenant(): TenantContextValue {
  const context = useContext(TenantContext);

  if (!context) {
    throw new Error("useTenant debe usarse dentro de un TenantProvider");
  }

  return context;
}

/**
 * Hook para obtener el tenant (sin loading/error)
 */
export function useTenantInfo(): TenantContextType | null {
  const { tenant } = useTenant();
  return tenant;
}

export default TenantProvider;
