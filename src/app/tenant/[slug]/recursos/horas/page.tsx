/**
 * Registro de Horas
 *
 * CRUD de registro de horas trabajadas.
 */

"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Plus, Clock } from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";

export default function HorasPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";

  return (
    <ProtectedTenantPage permission="recursos.horas.ver" pageTitle="Registro de Horas">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Registro de Horas</h1>
            <p className="text-gray-500">Registra y gestiona las horas trabajadas</p>
          </div>
          <PermissionGate permission="recursos.horas.crear">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Registrar Horas
            </Button>
          </PermissionGate>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Clock className="mb-4 h-12 w-12 text-gray-300" />
            <p className="text-gray-500">Registro de horas - En desarrollo</p>
          </CardContent>
        </Card>
      </div>
    </ProtectedTenantPage>
  );
}
