import { useState } from "react";
import { put } from "@vercel/blob";
import { UserType, UserDocumentType } from "@prisma/client";
import { DocumentUpload } from "../types";
import { useErrorHandler } from "@/hooks/useErrorHandler";

const DOCUMENT_LABELS: Record<UserDocumentType, string> = {
  CEDULA_COPIA: "Fotocopia de cédula",
  RUT: "RUT",
  CAMARA_COMERCIO: "Cámara de comercio",
  CONTRATO_ALCANCE: "Contrato-Alcance de contratación",
  CARTA_AUTORIZACION_FACTURA: "Carta autorizando factura",
  OTHER: "Otro documento",
};

export function useDocuments(userType: UserType) {
  const { showError } = useErrorHandler();
  const [documents, setDocuments] = useState<DocumentUpload[]>([
    { type: UserDocumentType.CEDULA_COPIA, file: null, url: null, uploading: false },
    { type: UserDocumentType.RUT, file: null, url: null, uploading: false },
    { type: UserDocumentType.CAMARA_COMERCIO, file: null, url: null, uploading: false },
    { type: UserDocumentType.CONTRATO_ALCANCE, file: null, url: null, uploading: false },
    {
      type: UserDocumentType.CARTA_AUTORIZACION_FACTURA,
      file: null,
      url: null,
      uploading: false,
    },
  ]);

  const handleDocumentChange = async (index: number, file: File | null) => {
    if (!file) {
      const updated = [...documents];
      updated[index] = { ...updated[index], file: null, url: null };
      setDocuments(updated);
      return;
    }

    // Validar tamaño (máximo 10MB)
    if (file.size > 10 * 1024 * 1024) {
      showError(new Error("El archivo no puede ser mayor a 10MB"), {
        customTitle: "Archivo muy grande",
      });
      return;
    }

    // Validar tipo de archivo (PDF, imágenes)
    const validTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      showError(new Error("Solo se permiten archivos PDF o imágenes (JPG, PNG, WEBP)"), {
        customTitle: "Tipo de archivo inválido",
      });
      return;
    }

    const updated = [...documents];
    updated[index] = { ...updated[index], file, uploading: true };
    setDocuments(updated);

    try {
      // Subir archivo a Vercel Blob
      const timestamp = Date.now();
      const fileName = `users/documents/${timestamp}-${file.name}`;
      const blob = await put(fileName, file, {
        access: "public",
        contentType: file.type,
      });

      updated[index] = {
        ...updated[index],
        file,
        url: blob.url,
        uploading: false,
      };
      setDocuments(updated);
    } catch (error) {
      updated[index] = { ...updated[index], file: null, uploading: false };
      setDocuments(updated);
      showError(error as Error, {
        customTitle: "Error al subir archivo",
      });
    }
  };

  const getRequiredDocuments = (): UserDocumentType[] => {
    if (userType === UserType.NATURAL) {
      return [
        UserDocumentType.CEDULA_COPIA,
        UserDocumentType.RUT,
        UserDocumentType.CAMARA_COMERCIO,
      ];
    } else {
      return [UserDocumentType.RUT, UserDocumentType.CAMARA_COMERCIO];
    }
  };

  const validateRequiredDocuments = (): { valid: boolean; missingDocs: string[] } => {
    const requiredDocuments = getRequiredDocuments();
    const missing: string[] = [];

    requiredDocuments.forEach((docType) => {
      const doc = documents.find((d) => d.type === docType);
      if (!doc || (!doc.file && !doc.url)) {
        missing.push(DOCUMENT_LABELS[docType]);
      }
    });

    return {
      valid: missing.length === 0,
      missingDocs: missing,
    };
  };

  const requiredDocuments = getRequiredDocuments();
  const optionalDocuments: UserDocumentType[] = [
    UserDocumentType.CONTRATO_ALCANCE,
    UserDocumentType.CARTA_AUTORIZACION_FACTURA,
  ];

  return {
    documents,
    handleDocumentChange,
    validateRequiredDocuments,
    requiredDocuments,
    optionalDocuments,
    DOCUMENT_LABELS,
  };
}
