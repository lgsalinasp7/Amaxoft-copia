"use client";

import React from "react";
import { format, isSameDay } from "date-fns";
import { es } from "date-fns/locale";
import {
  Phone,
  Mail,
  MessageSquare,
  Calendar,
  CheckCircle,
  FileText,
  Clock,
  User,
  UserPlus,
  Edit,
  Filter,
  Key,
  Send,
  UserCheck,
  UserX,
  ClipboardCheck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ContactType, TaskStatus, QuotationStatus } from "@prisma/client";

interface ActivityItem {
  id: string;
  type:
    | "interaction"
    | "task"
    | "status_change"
    | "advisor_assignment"
    | "pin_generation"
    | "pin_sent"
    | "profile_event"
    | "note";
  title: string;
  description?: string;
  timestamp: Date | string;
  user?: {
    name: string | null;
    customId: string;
  };
  metadata?: {
    contactType?: ContactType;
    status?: QuotationStatus | string;
    previousStatus?: QuotationStatus | string;
    outcome?: string;
    completed?: boolean;
    advisorName?: string;
    advisorCustomId?: string;
    assignedBy?: string;
    pinExpiresAt?: Date | string;
    profileEventType?: "submitted" | "validated" | "rejected";
  };
}

interface ActivityTimelineProps {
  activities: ActivityItem[];
  quotationId: string;
}

const getActivityIcon = (type: string, metadata?: ActivityItem["metadata"]) => {
  if (type === "interaction" && metadata?.contactType) {
    switch (metadata.contactType) {
      case "EMAIL":
        return <Mail className="w-4 h-4" />;
      case "PHONE":
        return <Phone className="w-4 h-4" />;
      case "WHATSAPP":
        return <MessageSquare className="w-4 h-4" />;
      case "MEETING":
        return <Calendar className="w-4 h-4" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  }
  if (type === "task") {
    return metadata?.completed ? (
      <CheckCircle className="w-4 h-4" />
    ) : (
      <Clock className="w-4 h-4" />
    );
  }
  if (type === "status_change") {
    return <FileText className="w-4 h-4" />;
  }
  if (type === "advisor_assignment") {
    return <UserPlus className="w-4 h-4" />;
  }
  if (type === "pin_generation" || type === "pin_sent") {
    return <Key className="w-4 h-4" />;
  }
  if (type === "profile_event") {
    const eventType = metadata?.profileEventType;
    if (eventType === "validated") {
      return <UserCheck className="w-4 h-4" />;
    } else if (eventType === "rejected") {
      return <UserX className="w-4 h-4" />;
    }
    return <ClipboardCheck className="w-4 h-4" />;
  }
  return <Edit className="w-4 h-4" />;
};

const getActivityColor = (type: string, metadata?: ActivityItem["metadata"]) => {
  if (type === "interaction" && metadata?.contactType) {
    switch (metadata.contactType) {
      case "EMAIL":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "PHONE":
        return "bg-green-100 text-green-700 border-green-200";
      case "WHATSAPP":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "MEETING":
        return "bg-purple-100 text-purple-700 border-purple-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  }
  if (type === "task") {
    return metadata?.completed
      ? "bg-green-100 text-green-700 border-green-200"
      : "bg-amber-100 text-amber-700 border-amber-200";
  }
  if (type === "status_change") {
    return "bg-indigo-100 text-indigo-700 border-indigo-200";
  }
  if (type === "advisor_assignment") {
    return "bg-purple-100 text-purple-700 border-purple-200";
  }
  if (type === "pin_generation" || type === "pin_sent") {
    return "bg-amber-100 text-amber-700 border-amber-200";
  }
  if (type === "profile_event") {
    const eventType = metadata?.profileEventType;
    if (eventType === "validated") {
      return "bg-green-100 text-green-700 border-green-200";
    } else if (eventType === "rejected") {
      return "bg-red-100 text-red-700 border-red-200";
    }
    return "bg-cyan-100 text-cyan-700 border-cyan-200";
  }
  return "bg-gray-100 text-gray-700 border-gray-200";
};

const getContactTypeLabel = (type?: ContactType) => {
  switch (type) {
    case "EMAIL":
      return "Email";
    case "PHONE":
      return "Llamada";
    case "WHATSAPP":
      return "WhatsApp";
    case "MEETING":
      return "Reunión";
    default:
      return "Interacción";
  }
};

const getStatusLabel = (status?: string) => {
  const statusMap: Record<string, string> = {
    OPEN: "Abierta",
    ASSIGNED: "Asignada",
    PENDING_AUTHORIZATION: "Por Autorizar",
    AUTHORIZED: "Autorizada",
    PAID: "Pagada",
    CLOSED: "Cerrada",
    DISMISSED: "Desestimada",
    EXPIRED: "Expirada",
  };
  return statusMap[status || ""] || status || "Desconocido";
};

export default function ActivityTimeline({ activities, quotationId }: ActivityTimelineProps) {
  // Agrupar actividades por fecha
  const groupedActivities = React.useMemo(() => {
    const groups: Record<string, ActivityItem[]> = {};

    activities.forEach((activity) => {
      const timestamp =
        typeof activity.timestamp === "string" ? new Date(activity.timestamp) : activity.timestamp;
      const dateKey = format(timestamp, "yyyy-MM-dd");

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(activity);
    });

    // Ordenar fechas descendente
    const sortedDates = Object.keys(groups).sort((a, b) => b.localeCompare(a));

    return sortedDates.map((date) => ({
      date,
      activities: groups[date].sort((a, b) => {
        const timestampA = typeof a.timestamp === "string" ? new Date(a.timestamp) : a.timestamp;
        const timestampB = typeof b.timestamp === "string" ? new Date(b.timestamp) : b.timestamp;
        return timestampB.getTime() - timestampA.getTime();
      }),
    }));
  }, [activities]);

  if (activities.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <FileText className="w-12 h-12 mx-auto mb-2 text-gray-400" />
        <p>No hay actividades registradas</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {groupedActivities.map(({ date, activities: dayActivities }) => {
        const dateObj = new Date(date);
        const isToday = isSameDay(dateObj, new Date());

        return (
          <div key={date} className="relative">
            {/* Marcador de fecha */}
            <div className="flex items-center gap-4 mb-4">
              <div className="px-3 py-1 bg-gray-100 rounded-md text-sm font-medium text-gray-700">
                {isToday ? "Hoy" : format(dateObj, "d MMM, yyyy", { locale: es })}
              </div>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            {/* Línea vertical */}
            <div className="absolute left-4 top-8 bottom-0 w-0.5 bg-gray-200" />

            {/* Actividades del día */}
            <div className="space-y-4 ml-0">
              {dayActivities.map((activity) => {
                const timestamp =
                  typeof activity.timestamp === "string"
                    ? new Date(activity.timestamp)
                    : activity.timestamp;

                return (
                  <div key={activity.id} className="relative flex gap-4">
                    {/* Icono */}
                    <div
                      className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 ${getActivityColor(activity.type, activity.metadata)}`}
                    >
                      {getActivityIcon(activity.type, activity.metadata)}
                    </div>

                    {/* Contenido */}
                    <div className="flex-1 pb-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs text-gray-500 font-medium">
                              {format(timestamp, "h:mm a", { locale: es })}
                            </span>
                            <span className="text-gray-300">•</span>
                            <h4 className="font-medium text-gray-900 text-sm">{activity.title}</h4>
                            {activity.type === "interaction" && activity.metadata?.contactType && (
                              <Badge variant="outline" className="text-xs">
                                {getContactTypeLabel(activity.metadata.contactType)}
                              </Badge>
                            )}
                            {activity.type === "status_change" && activity.metadata?.status && (
                              <Badge
                                variant="outline"
                                className="text-xs bg-indigo-50 text-indigo-700 border-indigo-200"
                              >
                                {getStatusLabel(activity.metadata.status)}
                              </Badge>
                            )}
                            {activity.type === "advisor_assignment" && (
                              <Badge
                                variant="outline"
                                className="text-xs bg-purple-50 text-purple-700 border-purple-200"
                              >
                                Asignación
                              </Badge>
                            )}
                            {activity.type === "task" && (
                              <Badge
                                variant="outline"
                                className={`text-xs ${
                                  activity.metadata?.completed
                                    ? "bg-green-50 text-green-700 border-green-200"
                                    : "bg-amber-50 text-amber-700 border-amber-200"
                                }`}
                              >
                                {activity.metadata?.completed ? "Completada" : "Pendiente"}
                              </Badge>
                            )}
                            {activity.type === "profile_event" && (
                              <Badge
                                variant="outline"
                                className={`text-xs ${
                                  activity.metadata?.profileEventType === "validated"
                                    ? "bg-green-50 text-green-700 border-green-200"
                                    : activity.metadata?.profileEventType === "rejected"
                                      ? "bg-red-50 text-red-700 border-red-200"
                                      : "bg-cyan-50 text-cyan-700 border-cyan-200"
                                }`}
                              >
                                {activity.metadata?.profileEventType === "validated"
                                  ? "Validado"
                                  : activity.metadata?.profileEventType === "rejected"
                                    ? "Rechazado"
                                    : "Enviado"}
                              </Badge>
                            )}
                          </div>
                          {activity.description && (
                            <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                          )}
                          {activity.type === "status_change" &&
                            activity.metadata?.previousStatus && (
                              <p className="text-xs text-gray-500 mt-1">
                                Estado anterior:{" "}
                                <span className="font-medium">
                                  {getStatusLabel(activity.metadata.previousStatus)}
                                </span>
                              </p>
                            )}
                          {activity.type === "advisor_assignment" &&
                            activity.metadata?.advisorName && (
                              <p className="text-xs text-gray-600 mt-1">
                                Asesor:{" "}
                                <span className="font-medium">
                                  {activity.metadata.advisorName} (
                                  {activity.metadata.advisorCustomId})
                                </span>
                                {activity.metadata.assignedBy && (
                                  <span className="text-gray-500">
                                    {" "}
                                    • Asignado por: {activity.metadata.assignedBy}
                                  </span>
                                )}
                              </p>
                            )}
                          {activity.metadata?.outcome && (
                            <div className="mt-2 p-2 bg-gray-50 rounded-md">
                              <p className="text-xs text-gray-600">
                                <span className="font-semibold">Resultado:</span>{" "}
                                {activity.metadata.outcome}
                              </p>
                            </div>
                          )}
                          {activity.user && (
                            <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                              <User className="w-3 h-3" />
                              <span>{activity.user.name || activity.user.customId}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
