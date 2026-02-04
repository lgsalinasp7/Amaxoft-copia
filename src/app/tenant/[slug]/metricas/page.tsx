/**
 * Métricas Scrum
 *
 * Dashboard de métricas ágiles y reportes.
 */

"use client";

import React from "react";
import { useParams } from "next/navigation";
import { BarChart3 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";

export default function MetricasPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";

  return (
    <ProtectedTenantPage permission="metricas.ver" pageTitle="Métricas Scrum">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Métricas Scrum</h1>
          <p className="text-gray-500">Análisis de métricas ágiles y reportes</p>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BarChart3 className="mb-4 h-12 w-12 text-gray-300" />
            <p className="text-gray-500">Métricas Scrum - En desarrollo</p>
          </CardContent>
        </Card>
      </div>
    </ProtectedTenantPage>
  );
}
