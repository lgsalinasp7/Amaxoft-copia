/**
 * PermissionGate - Componente de protección por permisos
 *
 * Renderiza sus hijos solo si el usuario tiene los permisos requeridos.
 */

"use client";

import { ReactNode } from "react";
import { usePermissions } from "@/hooks/usePermissions";
import { Loader2, Lock } from "lucide-react";

interface PermissionGateProps {
  /**
   * Permiso requerido (código único)
   */
  permission?: string;

  /**
   * Lista de permisos - el usuario debe tener al menos uno
   */
  anyOf?: string[];

  /**
   * Lista de permisos - el usuario debe tener todos
   */
  allOf?: string[];

  /**
   * Contenido a mostrar si tiene permiso
   */
  children: ReactNode;

  /**
   * Contenido a mostrar mientras carga
   */
  loading?: ReactNode;

  /**
   * Contenido a mostrar si no tiene permiso
   * Si no se proporciona, no renderiza nada
   */
  fallback?: ReactNode;

  /**
   * Mostrar un indicador de acceso denegado por defecto
   * Solo aplica si no se proporciona fallback
   */
  showDenied?: boolean;
}

export function PermissionGate({
  permission,
  anyOf,
  allOf,
  children,
  loading,
  fallback,
  showDenied = false,
}: PermissionGateProps) {
  const { hasPermission, hasAnyPermission, hasAllPermissions, isLoading } = usePermissions();

  // Estado de carga
  if (isLoading) {
    if (loading) {
      return <>{loading}</>;
    }
    return (
      <div className="flex items-center justify-center p-2">
        <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
      </div>
    );
  }

  // Verificar permisos
  let hasAccess = false;

  if (permission) {
    hasAccess = hasPermission(permission);
  } else if (anyOf && anyOf.length > 0) {
    hasAccess = hasAnyPermission(anyOf);
  } else if (allOf && allOf.length > 0) {
    hasAccess = hasAllPermissions(allOf);
  } else {
    // Si no se especifican permisos, permitir acceso
    hasAccess = true;
  }

  // Si tiene acceso, mostrar contenido
  if (hasAccess) {
    return <>{children}</>;
  }

  // Sin acceso - mostrar fallback o nada
  if (fallback) {
    return <>{fallback}</>;
  }

  if (showDenied) {
    return (
      <div className="flex items-center gap-2 p-2 text-sm text-gray-400">
        <Lock className="h-4 w-4" />
        <span>Sin permisos</span>
      </div>
    );
  }

  return null;
}

/**
 * HOC para proteger un componente con permisos
 */
export function withPermission<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  permissionCode: string
) {
  return function ProtectedComponent(props: P) {
    return (
      <PermissionGate permission={permissionCode}>
        <WrappedComponent {...props} />
      </PermissionGate>
    );
  };
}

/**
 * Componente para ocultar elementos sin permiso
 * No muestra nada si no tiene permiso (más simple que PermissionGate)
 */
export function IfHasPermission({
  permission,
  children,
}: {
  permission: string;
  children: ReactNode;
}) {
  const { hasPermission, isLoading } = usePermissions();

  if (isLoading) return null;
  if (!hasPermission(permission)) return null;

  return <>{children}</>;
}

/**
 * Componente para mostrar solo si NO tiene un permiso
 */
export function IfNotHasPermission({
  permission,
  children,
}: {
  permission: string;
  children: ReactNode;
}) {
  const { hasPermission, isLoading } = usePermissions();

  if (isLoading) return null;
  if (hasPermission(permission)) return null;

  return <>{children}</>;
}
