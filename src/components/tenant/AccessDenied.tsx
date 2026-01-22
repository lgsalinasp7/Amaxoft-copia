/**
 * AccessDenied - Página de acceso denegado
 *
 * Se muestra cuando un usuario intenta acceder a una página sin los permisos necesarios.
 */

"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldX, ArrowLeft, Home, Mail } from "lucide-react";
import { useTenantSession } from "@/hooks/useTenantSession";

interface AccessDeniedProps {
  /**
   * Permiso que falta (para información)
   */
  permission?: string;

  /**
   * Título de la página a la que intentó acceder
   */
  pageTitle?: string;

  /**
   * Mostrar botón de contactar administrador
   */
  showContactAdmin?: boolean;

  /**
   * Mensaje personalizado
   */
  message?: string;
}

export function AccessDenied({
  permission,
  pageTitle,
  showContactAdmin = true,
  message,
}: AccessDeniedProps) {
  const router = useRouter();
  const { tenant } = useTenantSession();

  const handleGoBack = () => {
    router.back();
  };

  const handleGoToDashboard = () => {
    if (tenant?.slug) {
      router.push(`/tenant/${tenant.slug}`);
    } else {
      router.push("/select-tenant");
    }
  };

  const handleContactAdmin = () => {
    // Aquí podría abrir un modal de contacto o redirigir a soporte
    // Por ahora, simplemente mostramos un toast o redirigimos a una página de contacto
    window.location.href = "mailto:soporte@amaxoft.com?subject=Solicitud de acceso";
  };

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="pb-4">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20">
            <ShieldX className="h-8 w-8 text-red-600 dark:text-red-400" />
          </div>
          <CardTitle className="text-xl">Acceso Denegado</CardTitle>
          <CardDescription className="text-base">
            {message ||
              `No tienes permisos para acceder a ${pageTitle ? `"${pageTitle}"` : "esta sección"}.`}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {permission && (
            <div className="rounded-lg bg-gray-100 dark:bg-gray-800 p-3">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Permiso requerido:</p>
              <code className="text-sm font-mono text-gray-700 dark:text-gray-300">
                {permission}
              </code>
            </div>
          )}

          <p className="text-sm text-gray-500 dark:text-gray-400">
            Si crees que deberías tener acceso, contacta al administrador de tu organización para
            que te asigne los permisos necesarios.
          </p>

          <div className="flex flex-col gap-2 pt-2">
            <Button onClick={handleGoToDashboard} className="w-full">
              <Home className="mr-2 h-4 w-4" />
              Ir al Dashboard
            </Button>

            <Button variant="outline" onClick={handleGoBack} className="w-full">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver Atrás
            </Button>

            {showContactAdmin && (
              <Button variant="ghost" onClick={handleContactAdmin} className="w-full">
                <Mail className="mr-2 h-4 w-4" />
                Contactar Administrador
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * AccessDeniedInline - Versión compacta para usar dentro de secciones
 */
export function AccessDeniedInline({ permission }: { permission?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20 p-4">
      <ShieldX className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0" />
      <div>
        <p className="text-sm font-medium text-red-800 dark:text-red-200">Sin permisos</p>
        <p className="text-xs text-red-600 dark:text-red-400">
          {permission
            ? `Necesitas el permiso "${permission}" para ver esto.`
            : "No tienes acceso a esta sección."}
        </p>
      </div>
    </div>
  );
}
