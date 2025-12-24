/**
 * Botón para acceder como administrador a un tenant
 */

"use client";

import React, { useState } from "react";
import type { Tenant } from "../types";

interface ImpersonateButtonProps {
  tenant: Tenant;
  disabled?: boolean;
  className?: string;
}

export function ImpersonateButton({
  tenant,
  disabled = false,
  className = "",
}: ImpersonateButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImpersonate = async () => {
    if (tenant.status !== "ACTIVE") {
      setError("El tenant debe estar activo para acceder");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/tenants/${tenant.id}/impersonate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Error al generar acceso");
      }

      // Abrir en nueva pestaña
      window.open(data.data.redirectUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error desconocido";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={className}>
      <button
        onClick={handleImpersonate}
        disabled={disabled || isLoading || tenant.status !== "ACTIVE"}
        className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
          tenant.status !== "ACTIVE"
            ? "cursor-not-allowed bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400"
            : "bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50"
        }`}
        title={
          tenant.status !== "ACTIVE"
            ? "El tenant debe estar activo"
            : "Acceder al dashboard del tenant"
        }
      >
        {isLoading ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Generando acceso...
          </>
        ) : (
          <>
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
              />
            </svg>
            Acceder como Admin
          </>
        )}
      </button>

      {error && (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      {tenant.status !== "ACTIVE" && (
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Aprovisione primero el tenant para poder acceder
        </p>
      )}
    </div>
  );
}

export default ImpersonateButton;

