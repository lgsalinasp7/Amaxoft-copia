"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle, X } from "lucide-react";
import { ApiError } from "@/lib/error-utils";
import { getErrorTitle, formatErrorDetails } from "@/lib/error-utils";
import { ErrorCode } from "@/lib/errors";

interface ErrorModalProps {
  open: boolean;
  onClose: () => void;
  error: ApiError;
  onRetry?: () => void;
}

/**
 * Modal para mostrar errores críticos
 * 
 * Se usa para errores que requieren atención especial:
 * - Errores 500 (servidor)
 * - Errores de servicios externos
 * - Errores críticos del sistema
 */
export function ErrorModal({ open, onClose, error, onRetry }: ErrorModalProps) {
  const title = getErrorTitle(error.errorCode);
  const details = formatErrorDetails(error.details);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20">
              <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
            <DialogTitle className="text-red-900 dark:text-red-100">
              {title}
            </DialogTitle>
          </div>
          <DialogDescription className="pt-2 text-base">
            {error.error}
          </DialogDescription>
        </DialogHeader>

        {details && (
          <div className="rounded-md bg-red-50 dark:bg-red-900/10 p-3">
            <p className="text-sm text-red-800 dark:text-red-200">
              <strong>Detalles:</strong>
            </p>
            <pre className="mt-1 text-xs text-red-700 dark:text-red-300 whitespace-pre-wrap break-words">
              {details}
            </pre>
          </div>
        )}

        <div className="rounded-md bg-blue-50 dark:bg-blue-900/10 p-3">
          <p className="text-xs text-blue-800 dark:text-blue-200">
            <strong>Información:</strong> Si el problema persiste, contacta al soporte técnico.
            <br />
            Código de error: <code className="font-mono">{error.errorCode}</code>
          </p>
        </div>

        <DialogFooter>
          {onRetry && (
            <Button
              variant="outline"
              onClick={onRetry}
              className="mr-2"
            >
              Reintentar
            </Button>
          )}
          <Button onClick={onClose} variant="destructive">
            Cerrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

