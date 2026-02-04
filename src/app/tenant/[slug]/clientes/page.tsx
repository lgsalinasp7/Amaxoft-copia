/**
 * Gestión de Clientes
 *
 * CRUD de clientes para ADM Gerencial.
 * Nota: En el schema actual, los clientes están como campos texto en órdenes/proyectos.
 * Esta página permite gestionar una lista de nombres de clientes para reutilización.
 */

"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Plus, Edit, Trash, Building, Search } from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { toast } from "sonner";

interface Cliente {
  id: string;
  nombre: string;
  email?: string;
  telefono?: string;
  direccion?: string;
}

export default function ClientesPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) || "";

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadClientes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const loadClientes = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/tenant/${slug}/clientes`);
      if (response.ok) {
        const data = await response.json();
        setClientes(data.data || []);
      } else {
        setClientes([]);
      }
    } catch (error) {
      console.error("Error loading clientes:", error);
      setClientes([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredClientes = clientes.filter((cliente) =>
    cliente.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return <LoadingSpinner size="sm" />;
  }

  return (
    <ProtectedTenantPage permission="clientes.ver" pageTitle="Clientes">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
            <p className="text-gray-500">Gestiona la información de tus clientes</p>
          </div>
          <PermissionGate permission="clientes.crear">
            <Button onClick={() => router.push(`/tenant/${slug}/clientes/nuevo`)}>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Cliente
            </Button>
          </PermissionGate>
        </div>

        {/* Búsqueda */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            type="search"
            placeholder="Buscar clientes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Lista de clientes */}
        {filteredClientes.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Building className="mb-4 h-12 w-12 text-gray-300" />
              <p className="mb-2 text-gray-500">No hay clientes registrados</p>
              <PermissionGate permission="clientes.crear">
                <Button
                  variant="outline"
                  onClick={() => router.push(`/tenant/${slug}/clientes/nuevo`)}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Crear primer cliente
                </Button>
              </PermissionGate>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredClientes.map((cliente) => (
              <Card key={cliente.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{cliente.nombre}</CardTitle>
                </CardHeader>
                <CardContent>
                  {cliente.email && (
                    <p className="text-sm text-gray-600 mb-1">📧 {cliente.email}</p>
                  )}
                  {cliente.telefono && (
                    <p className="text-sm text-gray-600 mb-1">📞 {cliente.telefono}</p>
                  )}
                  {cliente.direccion && (
                    <p className="text-sm text-gray-600 mb-4">📍 {cliente.direccion}</p>
                  )}
                  <div className="flex gap-2">
                    <PermissionGate permission="clientes.editar">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Edit className="mr-2 h-4 w-4" />
                        Editar
                      </Button>
                    </PermissionGate>
                    <PermissionGate permission="clientes.eliminar">
                      <Button variant="outline" size="sm">
                        <Trash className="h-4 w-4" />
                      </Button>
                    </PermissionGate>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </ProtectedTenantPage>
  );
}
