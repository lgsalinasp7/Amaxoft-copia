"use client";

import React, { useState } from "react";
import { X, Key, Send, Loader2, Copy, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface PINModalProps {
  isOpen: boolean;
  onClose: () => void;
  quotationId: string;
  quotationNumber: string;
  onSuccess: () => void;
}

export default function PINModal({
  isOpen,
  onClose,
  quotationId,
  quotationNumber,
  onSuccess,
}: PINModalProps) {
  const [pin, setPin] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGeneratePIN = async () => {
    setError(null);
    setIsGenerating(true);

    try {
      const response = await fetch(`/api/quotations/${quotationId}/pin/generate`, {
        method: "POST",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || "Error al generar PIN");
      }

      setPin(result.data?.pin || result.pin);
    } catch (err: any) {
      setError(err.message || "Error al generar PIN");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSendPIN = async () => {
    if (!pin) {
      setError("Primero debes generar el PIN");
      return;
    }

    setError(null);
    setIsSending(true);

    try {
      const response = await fetch("/api/pins/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          quotationId,
          pin,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || "Error al enviar PIN");
      }

      onSuccess();
      handleClose();
    } catch (err: any) {
      setError(err.message || "Error al enviar PIN");
    } finally {
      setIsSending(false);
    }
  };

  const handleCopyPIN = () => {
    if (pin) {
      navigator.clipboard.writeText(pin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleClose = () => {
    setPin(null);
    setError(null);
    setCopied(false);
    onClose();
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
                  <h2 className="text-xl font-bold text-white">PIN de Autorización</h2>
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
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {!pin ? (
              <div className="text-center py-8">
                <Key className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600 mb-6">
                  Genera un PIN de 6 dígitos para que el cliente autorice esta cotización.
                </p>
                <button
                  onClick={handleGeneratePIN}
                  disabled={isGenerating}
                  className="px-6 py-3 bg-[#166099] text-white rounded-lg hover:bg-[#0d4a75] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 mx-auto"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Generando...
                    </>
                  ) : (
                    <>
                      <Key className="w-5 h-5" />
                      Generar PIN
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* PIN generado */}
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-4">PIN generado exitosamente</p>
                  <div className="bg-gradient-to-r from-[#166099] to-[#3698d0] rounded-xl p-8 mb-4">
                    <p className="text-4xl font-bold text-white tracking-wider">{pin}</p>
                  </div>
                  <button
                    onClick={handleCopyPIN}
                    className="flex items-center gap-2 mx-auto text-sm text-[#166099] hover:text-[#0d4a75] transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copiar PIN
                      </>
                    )}
                  </button>
                </div>

                {/* Información */}
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-sm text-amber-800">
                    <strong>Importante:</strong> Este PIN es válido por 15 minutos y tiene 3
                    intentos de validación. Compártelo de forma segura con el cliente.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {pin ? "Cerrar" : "Cancelar"}
            </button>
            {pin && (
              <button
                type="button"
                onClick={handleSendPIN}
                disabled={isSending}
                className="px-4 py-2 text-sm font-medium text-white bg-[#166099] rounded-lg hover:bg-[#0d4a75] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Enviar PIN al Cliente
                  </>
                )}
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
