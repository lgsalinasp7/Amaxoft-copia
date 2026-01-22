/**
 * Hook para la Sesión del Tenant Actual
 *
 * Obtiene información del tenant y el rol del usuario en ese tenant.
 * Útil para componentes dentro de /tenant/[slug]/* que necesitan
 * saber qué permisos tiene el usuario actual.
 *
 * @example
 * ```tsx
 * const { tenant, userRole, isLoading } = useTenantSession();
 *
 * if (isLoading) return <Spinner />;
 *
 * const canInvite = ["ADM1", "ADM2", "CEO1", "PROPIETARIO"].includes(userRole);
 * ```
 */

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";

export interface TenantSessionData {
  id: string;
  slug: string;
  name: string;
  status: string;
  appType: string;
  plan: string;
  logoUrl?: string;
}

export interface TenantUserData {
  id: string;
  name: string;
  email: string;
  code?: string;
  profilePhoto?: string | null;
  image?: string | null;
}

interface UseTenantSessionReturn {
  /** Datos del tenant */
  tenant: TenantSessionData | null;
  /** Rol del usuario en este tenant */
  userRole: string | null;
  /** Datos del usuario autenticado */
  user: TenantUserData | null;
  /** Estado de carga */
  isLoading: boolean;
  /** Mensaje de error si existe */
  error: string | null;
  /** Función para recargar */
  refetch: () => Promise<void>;
}

export function useTenantSession(): UseTenantSessionReturn {
  const params = useParams();
  const slug = (params?.slug as string) || "";

  const [tenant, setTenant] = useState<TenantSessionData | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [user, setUser] = useState<TenantUserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSession = useCallback(async () => {
    if (!slug) {
      setTenant(null);
      setUserRole(null);
      setUser(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Obtener la sesión del tenant actual
      const response = await fetch(`/api/tenant/${slug}/session`);

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("No tienes acceso a este tenant");
        }
        if (response.status === 404) {
          throw new Error("Tenant no encontrado");
        }
        throw new Error("Error al cargar la sesión");
      }

      const data = await response.json();

      if (data.success) {
        setTenant(data.tenant);
        setUserRole(data.userRole || "COLABORADOR");
        setUser(data.user || null);
      } else {
        throw new Error(data.error || "Error desconocido");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Error al cargar la sesión";
      setError(errorMessage);
      setTenant(null);
      setUserRole(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  return {
    tenant,
    userRole,
    user,
    isLoading,
    error,
    refetch: fetchSession,
  };
}

export default useTenantSession;
