/**
 * Componente de lista de tenants
 */

"use client";

import React from "react";
import type { Tenant } from "../types";
import { TenantCard } from "./TenantCard";

interface TenantListProps {
  tenants: Tenant[];
  isLoading?: boolean;
  onSelect?: (tenant: Tenant) => void;
  onProvision?: (tenant: Tenant) => void;
  onSuspend?: (tenant: Tenant) => void;
}

export function TenantList({
  tenants,
  isLoading = false,
  onSelect,
  onProvision,
  onSuspend,
}: TenantListProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-48 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700"
          />
        ))}
      </div>
    );
  }

  if (tenants.length === 0) {
    return (
      <div className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center dark:border-gray-600">
        <p className="text-gray-500 dark:text-gray-400">
          No hay empresas registradas
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {tenants.map((tenant) => (
        <TenantCard
          key={tenant.id}
          tenant={tenant}
          onClick={() => onSelect?.(tenant)}
          onProvision={() => onProvision?.(tenant)}
          onSuspend={() => onSuspend?.(tenant)}
        />
      ))}
    </div>
  );
}

export default TenantList;

