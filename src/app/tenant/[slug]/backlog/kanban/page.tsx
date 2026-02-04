/**
 * Product Backlog - Vista Kanban
 *
 * Vista Kanban del Product Backlog organizado por estado.
 */

"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ListTodo } from "lucide-react";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { Card, CardContent } from "@/components/ui/card";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";

export default function BacklogKanbanPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";

  return (
    <ProtectedTenantPage permission="backlog.ver" pageTitle="Backlog Kanban">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Backlog - Kanban</h1>
          <p className="text-gray-500">Vista Kanban del backlog organizado por estado</p>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ListTodo className="mb-4 h-12 w-12 text-gray-300" />
            <p className="text-gray-500">Vista Kanban - En desarrollo</p>
          </CardContent>
        </Card>
      </div>
    </ProtectedTenantPage>
  );
}
