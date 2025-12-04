/**
 * Hook para cargar planes de contrato desde la API
 *
 * Este hook obtiene los planes de contrato dinámicamente desde el backend
 * y los transforma al formato requerido por el frontend
 */

import { useState, useEffect } from "react";
import { ContractPlan } from "@/types/membership";

interface ApiContractPlan {
  id: string;
  name: string;
  duration: number;
  discount: number;
  description: string | null;
  isActive: boolean;
}

export function useContractPlans() {
  const [contractPlans, setContractPlans] = useState<ContractPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadContractPlans();
  }, []);

  const loadContractPlans = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch("/api/contract-plans");

      if (!response.ok) {
        // Intentar obtener el mensaje de error del servidor
        let errorMessage = `Error al cargar planes de contrato (${response.status})`;
        try {
          const errorData = await response.json();
          if (errorData.error) {
            errorMessage = errorData.error;
          } else if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch {
          // Si no se puede parsear el JSON, usar el mensaje por defecto
          errorMessage = `Error al cargar planes de contrato (${response.status} ${response.statusText})`;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Error desconocido al cargar planes de contrato");
      }

      // Validar que data.data existe y es un array
      if (!data.data || !Array.isArray(data.data)) {
        throw new Error("Formato de respuesta inválido: se esperaba un array de planes");
      }

      // Transformar datos de API al formato del frontend
      const transformedPlans: ContractPlan[] = data.data.map((apiPlan: ApiContractPlan) => ({
        id: apiPlan.id,
        name: apiPlan.name,
        duration: apiPlan.duration,
        discount: apiPlan.discount,
        description: apiPlan.description || "",
        isActive: apiPlan.isActive,
      }));

      setContractPlans(transformedPlans);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Error al cargar planes de contrato";
      setError(errorMessage);
      console.error("Error loading contract plans:", err);

      // 🔄 FALLBACK: Cargar datos estáticos si falla el backend
      try {
        const { CONTRACT_PLANS } = await import("@/constants/membership");
        if (process.env.NODE_ENV === "development") {
          console.warn("[USE_CONTRACT_PLANS] Using static data as fallback for contract plans");
        }
        setContractPlans(CONTRACT_PLANS);
        setError("Mostrando datos estáticos (error de conexión con el servidor)");
      } catch (fallbackError) {
        console.error("Error al cargar fallback:", fallbackError);
        // Si el fallback también falla, mantener el error original
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return {
    contractPlans,
    isLoading,
    error,
    reload: loadContractPlans,
  };
}
