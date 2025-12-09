/**
 * Hook para cargar productos desde la API
 *
 * Este hook obtiene los productos dinámicamente desde el backend
 * y los transforma al formato requerido por el frontend.
 * Unificado para usarse tanto en ProductsSection como en ProductsTab (modal)
 */

import { useState, useEffect } from "react";
import { Product } from "@/types/membership";

interface UseProductsOptions {
  categoryId?: string; // Filtrar por categoría específica
  includeInactive?: boolean; // Incluir productos inactivos
}

interface ApiProduct {
  id: string;
  name: string;
  description: string;
  basePrice?: number;
  price?: number; // Legacy
  imageThumbnail?: string;
  images?: string; // Legacy
  cardFeatures?: string; // JSON string
  primaryColor?: string;
  gradientStart?: string;
  gradientEnd?: string;
  cardBackgroundStyle?: string;
  modalTitle?: string;
  modalDescription?: string;
  modalDetailedFeatures?: string; // JSON string
  modalBenefits?: string; // JSON string
  modalImageLarge?: string;
  modalImageGallery?: string; // JSON string
  pdfEnabled?: boolean;
  pdfType?: string;
  pdfCanvaPages?: string;
  pdfSections?: string;
  category: {
    id: string;
    name: string;
  };
}

export function useProducts(options?: UseProductsOptions) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options?.categoryId]);

  const loadProducts = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Construir query params
      const params = new URLSearchParams();
      if (options?.categoryId) {
        params.append("categoryId", options.categoryId);
      }
      // Por defecto solo traer productos activos
      if (options?.includeInactive) {
        params.append("includeInactive", "true");
      }

      const url = `/api/products${params.toString() ? "?" + params.toString() : ""}`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Error al cargar productos");
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Error desconocido");
      }

      // Transformar datos de API al formato del frontend
      const transformedProducts: Product[] = data.data.products.map((apiProduct: ApiProduct) => {
        // Parsear JSON strings si existen
        let cardFeatures: string[] = [];
        let modalFeatures: string[] = [];
        let modalBenefits: string[] = [];

        // Parsear cardFeatures
        if (apiProduct.cardFeatures) {
          try {
            const parsed = JSON.parse(apiProduct.cardFeatures);
            cardFeatures = Array.isArray(parsed) ? parsed : [];
          } catch (e) {
            console.warn(`Error parsing cardFeatures for ${apiProduct.name}:`, e);
            cardFeatures = [];
          }
        }

        // Parsear modalDetailedFeatures
        if (apiProduct.modalDetailedFeatures) {
          try {
            const parsed = JSON.parse(apiProduct.modalDetailedFeatures);
            modalFeatures = Array.isArray(parsed) ? parsed : [];
          } catch (e) {
            console.warn(`Error parsing modalDetailedFeatures for ${apiProduct.name}:`, e);
            modalFeatures = [];
          }
        }

        // Si no hay cardFeatures pero hay modalFeatures, usarlas como fallback para cardFeatures
        if (cardFeatures.length === 0 && modalFeatures.length > 0) {
          cardFeatures = modalFeatures;
        }

        if (apiProduct.modalBenefits) {
          try {
            modalBenefits = JSON.parse(apiProduct.modalBenefits);
          } catch (e) {
            console.warn(`Error parsing modalBenefits for ${apiProduct.name}:`, e);
          }
        }

        // Parsear modalImageGallery
        let modalImageGallery: string[] = [];
        if (apiProduct.modalImageGallery) {
          try {
            const parsed = JSON.parse(apiProduct.modalImageGallery);
            modalImageGallery = Array.isArray(parsed) ? parsed : [];
          } catch (e) {
            console.warn(`Error parsing modalImageGallery for ${apiProduct.name}:`, e);
            modalImageGallery = [];
          }
        }

        // Determinar color basado en gradiente o usar default
        let color = "from-amaxoft-blue-light to-amaxoft-blue";
        if (apiProduct.gradientStart && apiProduct.gradientEnd) {
          color = `${apiProduct.gradientStart} ${apiProduct.gradientEnd}`;
        } else if (apiProduct.primaryColor) {
          color = apiProduct.primaryColor;
        }

        // Determinar bgColor
        let bgColor = "from-amaxoft-blue-light/20 to-amaxoft-blue/10";
        if (apiProduct.cardBackgroundStyle) {
          bgColor = apiProduct.cardBackgroundStyle;
        }

        // Determinar qué características usar para detailedSpecs
        // Prioridad: modalDetailedFeatures > cardFeatures
        const finalFeatures = modalFeatures.length > 0 ? modalFeatures : cardFeatures;

        // Debug: Log para verificar características
        if (process.env.NODE_ENV === "development" && finalFeatures.length === 0) {
          console.warn(
            `[useProducts] Product "${apiProduct.name}" has no features. cardFeatures:`,
            cardFeatures.length,
            "modalFeatures:",
            modalFeatures.length
          );
        }

        // Determinar imagen a usar (prioridad: imageThumbnail > images)
        const productImage = apiProduct.imageThumbnail || apiProduct.images || "";

        // Debug: Log para verificar imágenes
        if (process.env.NODE_ENV === "development") {
          console.log(`[useProducts] Product "${apiProduct.name}" image:`, {
            imageThumbnail: apiProduct.imageThumbnail,
            images: apiProduct.images,
            finalImage: productImage,
          });
        }

        return {
          id: apiProduct.id,
          name: apiProduct.name,
          description: apiProduct.description,
          basePrice: apiProduct.basePrice || apiProduct.price || 0,
          category: (apiProduct.category?.name as any) || "general",
          features: cardFeatures.length > 0 ? cardFeatures : finalFeatures, // Usar finalFeatures como fallback para features también
          isActive: true,
          image: productImage,
          color: color,
          bgColor: bgColor,
          detailedSpecs: {
            title: apiProduct.modalTitle || apiProduct.name,
            description: apiProduct.modalDescription || apiProduct.description,
            features: finalFeatures, // Siempre usar las mejores características disponibles
            benefits: modalBenefits,
            image:
              apiProduct.modalImageLarge || apiProduct.imageThumbnail || apiProduct.images || "",
          },
          // Galería de imágenes del modal
          modalImageGallery: modalImageGallery.length > 0 ? modalImageGallery : undefined,
          // Datos de PDF
          pdfEnabled: apiProduct.pdfEnabled ?? true,
          pdfType: apiProduct.pdfType,
          pdfCanvaPages: apiProduct.pdfCanvaPages,
          pdfSections: apiProduct.pdfSections,
        };
      });

      setProducts(transformedProducts);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Error al cargar productos";
      setError(errorMessage);
      console.error("Error loading products:", err);

      // 🔄 FALLBACK: Cargar datos estáticos si falla el backend
      try {
        const { PRODUCTS } = await import("@/constants/membership");
        if (process.env.NODE_ENV === "development") {
          console.warn("[USE_PRODUCTS] Using static data as fallback for products");
        }
        setProducts(PRODUCTS);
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
    products,
    isLoading,
    error,
    reload: loadProducts,
  };
}
