import { useState, useEffect } from "react";
import { ServiceCategory, ServiceItem } from "@/types/membership";

interface ApiServiceItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  pricingType: "FIXED" | "PER_HOUR" | "PER_MONTH" | "PER_MODULE";
  minQuantity: number | null;
  maxQuantity: number | null;
  quantity: number;
}

interface ApiServiceCategory {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  color: string | null;
  icon: string | null;
  items: ApiServiceItem[];
}

export function useServices() {
  const [serviceCategories, setServiceCategories] = useState<ServiceCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch("/api/services");

      if (!response.ok) {
        throw new Error("Error al cargar servicios");
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Error al cargar servicios");
      }

      // Transformar los datos de la API al formato esperado por el frontend
      const transformedCategories: ServiceCategory[] = data.data.map(
        (category: ApiServiceCategory) => ({
          id: category.id,
          name: category.name,
          description: category.description || "",
          image: category.image || "",
          color: category.color || "#166099",
          icon: category.icon || "Package",
          items: category.items.map(
            (item: ApiServiceItem): ServiceItem => ({
              id: item.id,
              name: item.name,
              description: item.description || "",
              price: item.price,
              pricingType: item.pricingType,
              minQuantity: item.minQuantity || undefined,
              maxQuantity: item.maxQuantity || undefined,
              quantity: item.quantity || 1,
            })
          ),
        })
      );

      setServiceCategories(transformedCategories);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Error desconocido";
      setError(errorMessage);
      console.error("Error loading services:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Función helper para obtener un servicio por su ID
  const getServiceById = (serviceId: string): ServiceItem | undefined => {
    for (const category of serviceCategories) {
      const service = category.items.find((item) => item.id === serviceId);
      if (service) {
        return service;
      }
    }
    return undefined;
  };

  // Función helper para obtener una categoría por su ID
  const getCategoryById = (categoryId: string): ServiceCategory | undefined => {
    return serviceCategories.find((category) => category.id === categoryId);
  };

  return {
    serviceCategories,
    isLoading,
    error,
    reloadServices: loadServices,
    getServiceById,
    getCategoryById,
  };
}

