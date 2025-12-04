"use client";

import React from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Plus, Phone, Mail, MessageSquare, Calendar, Trash2, Edit2, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ContactType } from "@prisma/client";

interface Interaction {
  id: string;
  contactType: ContactType;
  type: string;
  subject?: string | null;
  notes: string;
  duration?: number | null;
  scheduledAt?: Date | string | null;
  completedAt?: Date | string | null;
  outcome?: string | null;
  createdAt: Date | string;
  advisor: {
    user: {
      name: string | null;
      customId: string;
    };
  };
}

interface InteractionListProps {
  interactions: Interaction[];
  quotationId: string;
  onInteractionDelete?: (interactionId: string) => void;
  onCreateInteraction?: () => void;
  canEdit?: boolean;
}

const CONTACT_TYPE_CONFIG: Record<
  ContactType,
  { label: string; icon: React.ReactNode; color: string }
> = {
  EMAIL: {
    label: "Email",
    icon: <Mail className="w-4 h-4" />,
    color: "bg-blue-100 text-blue-700 border-blue-200",
  },
  PHONE: {
    label: "Llamada",
    icon: <Phone className="w-4 h-4" />,
    color: "bg-green-100 text-green-700 border-green-200",
  },
  WHATSAPP: {
    label: "WhatsApp",
    icon: <MessageSquare className="w-4 h-4" />,
    color: "bg-emerald-100 text-emerald-700 border-emerald-200",
  },
  MEETING: {
    label: "Reunión",
    icon: <Calendar className="w-4 h-4" />,
    color: "bg-purple-100 text-purple-700 border-purple-200",
  },
};

export default function InteractionList({
  interactions,
  quotationId,
  onInteractionDelete,
  onCreateInteraction,
  canEdit = true,
}: InteractionListProps) {
  const sortedInteractions = [...interactions].sort((a, b) => {
    const dateA = typeof a.createdAt === "string" ? new Date(a.createdAt) : a.createdAt;
    const dateB = typeof b.createdAt === "string" ? new Date(b.createdAt) : b.createdAt;
    return dateB.getTime() - dateA.getTime();
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Interacciones con Cliente</CardTitle>
          {canEdit && onCreateInteraction && (
            <Button onClick={onCreateInteraction} size="sm" variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Nueva Interacción
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {interactions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageSquare className="w-12 h-12 mx-auto mb-2 text-gray-400" />
            <p>No hay interacciones registradas</p>
            {canEdit && onCreateInteraction && (
              <Button onClick={onCreateInteraction} variant="outline" className="mt-4">
                <Plus className="w-4 h-4 mr-2" />
                Registrar Primera Interacción
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {sortedInteractions.map((interaction) => {
              const config = CONTACT_TYPE_CONFIG[interaction.contactType];
              const createdAt =
                typeof interaction.createdAt === "string"
                  ? new Date(interaction.createdAt)
                  : interaction.createdAt;
              const completedAt = interaction.completedAt
                ? typeof interaction.completedAt === "string"
                  ? new Date(interaction.completedAt)
                  : interaction.completedAt
                : null;
              const scheduledAt = interaction.scheduledAt
                ? typeof interaction.scheduledAt === "string"
                  ? new Date(interaction.scheduledAt)
                  : interaction.scheduledAt
                : null;

              return (
                <div
                  key={interaction.id}
                  className="p-4 rounded-lg border border-gray-200 bg-white hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className={config.color}>
                          {config.icon}
                          <span className="ml-1">{config.label}</span>
                        </Badge>
                        {interaction.type && (
                          <Badge
                            variant="outline"
                            className="bg-gray-100 text-gray-700 border-gray-200"
                          >
                            {interaction.type}
                          </Badge>
                        )}
                        {scheduledAt && scheduledAt > new Date() && (
                          <Badge
                            variant="outline"
                            className="bg-purple-100 text-purple-700 border-purple-200"
                          >
                            <Clock className="w-3 h-3 mr-1" />
                            Programada
                          </Badge>
                        )}
                      </div>
                      {interaction.subject && (
                        <h4 className="font-semibold text-gray-900 mb-1">{interaction.subject}</h4>
                      )}
                      <p className="text-sm text-gray-600 mb-2">{interaction.notes}</p>
                      {interaction.duration && (
                        <p className="text-xs text-gray-500 mb-2">
                          Duración: {interaction.duration} minutos
                        </p>
                      )}
                      {interaction.outcome && (
                        <div className="mt-2 p-2 bg-gray-50 rounded-md">
                          <p className="text-xs text-gray-600">
                            <span className="font-semibold">Resultado:</span> {interaction.outcome}
                          </p>
                        </div>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>
                          {completedAt
                            ? `Completada: ${format(completedAt, "dd MMM yyyy, HH:mm", { locale: es })}`
                            : scheduledAt
                              ? `Programada: ${format(scheduledAt, "dd MMM yyyy, HH:mm", { locale: es })}`
                              : `Registrada: ${format(createdAt, "dd MMM yyyy, HH:mm", { locale: es })}`}
                        </span>
                        <span>•</span>
                        <span>
                          {interaction.advisor.user.name || interaction.advisor.user.customId}
                        </span>
                      </div>
                    </div>
                    {canEdit && onInteractionDelete && (
                      <Button
                        onClick={() => onInteractionDelete(interaction.id)}
                        size="sm"
                        variant="outline"
                        className="text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
