/**
 * Componente de tarjeta de tenant
 */

"use client";

import React from "react";
import { Package } from "lucide-react";
import type { Tenant } from "../types";
import { getProduct } from "@/registry";

interface TenantCardProps {
  tenant: Tenant;
  onClick?: () => void;
  onProvision?: () => void;
  onSuspend?: () => void;
}

const statusColors: Record<string, { bg: string; text: string }> = {
  PENDING: { bg: "bg-yellow-100", text: "text-yellow-800" },
  ACTIVE: { bg: "bg-green-100", text: "text-green-800" },
  SUSPENDED: { bg: "bg-red-100", text: "text-red-800" },
  CANCELLED: { bg: "bg-gray-100", text: "text-gray-800" },
};

const statusLabels: Record<string, string> = {
  PENDING: "Pendiente",
  ACTIVE: "Activo",
  SUSPENDED: "Suspendido",
  CANCELLED: "Cancelado",
};

const planLabels: Record<string, string> = {
  BASIC: "Básico",
  PRO: "Profesional",
  ENTERPRISE: "Empresarial",
};

export function TenantCard({ tenant, onClick, onProvision, onSuspend }: TenantCardProps) {
  const statusStyle = statusColors[tenant.status] || statusColors.PENDING;
  
  // Obtener el nombre del producto desde el registry
  const productConfig = getProduct(tenant.appType);
  const productName = productConfig?.name || tenant.appType || "Sin producto";

  return (
    <div
      className="rounded-lg border bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {/* Header */}
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-3">
          {tenant.logoUrl ? (
            <img
              src={tenant.logoUrl}
              alt={tenant.name}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300">
              {tenant.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">{tenant.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{tenant.slug}.amaxoft.com</p>
          </div>
        </div>
        <span
          className={`rounded-full px-2 py-1 text-xs font-medium ${statusStyle.bg} ${statusStyle.text}`}
        >
          {statusLabels[tenant.status]}
        </span>
      </div>

      {/* Info */}
      <div className="mb-3 space-y-1 text-sm text-gray-600 dark:text-gray-300">
        {/* Producto */}
        <div className="flex items-center gap-1.5 text-[#166099] font-medium">
          <Package className="h-3.5 w-3.5" />
          <span>{productName}</span>
        </div>
        <p>
          <span className="font-medium">Plan:</span> {planLabels[tenant.plan]}
        </p>
        <p>
          <span className="font-medium">Email:</span> {tenant.email}
        </p>
        {tenant.nit && (
          <p>
            <span className="font-medium">NIT:</span> {tenant.nit}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {tenant.status === "PENDING" && onProvision && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onProvision();
            }}
            className="flex-1 rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
          >
            Aprovisionar
          </button>
        )}
        {tenant.status === "ACTIVE" && onSuspend && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSuspend();
            }}
            className="flex-1 rounded border border-red-300 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-900/20"
          >
            Suspender
          </button>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClick?.();
          }}
          className="rounded border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          Ver detalle
        </button>
      </div>
    </div>
  );
}

export default TenantCard;
