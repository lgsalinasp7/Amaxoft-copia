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

      // Usar fetch con timeout y mejor manejo de errores
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 segundos timeout (aumentado)

      let response: Response;
      try {
        response = await fetch("/api/contract-plans", {
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
          },
          // Agregar opciones para mejorar la conexión
          cache: "no-store", // No cachear para obtener datos frescos
        });
        clearTimeout(timeoutId);
      } catch (fetchError) {
        clearTimeout(timeoutId);
        // Si es un error de abort (timeout) o de red, usar fallback silenciosamente
        if (fetchError instanceof Error && fetchError.name === "AbortError") {
          // No lanzar error, dejar que el fallback maneje
          console.warn(
            "[USE_CONTRACT_PLANS] Timeout al cargar planes de contrato, usando fallback"
          );
          throw new Error("TIMEOUT_FALLBACK"); // Error especial para identificar timeout
        }
        if (fetchError instanceof TypeError && fetchError.message === "Failed to fetch") {
          // No lanzar error, dejar que el fallback maneje
          console.warn("[USE_CONTRACT_PLANS] Error de conexión, usando fallback");
          throw new Error("NETWORK_ERROR_FALLBACK"); // Error especial para identificar error de red
        }
        throw fetchError;
      }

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
      setError(null); // Limpiar cualquier error previo
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Error al cargar planes de contrato";

      // Si es un error de timeout o red, usar fallback silenciosamente sin mostrar error
      const isTimeoutOrNetworkError =
        errorMessage === "TIMEOUT_FALLBACK" || errorMessage === "NETWORK_ERROR_FALLBACK";

      // 🔄 FALLBACK: Cargar datos estáticos si falla el backend
      try {
        const { CONTRACT_PLANS } = await import("@/constants/membership");
        setContractPlans(CONTRACT_PLANS);

        // Solo mostrar error si NO es timeout/red (errores más críticos)
        if (!isTimeoutOrNetworkError) {
          setError(errorMessage);
          console.error("Error loading contract plans:", err);
        } else {
          // Para timeout/red, solo log en desarrollo, no mostrar error al usuario
          if (process.env.NODE_ENV === "development") {
            console.warn(
              "[USE_CONTRACT_PLANS] Using static data as fallback due to timeout/network error"
            );
          }
          setError(null); // No mostrar error al usuario si el fallback funciona
        }
      } catch (fallbackError) {
        console.error("Error al cargar fallback:", fallbackError);
        // Si el fallback también falla, mostrar el error original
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
