"use client";

import React from "react";
import { Bell, Search, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TenantHeaderProps {
  tenant: {
    name: string;
    slug: string;
  };
}

export function TenantHeader({ tenant }: TenantHeaderProps) {
  // TODO: Obtener usuario actual del tenant
  const user = {
    name: "Usuario",
    email: "usuario@ejemplo.com",
    rol: "ADMIN",
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 md:h-16 items-center justify-between border-b bg-white px-4 md:px-6 shadow-sm w-full">
      {/* Buscador */}
      <div className="flex items-center gap-4">
        {/* Buscador - Solo en tablet y desktop */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            type="search"
            placeholder="Buscar ordenes, actividades..."
            className="w-48 lg:w-64 pl-10"
          />
        </div>

        {/* Nombre del tenant en mobile - Solo visible en desktop ahora que hay header movil */}
        <div className="hidden lg:block">
          <h1 className="text-sm font-semibold text-gray-900 truncate max-w-[200px]">
            {tenant.name}
          </h1>
        </div>
      </div>

      {/* Acciones */}
      <div className="flex items-center gap-2 md:gap-4">
        {/* Boton de busqueda en mobile */}
        <Button variant="ghost" size="icon" className="md:hidden">
          <Search className="h-5 w-5 text-gray-600" />
        </Button>

        {/* Notificaciones */}
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5 text-gray-600" />
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
            3
          </span>
        </Button>

        {/* Menu de usuario */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 px-2 md:px-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 flex-shrink-0">
                <User className="h-4 w-4 text-blue-600" />
              </div>
              <div className="hidden text-left md:block">
                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-500">{user.rol}</p>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User className="mr-2 h-4 w-4" />
              Mi Perfil
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-600">
              <LogOut className="mr-2 h-4 w-4" />
              Cerrar Sesion
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
