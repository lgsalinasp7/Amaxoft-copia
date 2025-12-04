"use client";

import React, { useState, useEffect } from "react";
import { X, UserPlus, Loader2, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Advisor {
  id: string;
  userId: string;
  user: {
    name: string;
    customId: string;
    email: string;
  };
  advisorType: string;
  region?: string;
  isActive: boolean;
}

interface AssignAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  quotationId: string;
  quotationNumber: string;
  currentAdvisorId?: string | null;
  onSuccess: () => void;
}

export default function AssignAdvisorModal({
  isOpen,
  onClose,
  quotationId,
  quotationNumber,
  currentAdvisorId,
  onSuccess,
}: AssignAdvisorModalProps) {
  const [advisors, setAdvisors] = useState<Advisor[]>([]);
  const [isLoadingAdvisors, setIsLoadingAdvisors] = useState(false);
  const [selectedAdvisorId, setSelectedAdvisorId] = useState<string>("");
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadAdvisors();
    }
  }, [isOpen]);

  const loadAdvisors = async () => {
    setIsLoadingAdvisors(true);
    try {
      const response = await fetch("/api/advisors?isActive=true&limit=100");
      if (response.ok) {
        const result = await response.json();
        const advisorsData = result.data?.advisors || result.data || [];
        setAdvisors(advisorsData);
      }
    } catch (err) {
      console.error("Error loading advisors:", err);
    } finally {
      setIsLoadingAdvisors(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdvisorId) {
      setError("Debes seleccionar un asesor");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/quotations/assign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          quotationId,
          advisorId: selectedAdvisorId,
          reason: reason || undefined,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || "Error al asignar cotización");
      }

      onSuccess();
      handleClose();
    } catch (err: any) {
      setError(err.message || "Error al asignar cotización");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setSelectedAdvisorId("");
    setReason("");
    setError(null);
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
          className="relative bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="sticky top-0 bg-gradient-to-r from-[#166099] to-[#3698d0] p-6 z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <UserPlus className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">
                    {currentAdvisorId ? "Reasignar Asesor" : "Asignar Asesor"}
                  </h2>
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

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Selector de asesor */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Seleccionar Asesor <span className="text-red-500">*</span>
                </label>
                {isLoadingAdvisors ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-[#166099]" />
                  </div>
                ) : advisors.length === 0 ? (
                  <div className="p-4 bg-gray-50 rounded-lg text-center text-sm text-gray-500">
                    <Users className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                    <p>No hay asesores disponibles</p>
                  </div>
                ) : (
                  <select
                    required
                    value={selectedAdvisorId}
                    onChange={(e) => setSelectedAdvisorId(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#166099] focus:border-transparent"
                  >
                    <option value="">Selecciona un asesor</option>
                    {advisors.map((advisor) => (
                      <option key={advisor.id} value={advisor.id}>
                        {advisor.user.name} ({advisor.user.customId}) -{" "}
                        {advisor.advisorType === "INTERNAL" ? "Interno" : "Externo"}
                        {advisor.region && ` - ${advisor.region}`}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Razón (opcional) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Razón de asignación (opcional)
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#166099] focus:border-transparent resize-none"
                  placeholder="Ej: Asignación manual por carga de trabajo..."
                />
              </div>
            </form>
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
              type="submit"
              onClick={handleSubmit}
              disabled={isSubmitting || !selectedAdvisorId || isLoadingAdvisors}
              className="px-4 py-2 text-sm font-medium text-white bg-[#166099] rounded-lg hover:bg-[#0d4a75] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {currentAdvisorId ? "Reasignando..." : "Asignando..."}
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  {currentAdvisorId ? "Reasignar" : "Asignar"}
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
