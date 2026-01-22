/**
 * Página Hub de Maestros
 *
 * Centro de configuración dinámica de la plataforma Amaxoft.
 * Solo accesible por administradores de alto nivel (ADM2, CEO1, CEO2, CEO3, CEOM).
 */

"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Users,
  Database,
  Settings,
  ChevronRight,
  Package,
  Layers,
  Lock,
} from "lucide-react";

interface MaestroCard {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  status: "active" | "coming-soon";
  color: string;
  features: string[];
}

const maestros: MaestroCard[] = [
  {
    id: "roles",
    title: "Roles de Tenant",
    description:
      "Define roles y permisos dinámicos para cada tipo de aplicación (Gestión ADM, Reservas, POS).",
    icon: Shield,
    href: "/dashboard/maestros/roles",
    status: "active",
    color: "from-blue-500 to-indigo-600",
    features: [
      "Roles por tipo de app",
      "Permisos granulares",
      "Jerarquía de niveles",
      "Roles de sistema",
    ],
  },
  {
    id: "app-types",
    title: "Tipos de Aplicación",
    description: "Configura los tipos de aplicación disponibles para tenants.",
    icon: Layers,
    href: "#",
    status: "coming-soon",
    color: "from-purple-500 to-pink-600",
    features: ["Crear nuevos tipos", "Configurar schemas", "Definir menús"],
  },
  {
    id: "permissions",
    title: "Permisos Globales",
    description: "Define nuevos permisos que pueden ser asignados a roles.",
    icon: Lock,
    href: "#",
    status: "coming-soon",
    color: "from-green-500 to-emerald-600",
    features: ["Módulos de permisos", "Acciones CRUD", "Permisos especiales"],
  },
  {
    id: "categories",
    title: "Categorías de Producto",
    description: "Gestiona las categorías de productos de la tienda.",
    icon: Package,
    href: "#",
    status: "coming-soon",
    color: "from-orange-500 to-red-600",
    features: ["Categorías dinámicas", "Subcategorías", "Atributos"],
  },
];

export default function MaestrosPage() {
  const router = useRouter();

  const handleCardClick = (maestro: MaestroCard) => {
    if (maestro.status === "active") {
      router.push(maestro.href);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Maestros</h1>
        <p className="text-gray-500 dark:text-gray-400">
          Centro de configuración dinámica de la plataforma Amaxoft
        </p>
      </div>

      {/* Info Card */}
      <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20">
        <CardContent className="flex items-start gap-4 p-4">
          <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-800">
            <Database className="h-5 w-5 text-blue-600 dark:text-blue-300" />
          </div>
          <div>
            <p className="font-medium text-blue-900 dark:text-blue-100">
              Configuración Centralizada
            </p>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              Desde aquí puedes gestionar todas las configuraciones dinámicas de la plataforma. Los
              cambios realizados afectarán a todos los tenants según el tipo de aplicación.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Maestros Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {maestros.map((maestro) => {
          const Icon = maestro.icon;
          const isActive = maestro.status === "active";

          return (
            <Card
              key={maestro.id}
              className={`transition-all duration-200 ${
                isActive
                  ? "cursor-pointer hover:shadow-lg hover:scale-[1.02]"
                  : "opacity-60 cursor-not-allowed"
              }`}
              onClick={() => handleCardClick(maestro)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div
                    className={`rounded-lg bg-gradient-to-br ${maestro.color} p-3 text-white`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <Badge variant={isActive ? "default" : "secondary"}>
                    {isActive ? "Activo" : "Próximamente"}
                  </Badge>
                </div>
                <CardTitle className="mt-4">{maestro.title}</CardTitle>
                <CardDescription>{maestro.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {maestro.features.map((feature) => (
                      <Badge key={feature} variant="outline" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                  {isActive && (
                    <div className="flex items-center justify-end text-sm text-blue-600 dark:text-blue-400">
                      <span>Configurar</span>
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Stats Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Resumen de Configuración</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <Shield className="h-8 w-8 mx-auto text-blue-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-white">3</p>
              <p className="text-sm text-gray-500">Tipos de App</p>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <Users className="h-8 w-8 mx-auto text-purple-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-white">15+</p>
              <p className="text-sm text-gray-500">Roles Definidos</p>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <Lock className="h-8 w-8 mx-auto text-green-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-white">50+</p>
              <p className="text-sm text-gray-500">Permisos</p>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <Settings className="h-8 w-8 mx-auto text-orange-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-white">1</p>
              <p className="text-sm text-gray-500">Maestro Activo</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
