import { useState, useCallback, useRef, useEffect } from "react";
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

  // Ref para mantener el estado más reciente de documentos
  const documentsRef = useRef<DocumentUpload[]>(documents);

  // Actualizar ref cuando cambia el estado
  useEffect(() => {
    documentsRef.current = documents;
  }, [documents]);

  const handleDocumentChange = async (index: number, file: File | null) => {
    if (!file) {
      const updated = [...documents];
      updated[index] = { ...updated[index], file: null, url: null };
      setDocuments(updated);
      documentsRef.current = updated;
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
    documentsRef.current = updated;

    try {
      // Crear URL temporal del archivo para validación inmediata
      // El archivo se subirá a Vercel Blob cuando se envíe el formulario completo
      const tempUrl = URL.createObjectURL(file);

      console.log(`[Upload] Documento seleccionado:`, {
        index,
        type: updated[index].type,
        fileName: file.name,
        tempUrl,
      });

      // Actualizar estado con el archivo y URL temporal
      const finalUpdate = [...documentsRef.current];
      finalUpdate[index] = {
        ...finalUpdate[index],
        file,
        url: tempUrl, // URL temporal para validación
        uploading: false,
      };

      // Actualizar tanto el estado como el ref
      setDocuments(finalUpdate);
      documentsRef.current = finalUpdate;

      console.log(
        `[Upload] Estado actualizado:`,
        finalUpdate.map((d) => ({
          type: d.type,
          hasFile: !!d.file,
          hasUrl: !!d.url,
        }))
      );
    } catch (error) {
      console.error(`[Upload] Error al procesar documento:`, error);
      const errorUpdate = [...documentsRef.current];
      errorUpdate[index] = { ...errorUpdate[index], file: null, uploading: false, url: null };
      setDocuments(errorUpdate);
      documentsRef.current = errorUpdate;
      showError(error as Error, {
        customTitle: "Error al procesar archivo",
      });
    }
  };

  const getRequiredDocuments = useCallback((): UserDocumentType[] => {
    if (userType === UserType.NATURAL) {
      return [
        UserDocumentType.CEDULA_COPIA,
        UserDocumentType.RUT,
        UserDocumentType.CAMARA_COMERCIO,
      ];
    } else {
      return [UserDocumentType.RUT, UserDocumentType.CAMARA_COMERCIO];
    }
  }, [userType]);

  const validateRequiredDocuments = useCallback((): { valid: boolean; missingDocs: string[] } => {
    const requiredDocs = getRequiredDocuments();
    const missing: string[] = [];

    // Usar el ref para obtener el estado más reciente
    const currentDocuments = documentsRef.current;

    // Debug: mostrar estado actual de documentos
    console.log("=== Validación de documentos ===");
    console.log("Tipo de usuario:", userType);
    console.log("Documentos requeridos:", requiredDocs);
    console.log(
      "Estado actual de documentos (ref):",
      currentDocuments.map((d) => ({
        type: d.type,
        hasFile: !!d.file,
        hasUrl: !!d.url,
        uploading: d.uploading,
      }))
    );

    requiredDocs.forEach((docType) => {
      const doc = currentDocuments.find((d) => d.type === docType);
      console.log(
        `Verificando ${docType}:`,
        doc ? { hasFile: !!doc.file, hasUrl: !!doc.url } : "NO ENCONTRADO"
      );
      if (!doc || (!doc.file && !doc.url)) {
        missing.push(DOCUMENT_LABELS[docType]);
      }
    });

    console.log("Documentos faltantes:", missing);
    console.log("================================");

    return {
      valid: missing.length === 0,
      missingDocs: missing,
    };
  }, [userType, getRequiredDocuments]);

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
