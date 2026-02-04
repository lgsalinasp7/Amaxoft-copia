/**
 * Tablero Sprint
 *
 * Vista Kanban del sprint backlog con columnas por estado.
 */

"use client";

import React from "react";
import { useParams } from "next/navigation";
import { Grid3x3 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";

export default function SprintBoardPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";

  return (
    <ProtectedTenantPage permission="sprints.ver" pageTitle="Tablero Sprint">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tablero Sprint</h1>
          <p className="text-gray-500">Vista Kanban del sprint backlog</p>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Grid3x3 className="mb-4 h-12 w-12 text-gray-300" />
            <p className="text-gray-500">Tablero Sprint - En desarrollo</p>
          </CardContent>
        </Card>
      </div>
    </ProtectedTenantPage>
  );
}
