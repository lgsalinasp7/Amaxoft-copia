"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Bell, Search, User, LogOut, Settings, ChevronRight, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";

interface TenantHeaderProps {
  tenant: {
    name: string;
    slug: string;
  };
}

// Función para generar breadcrumbs desde el pathname
function getBreadcrumbs(pathname: string, tenantSlug: string) {
  const segments = pathname.split("/").filter(Boolean);
  const tenantIndex = segments.findIndex((s) => s === tenantSlug);
  const relevantSegments = segments.slice(tenantIndex + 1);

  const breadcrumbMap: Record<string, string> = {
    proyectos: "Proyectos",
    nuevo: "Nuevo",
    ordenes: "Órdenes de Trabajo",
    configuracion: "Configuración",
    reportes: "Reportes",
    usuarios: "Usuarios",
    materiales: "Materiales",
    plantillas: "Plantillas",
  };

  return relevantSegments.map((segment, index) => ({
    label: breadcrumbMap[segment] || segment,
    href: `/tenant/${tenantSlug}/${relevantSegments.slice(0, index + 1).join("/")}`,
    isLast: index === relevantSegments.length - 1,
  }));
}

export function TenantHeader({ tenant }: TenantHeaderProps) {
  const pathname = usePathname();
  const breadcrumbs = getBreadcrumbs(pathname || "", tenant.slug);

  // TODO: Obtener usuario actual del tenant
  const user = {
    name: "Usuario",
    email: "usuario@ejemplo.com",
    rol: "ADMIN",
    initials: "UA",
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 w-full">
      {/* Barra principal */}
      <div className="flex h-16 items-center justify-between px-4 md:px-6 lg:px-8">
        {/* Lado izquierdo: Breadcrumbs */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {/* Breadcrumbs - Desktop */}
          <nav className="hidden md:flex items-center gap-1 text-sm">
            <Link
              href={`/tenant/${tenant.slug}`}
              className="flex items-center gap-1 text-gray-500 hover:text-gray-900 transition-colors"
            >
              <Home className="h-4 w-4" />
              <span className="sr-only">Inicio</span>
            </Link>

            {breadcrumbs.map((crumb, index) => (
              <React.Fragment key={crumb.href}>
                <ChevronRight className="h-4 w-4 text-gray-400" />
                {crumb.isLast ? (
                  <span className="font-medium text-gray-900 truncate max-w-[200px]">
                    {crumb.label}
                  </span>
                ) : (
                  <Link
                    href={crumb.href}
                    className="text-gray-500 hover:text-gray-900 transition-colors truncate max-w-[150px]"
                  >
                    {crumb.label}
                  </Link>
                )}
              </React.Fragment>
            ))}

            {breadcrumbs.length === 0 && (
              <span className="font-medium text-gray-900">Dashboard</span>
            )}
          </nav>

          {/* Título en mobile */}
          <h1 className="md:hidden font-semibold text-gray-900 truncate">
            {breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1]?.label : "Dashboard"}
          </h1>
        </div>

        {/* Lado derecho: Acciones */}
        <div className="flex items-center gap-1 md:gap-2">
          {/* Buscador - Desktop */}
          <div className="relative hidden lg:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              type="search"
              placeholder="Buscar..."
              className="w-52 xl:w-64 pl-9 h-9 bg-gray-50 border-gray-200 focus:bg-white transition-colors"
            />
          </div>

          {/* Botón de búsqueda en mobile/tablet */}
          <Button variant="ghost" size="icon" className="lg:hidden h-9 w-9">
            <Search className="h-5 w-5 text-gray-600" />
            <span className="sr-only">Buscar</span>
          </Button>

          {/* Separador visual */}
          <div className="hidden md:block h-6 w-px bg-gray-200 mx-1" />

          {/* Notificaciones */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative h-9 w-9">
                <Bell className="h-5 w-5 text-gray-600" />
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white ring-2 ring-white">
                  3
                </span>
                <span className="sr-only">Notificaciones</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>Notificaciones</span>
                <Badge variant="secondary" className="text-xs">
                  3 nuevas
                </Badge>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="py-2 px-3 text-sm text-gray-500 text-center">
                No hay notificaciones nuevas
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Separador visual */}
          <div className="hidden md:block h-6 w-px bg-gray-200 mx-1" />

          {/* Menú de usuario */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex items-center gap-2.5 h-9 px-2 md:px-3 hover:bg-gray-100 rounded-lg"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white font-medium text-sm flex-shrink-0 shadow-sm">
                  {user.initials}
                </div>
                <div className="hidden md:flex flex-col items-start">
                  <span className="text-sm font-medium text-gray-900 leading-tight">
                    {user.name}
                  </span>
                  <span className="text-xs text-gray-500 leading-tight">{user.rol}</span>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <div className="px-3 py-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white font-medium">
                    {user.initials}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-900">{user.name}</span>
                    <span className="text-xs text-gray-500">{user.email}</span>
                  </div>
                </div>
              </div>
              <div className="py-1">
                <DropdownMenuItem className="cursor-pointer">
                  <User className="mr-2.5 h-4 w-4 text-gray-500" />
                  <span>Mi Perfil</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer">
                  <Settings className="mr-2.5 h-4 w-4 text-gray-500" />
                  <span>Configuración</span>
                </DropdownMenuItem>
              </div>
              <DropdownMenuSeparator />
              <div className="py-1">
                <DropdownMenuItem className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50">
                  <LogOut className="mr-2.5 h-4 w-4" />
                  <span>Cerrar Sesión</span>
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
