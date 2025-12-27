"use client";

import React, { useState } from "react";
import { X, Key, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

interface ValidatePINModalProps {
  isOpen: boolean;
  onClose: () => void;
  quotationId: string;
  quotationNumber: string;
  onSuccess: () => void;
}

export default function ValidatePINModal({
  isOpen,
  onClose,
  quotationId,
  quotationNumber,
  onSuccess,
}: ValidatePINModalProps) {
  const [pin, setPin] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attemptsRemaining, setAttemptsRemaining] = useState<number | null>(null);

  const handleValidatePIN = async () => {
    if (pin.length !== 6) {
      setError("El PIN debe tener 6 dígitos");
      return;
    }

    if (!/^\d{6}$/.test(pin)) {
      setError("El PIN debe contener solo números");
      return;
    }

    setError(null);
    setIsValidating(true);

    try {
      const response = await fetch(`/api/quotations/${quotationId}/pin/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ pin }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || "Error al validar PIN");
      }

      if (result.success && result.data?.isValid) {
        toast.success("✅ Cotización autorizada", {
          description: result.data.message || "Tu cotización ha sido autorizada exitosamente.",
        });
        onSuccess();
        handleClose();
      } else {
        // PIN inválido, expirado o bloqueado
        const data = result.data || {};
        setAttemptsRemaining(data.attemptsRemaining ?? null);

        if (data.isExpired) {
          setError("El PIN ha expirado. Contacta a tu asesor para solicitar uno nuevo.");
        } else if (data.isBlocked) {
          setError("Se agotaron los intentos. El PIN está bloqueado. Contacta a tu asesor.");
        } else {
          setError(data.message || "PIN incorrecto. Verifica el número e intenta nuevamente.");
        }
      }
    } catch (err: any) {
      setError(err.message || "Error al validar PIN. Intenta nuevamente.");
    } finally {
      setIsValidating(false);
    }
  };

  const handleClose = () => {
    setPin("");
    setError(null);
    setAttemptsRemaining(null);
    onClose();
  };

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
    setPin(value);
    setError(null);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="sticky top-0 bg-gradient-to-r from-[#166099] to-[#3698d0] p-6 z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <Key className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Autorizar con PIN</h2>
                  <p className="text-sm text-white/80">{quotationNumber}</p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/20 transition-colors text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-6">
              {/* Instrucciones */}
              <div className="text-center">
                <p className="text-gray-600 mb-2">
                  Ingresa el PIN de 6 dígitos que recibiste por correo electrónico para autorizar
                  esta cotización.
                </p>
                {attemptsRemaining !== null && attemptsRemaining > 0 && (
                  <p className="text-sm text-amber-600 font-medium">
                    Intentos restantes: {attemptsRemaining}
                  </p>
                )}
              </div>

              {/* Error */}
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              {/* Input de PIN */}
              <div>
                <label htmlFor="pin-input" className="block text-sm font-medium text-gray-700 mb-2">
                  PIN de Autorización
                </label>
                <div className="relative">
                  <input
                    id="pin-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pin}
                    onChange={handlePinChange}
                    onKeyPress={(e) => {
                      if (e.key === "Enter" && pin.length === 6) {
                        handleValidatePIN();
                      }
                    }}
                    placeholder="000000"
                    className="w-full px-4 py-3 text-center text-3xl font-bold tracking-widest border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#166099] focus:border-transparent"
                    disabled={isValidating}
                    autoFocus
                  />
                </div>
                <p className="mt-2 text-xs text-gray-500 text-center">
                  Ingresa los 6 dígitos del PIN que recibiste
                </p>
              </div>

              {/* Información adicional */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Nota:</strong> El PIN es válido por 15 minutos y tiene 3 intentos de
                  validación. Si no lo recibiste o expiró, contacta a tu asesor.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleValidatePIN}
              disabled={isValidating || pin.length !== 6}
              className="px-6 py-2 text-sm font-medium text-white bg-[#166099] rounded-lg hover:bg-[#0d4a75] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isValidating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Validando...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Autorizar Cotización
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
