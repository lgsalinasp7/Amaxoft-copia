import { useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { put } from "@vercel/blob";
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
      // Subir archivo a Vercel Blob
      const timestamp = Date.now();
      const fileName = `users/logos/${timestamp}-${file.name}`;
      const blob = await put(fileName, file, {
        access: "public",
        contentType: file.type,
      });

      form.setValue("photoLogo", blob.url);
      setPhotoLogoUploading(false);
    } catch (error) {
      setPhotoLogoFile(null);
      setPhotoLogoUploading(false);
      showError(error as Error, {
        customTitle: "Error al subir logo",
      });
    }
  };

  return {
    photoLogoFile,
    photoLogoUploading,
    handleLogoUpload,
  };
}
