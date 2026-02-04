/**
 * Gestión de Equipo
 *
 * CRUD de usuarios del tenant (UsuarioTenant).
 */

"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Plus, Users } from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";

export default function EquipoPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";
  const [isLoading] = useState(false);

  return (
    <ProtectedTenantPage permission="recursos.equipo.ver" pageTitle="Equipo">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Equipo</h1>
            <p className="text-gray-500">Gestiona los miembros de tu equipo</p>
          </div>
          <PermissionGate permission="recursos.equipo.editar">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Agregar Miembro
            </Button>
          </PermissionGate>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="mb-4 h-12 w-12 text-gray-300" />
            <p className="text-gray-500">Gestión de equipo - En desarrollo</p>
          </CardContent>
        </Card>
      </div>
    </ProtectedTenantPage>
  );
}
