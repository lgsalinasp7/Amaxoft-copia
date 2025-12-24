/**
 * Provider de contexto para tenants
 *
 * Proporciona información del tenant actual a todos los componentes hijos.
 * Se usa en el layout de las rutas de tenant.
 */

"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { TenantContext as TenantContextType } from "../types";

interface TenantProviderProps {
  children: React.ReactNode;
  slug: string;
}

interface TenantContextValue {
  tenant: TenantContextType | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

const TenantContext = createContext<TenantContextValue | null>(null);

export function TenantProvider({ children, slug }: TenantProviderProps) {
  const [tenant, setTenant] = useState<TenantContextType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTenant = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/tenant/${slug}/info`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Empresa no encontrada");
        }
        throw new Error("Error al cargar información de la empresa");
      }

      const data = await response.json();
      setTenant(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Error desconocido"));
      setTenant(null);
    } finally {
      setIsLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    if (slug) {
      fetchTenant();
    }
  }, [slug, fetchTenant]);

  return (
    <TenantContext.Provider
      value={{
        tenant,
        isLoading,
        error,
        refetch: fetchTenant,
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

