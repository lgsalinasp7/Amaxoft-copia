/**
 * Componente de detalle de tenant
 */

"use client";

import React from "react";
import type { Tenant, TenantMetrics } from "../types";

interface TenantDetailProps {
  tenant: Tenant;
  metrics?: TenantMetrics;
  onProvision?: () => void;
  onSuspend?: () => void;
  onReactivate?: () => void;
  onImpersonate?: () => void;
}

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

export function TenantDetail({
  tenant,
  metrics,
  onProvision,
  onSuspend,
  onReactivate,
  onImpersonate,
}: TenantDetailProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          {tenant.logoUrl ? (
            <img
              src={tenant.logoUrl}
              alt={tenant.name}
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-600 dark:bg-blue-900 dark:text-blue-300">
              {tenant.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {tenant.name}
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              {tenant.slug}.amaxoft.com
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          {tenant.status === "PENDING" && onProvision && (
            <button
              onClick={onProvision}
              className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              Aprovisionar
            </button>
          )}
          {tenant.status === "ACTIVE" && (
            <>
              {onImpersonate && (
                <button
                  onClick={onImpersonate}
                  className="rounded border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Acceder como Admin
                </button>
              )}
              {onSuspend && (
                <button
                  onClick={onSuspend}
                  className="rounded border border-red-300 px-4 py-2 text-red-600 hover:bg-red-50 dark:border-red-700 dark:text-red-400"
                >
                  Suspender
                </button>
              )}
            </>
          )}
          {tenant.status === "SUSPENDED" && onReactivate && (
            <button
              onClick={onReactivate}
              className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
            >
              Reactivar
            </button>
          )}
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">Estado</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {statusLabels[tenant.status]}
          </p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">Plan</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {planLabels[tenant.plan]}
          </p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">Usuarios</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {metrics?.totalUsers || 0} / {tenant.maxUsers}
          </p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Órdenes de Trabajo
          </p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {metrics?.totalOrdenes || 0}
          </p>
        </div>
      </div>

      {/* Detailed Info */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Información General */}
        <div className="rounded-lg border bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
            Información General
          </h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-sm text-gray-500 dark:text-gray-400">Email</dt>
              <dd className="text-gray-900 dark:text-white">{tenant.email}</dd>
            </div>
            {tenant.phone && (
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">
                  Teléfono
                </dt>
                <dd className="text-gray-900 dark:text-white">{tenant.phone}</dd>
              </div>
            )}
            {tenant.nit && (
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">NIT</dt>
                <dd className="text-gray-900 dark:text-white">{tenant.nit}</dd>
              </div>
            )}
            {tenant.address && (
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">
                  Dirección
                </dt>
                <dd className="text-gray-900 dark:text-white">{tenant.address}</dd>
              </div>
            )}
            {tenant.city && (
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">
                  Ciudad
                </dt>
                <dd className="text-gray-900 dark:text-white">{tenant.city}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Información Técnica */}
        <div className="rounded-lg border bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
            Información Técnica
          </h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-sm text-gray-500 dark:text-gray-400">
                Branch Name
              </dt>
              <dd className="font-mono text-sm text-gray-900 dark:text-white">
                {tenant.branchName}
              </dd>
            </div>
            {tenant.branchId && (
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">
                  Branch ID
                </dt>
                <dd className="font-mono text-sm text-gray-900 dark:text-white">
                  {tenant.branchId}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-sm text-gray-500 dark:text-gray-400">
                Creado
              </dt>
              <dd className="text-gray-900 dark:text-white">
                {new Date(tenant.createdAt).toLocaleDateString("es-CO", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </dd>
            </div>
            {tenant.activatedAt && (
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">
                  Activado
                </dt>
                <dd className="text-gray-900 dark:text-white">
                  {new Date(tenant.activatedAt).toLocaleDateString("es-CO", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </dd>
              </div>
            )}
            {tenant.expiresAt && (
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">
                  Vence
                </dt>
                <dd className="text-gray-900 dark:text-white">
                  {new Date(tenant.expiresAt).toLocaleDateString("es-CO", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </dd>
              </div>
            )}
            {tenant.lastAccessAt && (
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">
                  Último Acceso
                </dt>
                <dd className="text-gray-900 dark:text-white">
                  {new Date(tenant.lastAccessAt).toLocaleDateString("es-CO", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
}

export default TenantDetail;

