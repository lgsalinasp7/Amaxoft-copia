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
import { TaskPriority } from "@prisma/client";
import { useErrorHandler } from "@/hooks/useErrorHandler";

interface CreateTaskModalProps {
  quotationId: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const CONTACT_TYPES = [
  { value: "EMAIL", label: "Enviar Email", icon: Mail },
  { value: "PHONE", label: "Llamar por Teléfono", icon: Phone },
  { value: "WHATSAPP", label: "Enviar WhatsApp", icon: MessageSquare },
  { value: "MEETING", label: "Programar Reunión", icon: Calendar },
  { value: "OTHER", label: "Otro Contacto", icon: User },
];

const PRIORITY_OPTIONS = [
  { value: TaskPriority.LOW, label: "Baja" },
  { value: TaskPriority.MEDIUM, label: "Media" },
  { value: TaskPriority.HIGH, label: "Alta" },
  { value: TaskPriority.URGENT, label: "Urgente" },
];

export default function CreateTaskModal({
  quotationId,
  clientName,
  clientEmail,
  clientPhone,
  isOpen,
  onClose,
  onSuccess,
}: CreateTaskModalProps) {
  const [contactType, setContactType] = useState<string>("EMAIL");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<TaskPriority>(TaskPriority.MEDIUM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showError } = useErrorHandler();

  const selectedContactType = CONTACT_TYPES.find((ct) => ct.value === contactType);

  React.useEffect(() => {
    if (isOpen && contactType) {
      // Generar título automático basado en el tipo de contacto
      const contactLabel = CONTACT_TYPES.find((ct) => ct.value === contactType)?.label || "Contactar";
      setTitle(`${contactLabel} - ${clientName}`);
      
      // Generar descripción sugerida
      let suggestedDescription = `Contactar a realizar con ${clientName}`;
      if (contactType === "EMAIL") {
        suggestedDescription = `Enviar email a ${clientName} (${clientEmail})`;
      } else if (contactType === "PHONE") {
        suggestedDescription = clientPhone 
          ? `Llamar a ${clientName} al teléfono ${clientPhone}`
          : `Llamar a ${clientName}`;
      } else if (contactType === "WHATSAPP") {
        suggestedDescription = clientPhone 
          ? `Enviar mensaje de WhatsApp a ${clientName} (${clientPhone})`
          : `Enviar mensaje de WhatsApp a ${clientName}`;
      } else if (contactType === "MEETING") {
        suggestedDescription = `Programar reunión con ${clientName}`;
      }
      setDescription(suggestedDescription);
    }
  }, [isOpen, contactType, clientName, clientEmail, clientPhone]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/quotations/${quotationId}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          dueDate: dueDate || undefined,
          priority,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error al crear la tarea");
      }

      // Limpiar formulario
      setTitle("");
      setDescription("");
      setDueDate("");
      setPriority(TaskPriority.MEDIUM);
      setContactType("EMAIL");

      onSuccess?.();
      onClose();
    } catch (error) {
      showError(error, {
        customTitle: "Error al crear tarea",
        customMessage: error instanceof Error ? error.message : "No se pudo crear la tarea. Por favor, intenta nuevamente.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setTitle("");
      setDescription("");
      setDueDate("");
      setPriority(TaskPriority.MEDIUM);
      setContactType("EMAIL");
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
                <h2 className="text-xl font-bold">Contactar Cliente</h2>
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
                Tipo de Contacto
              </Label>
              <Select value={contactType} onValueChange={setContactType}>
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

            {/* Título */}
            <div>
              <Label htmlFor="title" className="text-base font-semibold">
                Título de la Tarea *
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej: Enviar email de seguimiento"
                className="mt-2"
                required
              />
            </div>

            {/* Descripción */}
            <div>
              <Label htmlFor="description" className="text-base font-semibold">
                Descripción / Evidencia *
              </Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe el contacto realizado o a realizar. Ej: 'Se envió email con información de la cotización y se solicitó confirmación de datos DIAN'"
                className="mt-2 min-h-[120px]"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Describe el contacto realizado o a realizar. Esta descripción servirá como evidencia del seguimiento.
              </p>
            </div>

            {/* Fecha de Vencimiento */}
            <div>
              <Label htmlFor="dueDate" className="text-base font-semibold">
                Fecha de Vencimiento (Opcional)
              </Label>
              <Input
                id="dueDate"
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-2"
              />
              <p className="text-xs text-gray-500 mt-1">
                Si es una reunión programada o seguimiento futuro, indica la fecha y hora.
              </p>
            </div>

            {/* Prioridad */}
            <div>
              <Label htmlFor="priority" className="text-base font-semibold">
                Prioridad
              </Label>
              <Select
                value={priority}
                onValueChange={(value) => setPriority(value as TaskPriority)}
              >
                <SelectTrigger id="priority" className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITY_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creando..." : "Crear Tarea"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

