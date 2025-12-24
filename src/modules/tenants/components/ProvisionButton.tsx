/**
 * Botón para aprovisionar un tenant
 */

"use client";

import React, { useState } from "react";

interface ProvisionButtonProps {
  tenantId: string;
  tenantName: string;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export function ProvisionButton({
  tenantId,
  tenantName,
  onSuccess,
  onError,
}: ProvisionButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleProvision = async () => {
    setIsLoading(true);

    try {
      const response = await fetch(`/api/tenants/${tenantId}/provision`, {
        method: "POST",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al aprovisionar");
      }

      onSuccess?.();
    } catch (error) {
      onError?.(error instanceof Error ? error : new Error("Error desconocido"));
    } finally {
      setIsLoading(false);
      setShowConfirm(false);
    }
  };

  if (showConfirm) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600 dark:text-gray-400">
          ¿Aprovisionar {tenantName}?
        </span>
        <button
          onClick={handleProvision}
          disabled={isLoading}
          className="rounded bg-green-600 px-3 py-1.5 text-sm text-white hover:bg-green-700 disabled:opacity-50"
        >
          {isLoading ? "Aprovisionando..." : "Confirmar"}
        </button>
        <button
          onClick={() => setShowConfirm(false)}
          disabled={isLoading}
          className="rounded border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300"
        >
          Cancelar
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowConfirm(true)}
      className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
    >
      Aprovisionar BD
    </button>
  );
}

export default ProvisionButton;

