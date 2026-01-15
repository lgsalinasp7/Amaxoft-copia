import { useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { useErrorHandler } from "@/hooks/useErrorHandler";

export function useLogoUpload(form: UseFormReturn<any>) {
  const { showError } = useErrorHandler();
  const [photoLogoFile, setPhotoLogoFile] = useState<File | null>(null);
  const [photoLogoUploading, setPhotoLogoUploading] = useState(false);

  const handleLogoUpload = async (file: File | null) => {
    if (!file) return;

    // Validar tipo de archivo (solo imágenes)
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      showError(new Error("Solo se permiten imágenes (JPG, PNG, WEBP)"), {
        customTitle: "Tipo de archivo inválido",
      });
      return;
    }

    setPhotoLogoFile(file);
    setPhotoLogoUploading(true);

    try {
      // Subir en servidor (usa Vercel Blob si está configurado, sino Base64)
      const formData = new FormData();
      formData.append("file", file);
      formData.append("documentType", "logo");

      const response = await fetch("/api/upload/document", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data?.success) {
        throw new Error(data?.error || "Error al subir logo");
      }

      form.setValue("photoLogo", data.data.url);
    } catch (error) {
      setPhotoLogoFile(null);
      showError(error as Error, {
        customTitle: "Error al subir logo",
      });
    } finally {
      setPhotoLogoUploading(false);
    }
  };

  return {
    photoLogoFile,
    photoLogoUploading,
    handleLogoUpload,
  };
}
