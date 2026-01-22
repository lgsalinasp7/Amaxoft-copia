/**
 * Página de Gestión de Recursos Humanos del Tenant
 *
 * Permite gestionar los usuarios del tenant, sus roles y disponibilidad.
 */

"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash,
  UserCheck,
  UserX,
  Mail,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";

interface UsuarioTenant {
  id: string;
  nombre: string;
  email: string;
  telefono: string | null;
  cargo: string | null;
  rol: string;
  activo: boolean;
  horasSemanales: number;
  costoHora: number | null;
  ordenesAsignadas: number;
}

const rolColors: Record<string, string> = {
  ADMIN: "bg-purple-100 text-purple-700",
  SUPERVISOR: "bg-blue-100 text-blue-700",
  COLABORADOR: "bg-green-100 text-green-700",
  VISUALIZADOR: "bg-gray-100 text-gray-700",
};

export default function UsuariosPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";

  const [usuarios, setUsuarios] = useState<UsuarioTenant[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // TODO: Cargar datos reales desde la API
    setTimeout(() => {
      setUsuarios([
        {
          id: "u1",
          nombre: "Juan Pérez",
          email: "juan.perez@empresa.com",
          telefono: "300-123-4567",
          cargo: "Líder de Proyectos",
          rol: "ADMIN",
          activo: true,
          horasSemanales: 40,
          costoHora: 50000,
          ordenesAsignadas: 3,
        },
        {
          id: "u2",
          nombre: "María García",
          email: "maria.garcia@empresa.com",
          telefono: "301-234-5678",
          cargo: "Analista",
          rol: "SUPERVISOR",
          activo: true,
          horasSemanales: 40,
          costoHora: 45000,
          ordenesAsignadas: 2,
        },
        {
          id: "u3",
          nombre: "Carlos López",
          email: "carlos.lopez@empresa.com",
          telefono: "302-345-6789",
          cargo: "Desarrollador",
          rol: "COLABORADOR",
          activo: true,
          horasSemanales: 40,
          costoHora: 40000,
          ordenesAsignadas: 4,
        },
        {
          id: "u4",
          nombre: "Ana Martínez",
          email: "ana.martinez@empresa.com",
          telefono: null,
          cargo: "Pasante",
          rol: "COLABORADOR",
          activo: true,
          horasSemanales: 20,
          costoHora: 25000,
          ordenesAsignadas: 1,
        },
        {
          id: "u5",
          nombre: "Pedro Sánchez",
          email: "pedro.sanchez@empresa.com",
          telefono: "303-456-7890",
          cargo: "Consultor",
          rol: "VISUALIZADOR",
          activo: false,
          horasSemanales: 40,
          costoHora: null,
          ordenesAsignadas: 0,
        },
      ]);
      setIsLoading(false);
    }, 500);
  }, [slug]);

  const filteredUsuarios = usuarios.filter(
    (u) =>
      u.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.cargo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatCurrency = (value: number | null) => {
    if (value === null) return "N/A";
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(value);
  };

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <ProtectedTenantPage permission="usuarios.ver" pageTitle="Recursos Humanos">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Recursos Humanos</h1>
            <p className="text-gray-500">Gestiona los usuarios y sus roles en el sistema</p>
          </div>
          <PermissionGate permission="usuarios.invitar">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Agregar Usuario
            </Button>
          </PermissionGate>
        </div>

        {/* Estadísticas */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold">{usuarios.length}</p>
              <p className="text-sm text-gray-500">Total usuarios</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-green-600">
                {usuarios.filter((u) => u.activo).length}
              </p>
              <p className="text-sm text-gray-500">Activos</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold">
                {usuarios.reduce((sum, u) => sum + u.horasSemanales, 0)}h
              </p>
              <p className="text-sm text-gray-500">Capacidad semanal</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold">
                {usuarios.reduce((sum, u) => sum + u.ordenesAsignadas, 0)}
              </p>
              <p className="text-sm text-gray-500">Órdenes asignadas</p>
            </CardContent>
          </Card>
        </div>

        {/* Búsqueda */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              type="search"
              placeholder="Buscar por nombre, email o cargo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Lista de usuarios */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredUsuarios.map((usuario) => (
            <Card key={usuario.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-full text-lg font-semibold ${
                        usuario.activo ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {usuario.nombre.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900">{usuario.nombre}</h3>
                        {!usuario.activo && (
                          <Badge variant="secondary" className="text-xs">
                            Inactivo
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">{usuario.cargo}</p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Edit className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        {usuario.activo ? (
                          <>
                            <UserX className="mr-2 h-4 w-4" />
                            Desactivar
                          </>
                        ) : (
                          <>
                            <UserCheck className="mr-2 h-4 w-4" />
                            Activar
                          </>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-red-600">
                        <Trash className="mr-2 h-4 w-4" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="h-4 w-4 text-gray-400" />
                    {usuario.email}
                  </div>
                  {usuario.telefono && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone className="h-4 w-4 text-gray-400" />
                      {usuario.telefono}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <Badge className={rolColors[usuario.rol] || ""}>{usuario.rol}</Badge>
                  <span className="text-sm text-gray-500">{usuario.horasSemanales}h/semana</span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t pt-3 text-sm">
                  <span className="text-gray-500">Costo/hora:</span>
                  <span className="font-medium">{formatCurrency(usuario.costoHora)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredUsuarios.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12">
            <p className="text-gray-500">No se encontraron usuarios</p>
          </div>
        )}
      </div>
    </ProtectedTenantPage>
  );
}
