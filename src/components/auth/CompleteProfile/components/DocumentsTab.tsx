import React from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { UserDocumentType } from "@prisma/client";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { DocumentUpload } from "../types";

interface DocumentsTabProps {
  documents: DocumentUpload[];
  requiredDocuments: UserDocumentType[];
  optionalDocuments: UserDocumentType[];
  DOCUMENT_LABELS: Record<UserDocumentType, string>;
  handleDocumentChange: (index: number, file: File | null) => void;
}

export function DocumentsTab({
  documents,
  requiredDocuments,
  optionalDocuments,
  DOCUMENT_LABELS,
  handleDocumentChange,
}: DocumentsTabProps) {
  return (
    <div className="space-y-6">
      {/* Documentos Obligatorios */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Documentos Obligatorios</h3>
        <div className="space-y-4">
          {documents
            .filter((doc) => requiredDocuments.includes(doc.type))
            .map((doc) => {
              const docIndex = documents.findIndex((d) => d.type === doc.type);
              return (
                <div key={doc.type} className="space-y-2 p-4 border rounded-lg bg-gray-50">
                  <Label className="flex items-center gap-2">
                    {DOCUMENT_LABELS[doc.type]} <span className="text-red-500">*</span>
                  </Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      onChange={(e) => handleDocumentChange(docIndex, e.target.files?.[0] || null)}
                      className="flex-1"
                      disabled={doc.uploading}
                    />
                    {doc.uploading && (
                      <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                    )}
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
                    <p className="text-xs text-gray-500">
                      Formatos aceptados: PDF, JPG, PNG, WEBP (máx. 10MB)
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
                    {doc.uploading && (
                      <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                    )}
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
