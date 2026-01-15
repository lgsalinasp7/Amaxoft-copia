"use client";

import { useState, useCallback } from "react";
import { toast } from "sonner";

interface UploadResult {
  success: boolean;
  url?: string;
  pathname?: string;
  error?: string;
}

interface UseImageUploadOptions {
  /** Carpeta destino en Blob Storage (default: "images") */
  folder?: string;
  /** Tamaño máximo en bytes (default: 4.5MB) */
  maxSize?: number;
  /** Tipos MIME permitidos */
  allowedTypes?: string[];
  /** Mostrar notificaciones toast */
  showToast?: boolean;
  /** Callback al completar upload exitoso */
  onSuccess?: (url: string) => void;
  /** Callback al fallar upload */
  onError?: (error: string) => void;
}

const DEFAULT_MAX_SIZE = 4.5 * 1024 * 1024; // 4.5MB (límite Vercel server upload)
const DEFAULT_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

/**
 * Hook para subir imágenes a Vercel Blob Storage
 *
 * @example
 * ```tsx
 * const { uploadImage, isUploading, error } = useImageUpload({
 *   folder: "products",
 *   onSuccess: (url) => setFormData({ ...formData, image: url })
 * });
 *
 * // En un input file
 * <input
 *   type="file"
 *   onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])}
 *   disabled={isUploading}
 * />
 * ```
 */
export function useImageUpload(options: UseImageUploadOptions = {}) {
  const {
    folder = "images",
    maxSize = DEFAULT_MAX_SIZE,
    allowedTypes = DEFAULT_ALLOWED_TYPES,
    showToast = true,
    onSuccess,
    onError,
  } = options;

  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUploadedUrl, setLastUploadedUrl] = useState<string | null>(null);

  /**
   * Valida un archivo antes de subirlo
   */
  const validateFile = useCallback(
    (file: File): { valid: boolean; error?: string } => {
      // Validar tipo
      if (!allowedTypes.includes(file.type)) {
        return {
          valid: false,
          error: `Tipo de archivo no permitido. Use: ${allowedTypes.map((t) => t.split("/")[1].toUpperCase()).join(", ")}`,
        };
      }

      // Validar tamaño
      if (file.size > maxSize) {
        const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(1);
        return {
          valid: false,
          error: `El archivo excede el tamaño máximo de ${maxSizeMB}MB`,
        };
      }

      return { valid: true };
    },
    [allowedTypes, maxSize]
  );

  /**
   * Sube una imagen a Vercel Blob Storage
   */
  const uploadImage = useCallback(
    async (file: File, customFolder?: string): Promise<UploadResult> => {
      setError(null);

      // Validar archivo
      const validation = validateFile(file);
      if (!validation.valid) {
        const errorMsg = validation.error || "Archivo inválido";
        setError(errorMsg);
        if (showToast) {
          toast.error("Error de validación", { description: errorMsg });
        }
        onError?.(errorMsg);
        return { success: false, error: errorMsg };
      }

      setIsUploading(true);

      try {
        const targetFolder = customFolder || folder;
        const response = await fetch(
          `/api/upload/image?filename=${encodeURIComponent(file.name)}&folder=${targetFolder}`,
          {
            method: "POST",
            body: file,
          }
        );

        const result = await response.json();

        if (result.success) {
          setLastUploadedUrl(result.data.url);
          if (showToast) {
            toast.success("Imagen subida", {
              description: "La imagen se subió correctamente.",
            });
          }
          onSuccess?.(result.data.url);
          return {
            success: true,
            url: result.data.url,
            pathname: result.data.pathname,
          };
        } else {
          const errorMsg = result.error || "Error al subir imagen";
          setError(errorMsg);
          if (showToast) {
            toast.error("Error al subir imagen", { description: errorMsg });
          }
          onError?.(errorMsg);
          return { success: false, error: errorMsg };
        }
      } catch (err) {
        const errorMsg = "Error de conexión. Intente nuevamente.";
        setError(errorMsg);
        if (showToast) {
          toast.error("Error al subir imagen", { description: errorMsg });
        }
        onError?.(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setIsUploading(false);
      }
    },
    [folder, validateFile, showToast, onSuccess, onError]
  );

  /**
   * Sube múltiples imágenes
   */
  const uploadMultiple = useCallback(
    async (files: File[], customFolder?: string): Promise<UploadResult[]> => {
      const results: UploadResult[] = [];
      for (const file of files) {
        const result = await uploadImage(file, customFolder);
        results.push(result);
      }
      return results;
    },
    [uploadImage]
  );

  /**
   * Limpia el estado de error
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    /** Función para subir una imagen */
    uploadImage,
    /** Función para subir múltiples imágenes */
    uploadMultiple,
    /** Función para validar archivo sin subirlo */
    validateFile,
    /** Indica si hay un upload en progreso */
    isUploading,
    /** Mensaje de error del último intento */
    error,
    /** URL de la última imagen subida exitosamente */
    lastUploadedUrl,
    /** Limpia el estado de error */
    clearError,
  };
}

/**
 * Función utilitaria para subir una imagen sin usar el hook
 * Útil para uploads programáticos fuera de componentes React
 *
 * @example
 * ```ts
 * const url = await uploadImageToBlob(file, "products");
 * ```
 */
export async function uploadImageToBlob(
  file: File,
  folder: string = "images"
): Promise<{ success: boolean; url?: string; error?: string }> {
  // Validar tipo
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowedTypes.includes(file.type)) {
    return { success: false, error: "Tipo de archivo no permitido" };
  }

  // Validar tamaño
  const maxSize = 4.5 * 1024 * 1024;
  if (file.size > maxSize) {
    return { success: false, error: "Archivo muy grande (máx 4.5MB)" };
  }

  try {
    const response = await fetch(
      `/api/upload/image?filename=${encodeURIComponent(file.name)}&folder=${folder}`,
      {
        method: "POST",
        body: file,
      }
    );

    const result = await response.json();

    if (result.success) {
      return { success: true, url: result.data.url };
    } else {
      return { success: false, error: result.error };
    }
  } catch {
    return { success: false, error: "Error de conexión" };
  }
}
