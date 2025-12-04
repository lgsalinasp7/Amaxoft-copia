"use client";

import React, { useState } from "react";
import { X, Phone, Mail, MessageSquare, Calendar, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ContactType } from "@prisma/client";
import { useErrorHandler } from "@/hooks/useErrorHandler";

interface CreateInteractionModalProps {
  quotationId: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const CONTACT_TYPES = [
  { value: ContactType.EMAIL, label: "Email", icon: Mail },
  { value: ContactType.PHONE, label: "Llamada Telefónica", icon: Phone },
  { value: ContactType.WHATSAPP, label: "WhatsApp", icon: MessageSquare },
  { value: ContactType.MEETING, label: "Reunión", icon: Calendar },
  { value: ContactType.OTHER, label: "Otro", icon: User },
];

const INTERACTION_TYPES = [
  "Llamada inicial",
  "Seguimiento",
  "Aclaración de dudas",
  "Negociación",
  "Confirmación",
  "Recordatorio",
  "Otro",
];

export default function CreateInteractionModal({
  quotationId,
  clientName,
  clientEmail,
  clientPhone,
  isOpen,
  onClose,
  onSuccess,
}: CreateInteractionModalProps) {
  const [contactType, setContactType] = useState<ContactType>(ContactType.EMAIL);
  const [type, setType] = useState("");
  const [subject, setSubject] = useState("");
  const [notes, setNotes] = useState("");
  const [duration, setDuration] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [completedAt, setCompletedAt] = useState("");
  const [outcome, setOutcome] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showError } = useErrorHandler();

  const selectedContactType = CONTACT_TYPES.find((ct) => ct.value === contactType);

  React.useEffect(() => {
    if (isOpen) {
      // Generar asunto sugerido basado en el tipo de contacto
      if (contactType === ContactType.EMAIL) {
        setSubject(`Email a ${clientName}`);
      } else if (contactType === ContactType.PHONE) {
        setSubject(`Llamada a ${clientName}`);
      } else if (contactType === ContactType.WHATSAPP) {
        setSubject(`WhatsApp a ${clientName}`);
      } else if (contactType === ContactType.MEETING) {
        setSubject(`Reunión con ${clientName}`);
      } else {
        setSubject(`Contacto con ${clientName}`);
      }
    }
  }, [isOpen, contactType, clientName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/quotations/${quotationId}/interactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contactType,
          type: type || "Seguimiento",
          subject: subject || undefined,
          notes,
          duration: duration ? parseInt(duration) : undefined,
          scheduledAt: scheduledAt || undefined,
          completedAt: completedAt || new Date().toISOString(),
          outcome: outcome || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error al registrar la interacción");
      }

      // Limpiar formulario
      setContactType(ContactType.EMAIL);
      setType("");
      setSubject("");
      setNotes("");
      setDuration("");
      setScheduledAt("");
      setCompletedAt("");
      setOutcome("");

      onSuccess?.();
      onClose();
    } catch (error) {
      showError(error, {
        customTitle: "Error al registrar interacción",
        customMessage: error instanceof Error ? error.message : "No se pudo registrar la interacción. Por favor, intenta nuevamente.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setContactType(ContactType.EMAIL);
      setType("");
      setSubject("");
      setNotes("");
      setDuration("");
      setScheduledAt("");
      setCompletedAt("");
      setOutcome("");
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#166099] to-[#3698d0] text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {selectedContactType && (
                <selectedContactType.icon className="w-6 h-6" />
              )}
              <div>
                <h2 className="text-xl font-bold">Registrar Interacción</h2>
                <p className="text-white/80 text-sm mt-1">{clientName}</p>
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
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Tipo de Contacto */}
            <div>
              <Label htmlFor="contactType" className="text-base font-semibold">
                Tipo de Contacto *
              </Label>
              <Select value={contactType} onValueChange={(value) => setContactType(value as ContactType)}>
                <SelectTrigger id="contactType" className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONTACT_TYPES.map((type) => {
                    const Icon = type.icon;
                    return (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          <span>{type.label}</span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            {/* Tipo de Interacción */}
            <div>
              <Label htmlFor="type" className="text-base font-semibold">
                Tipo de Interacción *
              </Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger id="type" className="mt-2">
                  <SelectValue placeholder="Selecciona el tipo de interacción" />
                </SelectTrigger>
                <SelectContent>
                  {INTERACTION_TYPES.map((interactionType) => (
                    <SelectItem key={interactionType} value={interactionType}>
                      {interactionType}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Asunto */}
            <div>
              <Label htmlFor="subject" className="text-base font-semibold">
                Asunto
              </Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Ej: Seguimiento de cotización"
                className="mt-2"
              />
            </div>

            {/* Notas / Descripción */}
            <div>
              <Label htmlFor="notes" className="text-base font-semibold">
                Notas / Descripción de la Interacción *
              </Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Describe la interacción realizada con el cliente. Ej: 'Se realizó llamada telefónica, el cliente confirmó interés en la cotización y solicitó información adicional sobre el plan PRO'"
                className="mt-2 min-h-[120px]"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Describe detalladamente la interacción realizada. Esta información servirá como evidencia del contacto con el cliente.
              </p>
            </div>

            {/* Duración (para llamadas/reuniones) */}
            {(contactType === ContactType.PHONE || contactType === ContactType.MEETING) && (
              <div>
                <Label htmlFor="duration" className="text-base font-semibold">
                  Duración (minutos)
                </Label>
                <Input
                  id="duration"
                  type="number"
                  min="1"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="Ej: 15"
                  className="mt-2"
                />
              </div>
            )}

            {/* Fecha de Programación (si es futura) */}
            <div>
              <Label htmlFor="scheduledAt" className="text-base font-semibold">
                Fecha de Programación (si es futura)
              </Label>
              <Input
                id="scheduledAt"
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="mt-2"
              />
              <p className="text-xs text-gray-500 mt-1">
                Si la interacción está programada para el futuro, indica la fecha y hora.
              </p>
            </div>

            {/* Fecha de Completación */}
            <div>
              <Label htmlFor="completedAt" className="text-base font-semibold">
                Fecha de Completación
              </Label>
              <Input
                id="completedAt"
                type="datetime-local"
                value={completedAt}
                onChange={(e) => setCompletedAt(e.target.value)}
                className="mt-2"
              />
              <p className="text-xs text-gray-500 mt-1">
                Fecha y hora en que se completó la interacción. Por defecto se usa la fecha actual.
              </p>
            </div>

            {/* Resultado */}
            <div>
              <Label htmlFor="outcome" className="text-base font-semibold">
                Resultado de la Interacción
              </Label>
              <Textarea
                id="outcome"
                value={outcome}
                onChange={(e) => setOutcome(e.target.value)}
                placeholder="Ej: 'Cliente confirmó interés, solicita cotización actualizada con descuento del 10%'"
                className="mt-2 min-h-[80px]"
              />
              <p className="text-xs text-gray-500 mt-1">
                Describe el resultado o conclusión de la interacción.
              </p>
            </div>

            {/* Información del Cliente */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Información del Cliente</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-700">{clientName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-700">{clientEmail}</span>
                </div>
                {clientPhone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-700">{clientPhone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting || !notes.trim()}>
              {isSubmitting ? "Registrando..." : "Registrar Interacción"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

