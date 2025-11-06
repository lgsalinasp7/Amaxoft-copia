/**
 * Hook para cargar membresías desde la API
 *
 * Este hook obtiene las membresías dinámicamente desde el backend
 * y las transforma al formato requerido por el frontend
 *
 * La membresía marcada como "popular" siempre se coloca en el medio (posición central)
 */

import { useState, useEffect } from "react";
import { MembershipPlan } from "@/types/membership";

/**
 * Ordena las membresías para que la popular esté en el medio
 * Patrón: [Primera, Popular (medio), Última]
 */
function sortMembershipsWithPopularInMiddle(memberships: MembershipPlan[]): MembershipPlan[] {
  if (memberships.length <= 1) return memberships;

  // Encontrar la membresía popular
  const popularIndex = memberships.findIndex((m) => m.popular === true);

  // Si no hay popular o ya está en el medio, retornar como está
  if (popularIndex === -1) return memberships;

  const sorted = [...memberships];
  const popular = sorted[popularIndex];

  // Remover la popular de su posición actual
  sorted.splice(popularIndex, 1);

  // Calcular posición del medio
  const middleIndex = Math.floor(sorted.length / 2);

  // Insertar la popular en el medio
  sorted.splice(middleIndex, 0, popular);

  return sorted;
}

interface ApiMembership {
  id: string;
  name: string;
  price: string; // Decimal viene como string
  period: string;
  discount: number;
  features: string[];
  color: string;
  bgGradient: string;
  popular: boolean;
  imageThumbnail?: string;
  modalTitle?: string;
  modalDescription?: string;
  modalDetailedFeatures?: string; // JSON string
  modalBenefits?: string; // JSON string
  modalImage?: string;
}

export function useMemberships() {
  const [memberships, setMemberships] = useState<MembershipPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMemberships();
  }, []);

  const loadMemberships = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // 🧪 TEST: Descomentar esta línea para simular falla del backend
      // const response = await fetch('/api/memberships-FAKE-ERROR');
      const response = await fetch("/api/memberships");

      if (!response.ok) {
        throw new Error("Error al cargar membresías");
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Error desconocido");
      }

      // Transformar datos de API al formato del frontend
      const transformedMemberships: MembershipPlan[] = data.data.map(
        (apiMembership: ApiMembership) => {
          // Parsear JSON strings si existen
          let modalFeatures: string[] = [];
          let modalBenefits: string[] = [];

          if (apiMembership.modalDetailedFeatures) {
            try {
              modalFeatures = JSON.parse(apiMembership.modalDetailedFeatures);
            } catch (e) {
              console.warn(`Error parsing modalDetailedFeatures for ${apiMembership.name}:`, e);
            }
          }

          if (apiMembership.modalBenefits) {
            try {
              modalBenefits = JSON.parse(apiMembership.modalBenefits);
            } catch (e) {
              console.warn(`Error parsing modalBenefits for ${apiMembership.name}:`, e);
            }
          }

          return {
            id: apiMembership.id,
            name: apiMembership.name,
            price: parseFloat(apiMembership.price),
            period: apiMembership.period,
            discount: apiMembership.discount,
            features: apiMembership.features,
            color: apiMembership.color,
            bgGradient: apiMembership.bgGradient,
            popular: apiMembership.popular,
            detailedSpecs: {
              title: apiMembership.modalTitle || `Membresía ${apiMembership.name}`,
              description: apiMembership.modalDescription || "",
              features: modalFeatures.length > 0 ? modalFeatures : apiMembership.features,
              image: apiMembership.modalImage || apiMembership.imageThumbnail || "",
              benefits: modalBenefits,
            },
          };
        }
      );

      // 🎯 Ordenar para que la membresía popular esté siempre en el medio
      const sortedMemberships = sortMembershipsWithPopularInMiddle(transformedMemberships);
      setMemberships(sortedMemberships);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Error al cargar membresías";
      setError(errorMessage);
      console.error("Error loading memberships:", err);

      // 🔄 FALLBACK: Cargar datos estáticos si falla el backend
      try {
        const { MEMBERSHIP_PLANS } = await import("@/constants/membership");
        if (process.env.NODE_ENV === "development") {
          console.warn("[USE_MEMBERSHIPS] Using static data as fallback for memberships");
        }
        // 🎯 Ordenar para que la membresía popular esté siempre en el medio
        const sortedFallback = sortMembershipsWithPopularInMiddle(MEMBERSHIP_PLANS);
        setMemberships(sortedFallback);
        setError("Mostrando datos estáticos (error de conexión con el servidor)");
      } catch (fallbackError) {
        console.error("Error al cargar fallback:", fallbackError);
        // Mantener el error original si el fallback también falla
      }
    } finally {
      setIsLoading(false);
    }
  };

  return {
    memberships,
    isLoading,
    error,
    reload: loadMemberships,
  };
}
