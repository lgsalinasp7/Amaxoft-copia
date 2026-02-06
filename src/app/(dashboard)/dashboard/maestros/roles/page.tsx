/**
 * Página de Gestión de Roles - Lista de Tipos de App
 *
 * Solo accesible por administradores de Amaxoft (ADM2, CEO1, CEO2, CEO3, CEOM).
 * Ubicada en el módulo Maestros para centralizar configuraciones dinámicas.
 */

"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Settings,
  Users,
  Shield,
  ChevronRight,
  Loader2,
  AlertCircle,
  Sparkles,
  ArrowLeft,
  FolderKanban,
  Briefcase,
} from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { toast } from "sonner";
import { useApiQuery } from "@/hooks/useApiQuery";
import { productRegistry } from "@/registry";

interface AppTypeConfig {
  id: string;
  appType: string;
  name: string;
  description: string | null;
  isActive: boolean;
  _count?: {
    roles: number;
    permissions: number;
    tenants: number;
  };
}

export default function RolesPage() {
  const router = useRouter();
  const [initializing, setInitializing] = useState(false);

  const {
    data: appTypesData,
    isLoading: loading,
    refetch,
  } = useApiQuery<AppTypeConfig[]>("/api/admin/roles");

  // Los datos ya vienen filtrados y normalizados desde el endpoint
  // Solo usar el registry como fallback adicional por seguridad
  // Usar useMemo para evitar recrear el array en cada render
  const appTypes = useMemo(() => {
    return (appTypesData || []).map((appType) => {
      const product = productRegistry[appType.appType];
      return {
        ...appType,
        name: product?.name || appType.name,
        description: product?.description || appType.description || appType.appType,
      };
    });
  }, [appTypesData]);

  const handleInitialize = async () => {
    setInitializing(true);
    try {
      const response = await fetch("/api/admin/roles/initialize", {
        method: "POST",
      });
      const data = await response.json();

      if (data.success) {
        toast.success("Tipos de app inicializados correctamente");
        refetch();
      } else {
        toast.error(data.error || "Error al inicializar");
      }
    } catch (error) {
      toast.error("Error de conexión");
    } finally {
      setInitializing(false);
    }
  };

  const getAppTypeIcon = (appType: string) => {
    switch (appType) {
      case "adm-gerencial":
        return <Briefcase className="h-6 w-6" />;
      case "adm-proyectos":
        return <FolderKanban className="h-6 w-6" />;
      case "adm-reservas":
        return <Users className="h-6 w-6" />;
      case "gestion-adm":
        return <Settings className="h-6 w-6" />;
      case "pos":
        return <Shield className="h-6 w-6" />;
      default:
        return <Settings className="h-6 w-6" />;
    }
  };

  const getAppTypeColor = (appType: string) => {
    switch (appType) {
      case "adm-gerencial":
        return "from-blue-500 to-indigo-600";
      case "adm-proyectos":
        return "from-purple-500 to-violet-600";
      case "adm-reservas":
        return "from-pink-500 to-rose-600";
      case "gestion-adm":
        return "from-gray-500 to-gray-600";
      case "pos":
        return "from-green-500 to-emerald-600";
      default:
        return "from-gray-500 to-gray-600";
    }
  };

  if (loading) {
    return <LoadingSpinner size="sm" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard/maestros")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Roles de Tenant</h1>
            <p className="text-gray-500 dark:text-gray-400">
              Configura los roles y permisos para cada tipo de aplicación
            </p>
          </div>
        </div>
        {appTypes.length === 0 && (
          <Button onClick={handleInitialize} disabled={initializing}>
            {initializing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Inicializando...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Inicializar Tipos de App
              </>
            )}
          </Button>
        )}
      </div>

      {/* Info Card */}
      <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20">
        <CardContent className="flex items-start gap-4 p-4">
          <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-800">
            <Shield className="h-5 w-5 text-blue-600 dark:text-blue-300" />
          </div>
          <div>
            <p className="font-medium text-blue-900 dark:text-blue-100">
              Sistema de Roles Dinámicos
            </p>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              Define roles y permisos específicos para cada tipo de aplicación. Los propietarios de
              tenants podrán asignar estos roles a sus usuarios.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* App Types Grid */}
      {appTypes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-gray-300 mb-4" />
            <p className="text-gray-500 text-center mb-4">
              No hay tipos de aplicación configurados.
              <br />
              Haz clic en &quot;Inicializar Tipos de App&quot; para crear la configuración inicial.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {appTypes.map((appType) => (
            <Card
              key={appType.id}
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => router.push(`/dashboard/maestros/roles/${appType.id}`)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div
                    className={`rounded-lg bg-gradient-to-br ${getAppTypeColor(appType.appType)} p-3 text-white`}
                  >
                    {getAppTypeIcon(appType.appType)}
                  </div>
                  <Badge variant={appType.isActive ? "default" : "secondary"}>
                    {appType.isActive ? "Activo" : "Inactivo"}
                  </Badge>
                </div>
                <CardTitle className="mt-4">{appType.name}</CardTitle>
                <CardDescription>{appType.description || appType.appType}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex gap-4">
                    <span className="flex items-center gap-1">
                      <Shield className="h-4 w-4" />
                      {appType._count?.roles || 0} roles
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {appType._count?.tenants || 0} tenants
                    </span>
                  </div>
                  <ChevronRight className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
