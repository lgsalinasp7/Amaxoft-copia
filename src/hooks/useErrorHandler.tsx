"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { ErrorModal } from "@/components/ui/ErrorModal";
import {
  ApiError,
  isCriticalError,
  isSimpleError,
  extractErrorMessage,
  extractErrorCode,
  extractStatusCode,
  getErrorTitle,
} from "@/lib/error-utils";
import { ErrorCode } from "@/lib/errors";

interface ErrorDisplayOptions {
  /**
   * Forzar mostrar como modal (incluso si es simple)
   */
  forceModal?: boolean;
  /**
   * Forzar mostrar como toast (incluso si es crítico)
   */
  forceToast?: boolean;
  /**
   * Callback cuando se cierra el modal
   */
  onClose?: () => void;
  /**
   * Callback para reintentar
   */
  onRetry?: () => void;
  /**
   * Título personalizado
   */
  customTitle?: string;
  /**
   * Mensaje personalizado
   */
  customMessage?: string;
}

/**
 * Hook para manejo de errores en el frontend
 * 
 * Determina automáticamente si mostrar error como toast (simple) o modal (crítico)
 * y maneja la visualización según el tipo de error.
 */
export function useErrorHandler() {
  const [criticalError, setCriticalError] = useState<ApiError | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  /**
   * Muestra un error según su tipo y severidad
   */
  const showError = useCallback(
    (error: unknown, options: ErrorDisplayOptions = {}) => {
      // Extraer información del error
      const message = options.customMessage || extractErrorMessage(error);
      const errorCode = extractErrorCode(error) || ErrorCode.INTERNAL_ERROR;
      const statusCode = extractStatusCode(error);

      // Construir objeto ApiError
      const apiError: ApiError = {
        success: false,
        error: message,
        errorCode,
        statusCode,
        details: error && typeof error === "object" && "details" in error ? error.details : undefined,
      };

      // Determinar cómo mostrar el error
      const shouldShowModal =
        options.forceModal ||
        (!options.forceToast && isCriticalError(statusCode, errorCode));

      const shouldShowToast =
        options.forceToast ||
        (!options.forceModal && isSimpleError(statusCode, errorCode));

      if (shouldShowModal) {
        // Mostrar modal para errores críticos
        setCriticalError(apiError);
        setIsModalOpen(true);
      } else if (shouldShowToast) {
        // Mostrar toast para errores simples
        const title = options.customTitle || getErrorTitle(errorCode);
        toast.error(title, {
          description: message,
          duration: statusCode >= 400 && statusCode < 500 ? 5000 : 7000,
        });
      }
    },
    []
  );

  /**
   * Muestra un error simple (toast)
   */
  const showSimpleError = useCallback(
    (error: unknown, options: Omit<ErrorDisplayOptions, "forceModal" | "forceToast"> = {}) => {
      showError(error, { ...options, forceToast: true });
    },
    [showError]
  );

  /**
   * Muestra un error crítico (modal)
   */
  const showCriticalError = useCallback(
    (
      error: unknown,
      options: Omit<ErrorDisplayOptions, "forceModal" | "forceToast"> = {}
    ) => {
      showError(error, { ...options, forceModal: true });
    },
    [showError]
  );

  /**
   * Cierra el modal de error crítico
   */
  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    if (criticalError) {
      // Limpiar error después de un delay para permitir animación
      setTimeout(() => setCriticalError(null), 200);
    }
  }, [criticalError]);

  /**
   * Maneja errores de peticiones HTTP
   */
  const handleHttpError = useCallback(
    (error: unknown, options: ErrorDisplayOptions = {}) => {
      // Si es un error de respuesta HTTP, extraer información
      if (error && typeof error === "object" && "response" in error) {
        const response = (error as any).response;
        if (response && typeof response.json === "function") {
          // Es una respuesta fetch, extraer JSON
          response
            .json()
            .then((data: ApiError) => {
              showError(data, options);
            })
            .catch(() => {
              showError(error, options);
            });
          return;
        }
      }

      // Manejar error estándar
      showError(error, options);
    },
    [showError]
  );

  return {
    showError,
    showSimpleError,
    showCriticalError,
    handleHttpError,
    ErrorModalComponent: criticalError ? (
      <ErrorModal
        open={isModalOpen}
        onClose={closeModal}
        error={criticalError}
        onRetry={undefined} // Se puede pasar desde options si es necesario
      />
    ) : null,
  };
}

