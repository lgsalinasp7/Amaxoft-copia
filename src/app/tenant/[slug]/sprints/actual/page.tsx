/**
 * Sprint Actual
 *
 * Vista del sprint activo actual con su tablero y métricas.
 */

"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Timer, Calendar } from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { Card, CardContent } from "@/components/ui/card";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";

export default function SprintActualPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";

  return (
    <ProtectedTenantPage permission="sprints.ver" pageTitle="Sprint Actual">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sprint Actual</h1>
          <p className="text-gray-500">Vista del sprint en progreso</p>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Timer className="mb-4 h-12 w-12 text-gray-300" />
            <p className="text-gray-500">Sprint actual - En desarrollo</p>
          </CardContent>
        </Card>
      </div>
    </ProtectedTenantPage>
  );
}
