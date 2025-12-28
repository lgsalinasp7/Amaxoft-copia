"use client";

import React, { useState } from "react";
import { X, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { QuotationStatus } from "@prisma/client";
import { useErrorHandler } from "@/hooks/useErrorHandler";

interface ChangeStatusModalProps {
  quotationId: string;
  currentStatus: QuotationStatus;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const STATUS_LABELS: Record<QuotationStatus, string> = {
  OPEN: "Abierta",
  ASSIGNED: "Asignada",
  PENDING_AUTHORIZATION: "Por Autorizar",
  AUTHORIZED: "Autorizada",
  PAYMENT_VALIDATING: "Pago en Validacion",
  PAID: "Pagada",
  CLOSED: "Cerrada",
  DISMISSED: "Desestimada",
  EXPIRED: "Expirada",
};

// Flujo de estados posibles según el estado actual
const NEXT_STATUSES: Record<QuotationStatus, QuotationStatus[]> = {
  OPEN: [
    QuotationStatus.ASSIGNED,
    QuotationStatus.PENDING_AUTHORIZATION,
    QuotationStatus.DISMISSED,
  ],
  ASSIGNED: [
    QuotationStatus.PENDING_AUTHORIZATION,
    QuotationStatus.DISMISSED,
    QuotationStatus.EXPIRED,
  ],
  PENDING_AUTHORIZATION: [QuotationStatus.AUTHORIZED, QuotationStatus.DISMISSED],
  AUTHORIZED: [QuotationStatus.PAYMENT_VALIDATING, QuotationStatus.PAID, QuotationStatus.DISMISSED],
  PAYMENT_VALIDATING: [QuotationStatus.PAID, QuotationStatus.AUTHORIZED, QuotationStatus.DISMISSED], // Pago en validacion puede ir a PAID o volver a AUTHORIZED
  PAID: [QuotationStatus.CLOSED],
  CLOSED: [], // Estado final, no se puede cambiar
  DISMISSED: [QuotationStatus.OPEN], // Solo reapertura
  EXPIRED: [QuotationStatus.ASSIGNED, QuotationStatus.DISMISSED],
};

export default function ChangeStatusModal({
  quotationId,
  currentStatus,
  isOpen,
  onClose,
  onSuccess,
}: ChangeStatusModalProps) {
  const [newStatus, setNewStatus] = useState<QuotationStatus | "">("");
  const [dismissalReason, setDismissalReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showError } = useErrorHandler();

  const nextStatuses = NEXT_STATUSES[currentStatus] || [];
  const requiresReason = newStatus === QuotationStatus.DISMISSED;

  React.useEffect(() => {
    if (isOpen) {
      // Resetear formulario cuando se abre
      setNewStatus("");
      setDismissalReason("");
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newStatus) {
      showError(new Error("Debes seleccionar un nuevo estado"), {
        customTitle: "Estado requerido",
        customMessage: "Por favor selecciona el estado al que deseas cambiar la cotización.",
      });
      return;
    }

    if (requiresReason && !dismissalReason.trim()) {
      showError(new Error("Motivo requerido"), {
        customTitle: "Motivo requerido",
        customMessage: "Debes proporcionar un motivo para desestimar la cotización.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/quotations/${quotationId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
          dismissalReason: requiresReason ? dismissalReason : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error al cambiar el estado");
      }

      onSuccess?.();
      onClose();
    } catch (error) {
      showError(error, {
        customTitle: "Error al cambiar estado",
        customMessage:
          error instanceof Error ? error.message : "No se pudo cambiar el estado de la cotización.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setNewStatus("");
      setDismissalReason("");
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#166099] to-[#3698d0] text-white p-6 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6" />
              <div>
                <h2 className="text-xl font-bold">Cambiar Estado</h2>
                <p className="text-white/80 text-sm mt-1">
                  Estado actual:{" "}
                  <span className="font-semibold">{STATUS_LABELS[currentStatus]}</span>
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              disabled={isSubmitting}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/20 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-6">
            {/* Estado Actual */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <Label className="text-sm font-semibold text-gray-700">Estado Actual</Label>
              <p className="text-lg font-bold text-[#166099] mt-1">
                {STATUS_LABELS[currentStatus]}
              </p>
            </div>

            {/* Nuevo Estado */}
            <div>
              <Label htmlFor="newStatus" className="text-base font-semibold">
                Nuevo Estado *
              </Label>
              <Select
                value={newStatus}
                onValueChange={(value) => setNewStatus(value as QuotationStatus)}
              >
                <SelectTrigger id="newStatus" className="mt-2">
                  <SelectValue placeholder="Selecciona el nuevo estado" />
                </SelectTrigger>
                <SelectContent>
                  {nextStatuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {nextStatuses.length === 0 && (
                <p className="text-sm text-gray-500 mt-2">
                  Esta cotización está en estado final y no puede cambiar de estado.
                </p>
              )}
            </div>

            {/* Motivo de Desestimación */}
            {requiresReason && (
              <div>
                <Label htmlFor="dismissalReason" className="text-base font-semibold">
                  Motivo de Desestimación *
                </Label>
                <Textarea
                  id="dismissalReason"
                  value={dismissalReason}
                  onChange={(e) => setDismissalReason(e.target.value)}
                  placeholder="Describe el motivo por el cual se desestima esta cotización..."
                  className="mt-2 min-h-[100px]"
                  required
                />
                <div className="flex items-start gap-2 mt-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-amber-800">
                    El motivo de desestimación es obligatorio y quedará registrado en el historial
                    de la cotización.
                  </p>
                </div>
              </div>
            )}

            {/* Información Adicional */}
            {newStatus && newStatus !== QuotationStatus.DISMISSED && (
              <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-blue-800">
                  La cotización cambiará a{" "}
                  <span className="font-semibold">{STATUS_LABELS[newStatus]}</span> y este cambio
                  quedará registrado en el historial.
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t">
            <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !newStatus || (requiresReason && !dismissalReason.trim())}
            >
              {isSubmitting ? "Cambiando..." : "Cambiar Estado"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
