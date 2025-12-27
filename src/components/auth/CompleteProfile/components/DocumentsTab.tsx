import React from "react";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { UserDocumentType } from "@prisma/client";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { DocumentUpload } from "../types";
import { cn } from "@/lib/utils";

interface DocumentsTabProps {
  documents: DocumentUpload[];
  requiredDocuments: UserDocumentType[];
  optionalDocuments: UserDocumentType[];
  DOCUMENT_LABELS: Record<UserDocumentType, string>;
  handleDocumentChange: (index: number, file: File | null) => void;
  showMissingError?: boolean;
}

export function DocumentsTab({
  documents,
  requiredDocuments,
  optionalDocuments,
  DOCUMENT_LABELS,
  handleDocumentChange,
  showMissingError = false,
}: DocumentsTabProps) {
  // Función para verificar si un documento requerido está faltante
  const isDocumentMissing = (docType: UserDocumentType): boolean => {
    if (!requiredDocuments.includes(docType)) return false;
    const doc = documents.find((d) => d.type === docType);
    return !doc || (!doc.file && !doc.url);
  };

  // Contar documentos faltantes
  const missingCount = requiredDocuments.filter((docType) => isDocumentMissing(docType)).length;

  return (
    <div className="space-y-6">
      {/* Alerta de documentos faltantes */}
      {showMissingError && missingCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-700 font-medium">
              Faltan {missingCount} documento{missingCount > 1 ? "s" : ""} obligatorio
              {missingCount > 1 ? "s" : ""}
            </p>
            <p className="text-red-600 text-sm mt-1">
              Por favor, carga todos los documentos marcados con asterisco (*) antes de continuar.
            </p>
          </div>
        </div>
      )}

      {/* Documentos Obligatorios */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Documentos Obligatorios</h3>
        <div className="space-y-4">
          {documents
            .filter((doc) => requiredDocuments.includes(doc.type))
            .map((doc) => {
              const docIndex = documents.findIndex((d) => d.type === doc.type);
              const isMissing = isDocumentMissing(doc.type);
              const showError = showMissingError && isMissing;

              return (
                <div
                  key={doc.type}
                  className={cn(
                    "space-y-2 p-4 border rounded-lg transition-colors",
                    showError
                      ? "bg-red-50 border-red-300"
                      : doc.url
                        ? "bg-green-50 border-green-200"
                        : "bg-gray-50 border-gray-200"
                  )}
                >
                  <Label className="flex items-center gap-2">
                    {showError && <AlertCircle className="w-4 h-4 text-red-500" />}
                    <span className={showError ? "text-red-700 font-medium" : ""}>
                      {DOCUMENT_LABELS[doc.type]}
                    </span>
                    <span className="text-red-500">*</span>
                    {showError && (
                      <span className="text-red-500 text-xs font-normal ml-2">(Requerido)</span>
                    )}
                  </Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      onChange={(e) => handleDocumentChange(docIndex, e.target.files?.[0] || null)}
                      className={cn("flex-1", showError && "border-red-300 focus:border-red-500")}
                      disabled={doc.uploading}
                    />
                    {doc.uploading && <Loader2 className="w-4 h-4 animate-spin text-blue-500" />}
                    {doc.url && !doc.uploading && (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    )}
                  </div>
                  {doc.url && (
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <CheckCircle2 className="w-3 h-3 text-green-500" />
                      <span>Archivo subido: {doc.file?.name || "Archivo"}</span>
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        Ver archivo
                      </a>
                    </div>
                  )}
                  {!doc.url && !doc.uploading && (
                    <p className={cn("text-xs", showError ? "text-red-500" : "text-gray-500")}>
                      {showError
                        ? "Este documento es obligatorio. Por favor, selecciona un archivo."
                        : "Formatos aceptados: PDF, JPG, PNG, WEBP (máx. 10MB)"}
                    </p>
                  )}
                </div>
              );
            })}
        </div>
      </div>

      {/* Documentos Opcionales */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Documentos Opcionales</h3>
        <div className="space-y-4">
          {documents
            .filter((doc) => optionalDocuments.includes(doc.type))
            .map((doc) => {
              const docIndex = documents.findIndex((d) => d.type === doc.type);
              return (
                <div key={doc.type} className="space-y-2 p-4 border rounded-lg">
                  <Label>{DOCUMENT_LABELS[doc.type]}</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      onChange={(e) => handleDocumentChange(docIndex, e.target.files?.[0] || null)}
                      className="flex-1"
                      disabled={doc.uploading}
                    />
                    {doc.uploading && <Loader2 className="w-4 h-4 animate-spin text-blue-500" />}
                    {doc.url && !doc.uploading && (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    )}
                  </div>
                  {doc.url && (
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <CheckCircle2 className="w-3 h-3 text-green-500" />
                      <span>Archivo subido: {doc.file?.name || "Archivo"}</span>
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        Ver archivo
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
