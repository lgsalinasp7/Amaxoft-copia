/**
 * Hook para validación de permisos en el cliente
 *
 * Proporciona funciones para verificar permisos del usuario en el tenant actual.
 */

"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useTenantSession } from "@/hooks/useTenantSession";

interface UsePermissionsReturn {
  permissions: string[];
  hasPermission: (code: string) => boolean;
  hasAnyPermission: (codes: string[]) => boolean;
  hasAllPermissions: (codes: string[]) => boolean;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function usePermissions(): UsePermissionsReturn {
  const { tenant, isLoading: tenantLoading } = useTenantSession();
  const tenantId = tenant?.id || null;
  const [permissions, setPermissions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPermissions = useCallback(async () => {
    if (!tenantId || tenantLoading) {
      setPermissions([]);
      setIsLoading(tenantLoading);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/tenant-auth/permissions?tenantId=${tenantId}`);
      const data = await response.json();

      if (data.success) {
        setPermissions(data.data.permissions || []);
      } else {
        setError(data.error || "Error al cargar permisos");
        setPermissions([]);
      }
    } catch (err) {
      setError("Error de conexión");
      setPermissions([]);
    } finally {
      setIsLoading(false);
    }
  }, [tenantId, tenantLoading]);

  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  const hasPermission = useCallback(
    (code: string): boolean => {
      // Si tiene permiso "*" (wildcard), tiene todos los permisos
      if (permissions.includes("*")) return true;
      return permissions.includes(code);
    },
    [permissions]
  );

  const hasAnyPermission = useCallback(
    (codes: string[]): boolean => {
      if (permissions.includes("*")) return true;
      return codes.some((code) => permissions.includes(code));
    },
    [permissions]
  );

  const hasAllPermissions = useCallback(
    (codes: string[]): boolean => {
      if (permissions.includes("*")) return true;
      return codes.every((code) => permissions.includes(code));
    },
    [permissions]
  );

  return useMemo(
    () => ({
      permissions,
      hasPermission,
      hasAnyPermission,
      hasAllPermissions,
      isLoading,
      error,
      refetch: fetchPermissions,
    }),
    [
      permissions,
      hasPermission,
      hasAnyPermission,
      hasAllPermissions,
      isLoading,
      error,
      fetchPermissions,
    ]
  );
}

/**
 * Hook para verificar un permiso específico
 * Útil para casos simples donde solo se necesita verificar un permiso
 */
export function useHasPermission(permissionCode: string): {
  hasPermission: boolean;
  isLoading: boolean;
} {
  const { hasPermission, isLoading } = usePermissions();

  return {
    hasPermission: hasPermission(permissionCode),
    isLoading,
  };
}

/**
 * Hook para verificar múltiples permisos
 */
export function useHasAnyPermission(permissionCodes: string[]): {
  hasPermission: boolean;
  isLoading: boolean;
} {
  const { hasAnyPermission, isLoading } = usePermissions();

  return {
    hasPermission: hasAnyPermission(permissionCodes),
    isLoading,
  };
}
