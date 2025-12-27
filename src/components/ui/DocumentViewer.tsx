"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Download, X, FileText, Image as ImageIcon } from "lucide-react";

interface DocumentViewerProps {
  isOpen: boolean;
  onClose: () => void;
  fileUrl: string;
  fileName: string;
  documentType?: string;
}

export function DocumentViewer({
  isOpen,
  onClose,
  fileUrl,
  fileName,
  documentType,
}: DocumentViewerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Determinar el tipo de archivo
  const isPDF = fileUrl.includes(".pdf") || fileUrl.startsWith("data:application/pdf");
  const isImage = fileUrl.match(/\.(jpg|jpeg|png|webp|gif)$/i) || 
                  fileUrl.startsWith("data:image/");

  const handleLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
    setErrorMessage("No se pudo cargar el documento. Intenta descargarlo directamente.");
  };

  const handleDownload = () => {
    try {
      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = fileName;
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error al descargar:", error);
      // Fallback: abrir en nueva pestaña
      window.open(fileUrl, "_blank");
    }
  };

  const handleOpenInNewTab = () => {
    window.open(fileUrl, "_blank");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] w-full p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isPDF ? (
                <FileText className="w-5 h-5 text-red-600" />
              ) : isImage ? (
                <ImageIcon className="w-5 h-5 text-blue-600" />
              ) : (
                <FileText className="w-5 h-5 text-gray-600" />
              )}
              <div>
                <DialogTitle className="text-lg font-semibold">
                  {documentType || "Documento"}
                </DialogTitle>
                <p className="text-sm text-gray-500 mt-1">{fileName}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownload}
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Descargar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenInNewTab}
                className="flex items-center gap-2"
              >
                Abrir en nueva pestaña
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="relative w-full h-[calc(90vh-120px)] bg-gray-100 overflow-auto">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
              <div className="text-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Cargando documento...</p>
              </div>
            </div>
          )}

          {hasError ? (
            <div className="flex flex-col items-center justify-center h-full p-8">
              <X className="w-12 h-12 text-red-500 mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">
                Error al cargar el documento
              </p>
              <p className="text-sm text-gray-600 mb-6 text-center max-w-md">
                {errorMessage}
              </p>
              <div className="flex gap-3">
                <Button onClick={handleDownload} variant="default">
                  <Download className="w-4 h-4 mr-2" />
                  Descargar documento
                </Button>
                <Button onClick={handleOpenInNewTab} variant="outline">
                  Abrir en nueva pestaña
                </Button>
              </div>
            </div>
          ) : (
            <>
              {isPDF ? (
                <iframe
                  src={fileUrl}
                  className="w-full h-full border-0"
                  title={fileName}
                  onLoad={handleLoad}
                  onError={handleError}
                />
              ) : isImage ? (
                <div className="flex items-center justify-center h-full p-4">
                  <img
                    src={fileUrl}
                    alt={fileName}
                    className="max-w-full max-h-full object-contain"
                    onLoad={handleLoad}
                    onError={handleError}
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full p-8">
                  <FileText className="w-16 h-16 text-gray-400 mb-4" />
                  <p className="text-lg font-medium text-gray-900 mb-2">
                    Vista previa no disponible
                  </p>
                  <p className="text-sm text-gray-600 mb-6">
                    Este tipo de archivo no se puede visualizar directamente.
                  </p>
                  <Button onClick={handleDownload} variant="default">
                    <Download className="w-4 h-4 mr-2" />
                    Descargar documento
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

