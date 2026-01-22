/**
 * ProtectedTenantPage - Componente para proteger páginas de tenant
 *
 * Envuelve el contenido de una página y valida que el usuario tenga el permiso requerido.
 * Si no tiene permiso, muestra el componente AccessDenied.
 */

"use client";

import { ReactNode } from "react";
import { usePermissions } from "@/hooks/usePermissions";
import { AccessDenied } from "./AccessDenied";
import { Loader2 } from "lucide-react";

interface ProtectedTenantPageProps {
  /**
   * Permiso requerido para ver la página (ej: "ordenes.ver")
   */
  permission: string;

  /**
   * Lista de permisos - el usuario debe tener al menos uno
   */
  anyOf?: string[];

  /**
   * Lista de permisos - el usuario debe tener todos
   */
  allOf?: string[];

  /**
   * Contenido de la página
   */
  children: ReactNode;

  /**
   * Contenido personalizado mientras carga
   */
  loadingContent?: ReactNode;

  /**
   * Contenido personalizado si no tiene permiso
   */
  fallback?: ReactNode;

  /**
   * Título de la página (para mostrar en AccessDenied)
   */
  pageTitle?: string;
}

export function ProtectedTenantPage({
  permission,
  anyOf,
  allOf,
  children,
  loadingContent,
  fallback,
  pageTitle,
}: ProtectedTenantPageProps) {
  const { hasPermission, hasAnyPermission, hasAllPermissions, isLoading, permissions } =
    usePermissions();

  // Estado de carga
  if (isLoading) {
    if (loadingContent) {
      return <>{loadingContent}</>;
    }

    return (
      <div className="flex h-[50vh] flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-4" />
        <p className="text-gray-500">Verificando permisos...</p>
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

  // Sin acceso - mostrar fallback o AccessDenied
  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <AccessDenied
      permission={permission || (anyOf ? anyOf.join(" o ") : allOf?.join(" y "))}
      pageTitle={pageTitle}
    />
  );
}

/**
 * HOC para proteger una página completa con permisos
 */
export function withTenantPermission<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  permission: string,
  pageTitle?: string
) {
  return function ProtectedPage(props: P) {
    return (
      <ProtectedTenantPage permission={permission} pageTitle={pageTitle}>
        <WrappedComponent {...props} />
      </ProtectedTenantPage>
    );
  };
}
