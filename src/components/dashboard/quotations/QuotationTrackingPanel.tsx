"use client";

import React, { useState, useEffect, useCallback } from "react";
import { X, Filter, Phone, Loader2, CheckCircle, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import ActivityTimeline from "./ActivityTimeline";
import TaskList from "./TaskList";
import InteractionList from "./InteractionList";
import CreateTaskModal from "./CreateTaskModal";
import CreateInteractionModal from "./CreateInteractionModal";
import ChangeStatusModal from "./ChangeStatusModal";
import ClientProfileTab from "./ClientProfileTab";
import { ContactType, TaskPriority, TaskStatus, QuotationStatus } from "@prisma/client";

interface QuotationTrackingPanelProps {
  quotationId: string;
  isOpen: boolean;
  onClose: () => void;
  onRefresh?: () => void;
  quotationData?: {
    clientName: string;
    clientEmail: string;
    clientPhone?: string;
  };
}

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
    status?: string;
    previousStatus?: string;
    outcome?: string;
    completed?: boolean;
    advisorName?: string;
    advisorCustomId?: string;
    assignedBy?: string;
    pinExpiresAt?: Date | string;
    profileEventType?: "submitted" | "validated" | "rejected";
  };
}

interface Task {
  id: string;
  title: string;
  description?: string | null;
  dueDate?: Date | string | null;
  priority: TaskPriority;
  status: TaskStatus;
  completedAt?: Date | string | null;
  createdAt: Date | string;
  advisor: {
    user: {
      name: string | null;
      customId: string;
    };
  };
}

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

export default function QuotationTrackingPanel({
  quotationId,
  isOpen,
  onClose,
  onRefresh,
  quotationData,
}: QuotationTrackingPanelProps) {
  const [activeTab, setActiveTab] = useState("timeline");
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [allActivities, setAllActivities] = useState<ActivityItem[]>([]); // Guardar todas las actividades
  const [isLoading, setIsLoading] = useState(false);
  const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
  const [isCreateInteractionModalOpen, setIsCreateInteractionModalOpen] = useState(false);
  const [isChangeStatusModalOpen, setIsChangeStatusModalOpen] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<QuotationStatus | null>(null);
  const [showOnlyToday, setShowOnlyToday] = useState(true); // Toggle para mostrar solo hoy o todo
  const [quotationInfo, setQuotationInfo] = useState<{
    clientName: string;
    clientEmail: string;
    clientPhone?: string;
  } | null>(null);
  // Información del cliente y asesor para la pestaña de perfil
  const [clientUserId, setClientUserId] = useState<string | null>(null);
  const [isAssignedAdvisor, setIsAssignedAdvisor] = useState(false);
  const [profileNeedsValidation, setProfileNeedsValidation] = useState(false);

  const getStatusLabel = useCallback((status: string) => {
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
    return statusMap[status] || status;
  }, []);

  const loadQuotationInfo = useCallback(async () => {
    if (quotationData) {
      setQuotationInfo(quotationData);
      // Aún necesitamos cargar el estado desde la API
    }

    try {
      const res = await fetch(`/api/quotations/${quotationId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.data) {
          if (!quotationData) {
            setQuotationInfo({
              clientName: data.data.clientName || "Cliente",
              clientEmail: data.data.clientEmail || "",
              clientPhone: data.data.clientPhone || undefined,
            });
          }
          const status = data.data.status as QuotationStatus;
          console.log("Estado cargado en loadQuotationInfo:", status);
          setCurrentStatus(status || null);

          // Establecer userId del cliente si existe
          if (data.data.user?.id || data.data.userId) {
            setClientUserId(data.data.user?.id || data.data.userId);
          }

          // Verificar si el usuario actual es el asesor asignado
          // Esto se valida en la API, pero aquí verificamos si hay algún asesor asignado
          if (data.data.advisorQuotations && data.data.advisorQuotations.length > 0) {
            // El usuario puede ser el asesor asignado - esto se valida realmente en la API
            setIsAssignedAdvisor(true);
          }

          // Verificar si el perfil necesita validación
          if (data.data.user?.profileCompleted && !data.data.user?.profile?.profileValidated) {
            setProfileNeedsValidation(true);
          }
        }
      }
    } catch (error) {
      console.error("Error loading quotation info:", error);
    }
  }, [quotationId, quotationData]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Cargar información de la cotización para obtener el estado actual
      const quotationRes = await fetch(`/api/quotations/${quotationId}`);
      if (quotationRes.ok) {
        const quotationData = await quotationRes.json();
        if (quotationData.data) {
          const status = quotationData.data.status as QuotationStatus;
          console.log("Estado cargado:", status);
          setCurrentStatus(status || null);
          // Actualizar información del cliente si está disponible
          setQuotationInfo((prev) => {
            // Solo actualizar si no existe información previa o si viene de quotationData
            if (!prev || quotationData.data) {
              return {
                clientName: quotationData.data.clientName || "Cliente",
                clientEmail: quotationData.data.clientEmail || "",
                clientPhone: quotationData.data.clientPhone || undefined,
              };
            }
            return prev;
          });
        }
      }

      // Cargar historial completo
      const historyRes = await fetch(`/api/quotations/${quotationId}/history`);
      let statusHistory: any[] = [];
      let advisorQuotations: any[] = [];
      let historyInteractions: Interaction[] = [];
      let historyTasks: Task[] = [];
      let historyPins: any[] = [];

      if (historyRes.ok) {
        const historyData = await historyRes.json();
        statusHistory = historyData.data?.statusHistory || [];
        advisorQuotations = historyData.data?.advisorQuotations || [];
        historyInteractions = historyData.data?.interactions || [];
        historyTasks = historyData.data?.tasks || [];
        historyPins = historyData.data?.pins || [];
      }

      // Cargar interacciones
      const interactionsRes = await fetch(`/api/quotations/${quotationId}/interactions`);
      if (interactionsRes.ok) {
        const interactionsData = await interactionsRes.json();
        setInteractions(interactionsData.data?.interactions || []);
      }

      // Cargar tareas
      const tasksRes = await fetch(`/api/quotations/${quotationId}/tasks`);
      if (tasksRes.ok) {
        const tasksData = await tasksRes.json();
        setTasks(tasksData.data?.tasks || []);
      }

      // Construir timeline combinado
      const combinedActivities: ActivityItem[] = [];

      // Agregar historial de estados
      if (statusHistory && statusHistory.length > 0) {
        statusHistory.forEach((statusItem: any, index: number) => {
          const previousStatus =
            index < statusHistory.length - 1 ? statusHistory[index + 1]?.status : null;

          const changedByUser = statusItem.changedByUser || {
            name: null,
            customId: statusItem.changedBy,
          };

          // Detectar eventos de perfil basados en el reason
          const reason = statusItem.reason || "";
          const isProfileEvent =
            reason.includes("[PROFILE_SUBMITTED]") ||
            reason.includes("[PROFILE_VALIDATED]") ||
            reason.includes("[PROFILE_REJECTED]");

          if (isProfileEvent) {
            // Determinar tipo de evento de perfil
            let profileEventType: "submitted" | "validated" | "rejected" = "submitted";
            let profileTitle = "Evento de perfil";

            if (reason.includes("[PROFILE_SUBMITTED]")) {
              profileEventType = "submitted";
              profileTitle = "Perfil tributario enviado";
            } else if (reason.includes("[PROFILE_VALIDATED]")) {
              profileEventType = "validated";
              profileTitle = "Perfil tributario validado";
            } else if (reason.includes("[PROFILE_REJECTED]")) {
              profileEventType = "rejected";
              profileTitle = "Perfil tributario rechazado";
            }

            // Limpiar el reason del prefijo de evento
            const cleanReason = reason
              .replace("[PROFILE_SUBMITTED]", "")
              .replace("[PROFILE_VALIDATED]", "")
              .replace("[PROFILE_REJECTED]", "")
              .trim();

            combinedActivities.push({
              id: `profile-${statusItem.id}`,
              type: "profile_event",
              title: profileTitle,
              description: cleanReason || undefined,
              timestamp: statusItem.changedAt,
              user: {
                name: changedByUser.name,
                customId: changedByUser.customId,
              },
              metadata: {
                profileEventType,
              },
            });
          } else {
            // Evento normal de cambio de estado
            combinedActivities.push({
              id: `status-${statusItem.id}`,
              type: "status_change",
              title: `Estado cambiado a ${getStatusLabel(statusItem.status)}`,
              description: reason || undefined,
              timestamp: statusItem.changedAt,
              user: {
                name: changedByUser.name,
                customId: changedByUser.customId,
              },
              metadata: {
                status: statusItem.status,
                previousStatus: previousStatus,
              },
            });
          }
        });
      }

      // Agregar asignaciones de asesores
      if (advisorQuotations && advisorQuotations.length > 0) {
        advisorQuotations.forEach((assignment: any) => {
          combinedActivities.push({
            id: `assignment-${assignment.id}`,
            type: "advisor_assignment",
            title: `Cotización asignada a asesor`,
            description: assignment.notes || undefined,
            timestamp: assignment.assignedAt,
            user: assignment.assigner || {
              name: null,
              customId: assignment.assignedBy || "Sistema",
            },
            metadata: {
              advisorName: assignment.advisor?.user?.name || null,
              advisorCustomId: assignment.advisor?.user?.customId || null,
              assignedBy: assignment.assigner?.name || assignment.assigner?.customId || null,
            },
          });
        });
      }

      // Agregar interacciones
      if (historyInteractions && historyInteractions.length > 0) {
        historyInteractions.forEach((interaction: Interaction) => {
          combinedActivities.push({
            id: interaction.id,
            type: "interaction",
            title: interaction.subject || `${interaction.contactType} - ${interaction.type}`,
            description: interaction.notes,
            timestamp: interaction.createdAt,
            user: interaction.advisor.user,
            metadata: {
              contactType: interaction.contactType,
              outcome: interaction.outcome || undefined,
            },
          });
        });
      }

      // Agregar tareas
      if (historyTasks && historyTasks.length > 0) {
        historyTasks.forEach((task: Task) => {
          combinedActivities.push({
            id: task.id,
            type: "task",
            title: task.title,
            description: task.description || undefined,
            timestamp: task.createdAt,
            user: task.advisor.user,
            metadata: {
              completed: task.status === TaskStatus.COMPLETED,
            },
          });
        });
      }

      // Agregar eventos de PIN (generación y envío)
      if (historyPins && historyPins.length > 0) {
        historyPins.forEach((pin: any) => {
          const createdByUser = pin.createdByUser || {
            name: null,
            customId: pin.createdBy,
          };

          // Evento de generación de PIN
          combinedActivities.push({
            id: `pin-generated-${pin.id}`,
            type: "pin_generation",
            title: "PIN de autorización generado",
            description: `PIN generado y enviado al cliente por email. Expira el ${new Date(pin.expiresAt).toLocaleString("es-ES")}`,
            timestamp: pin.createdAt,
            user: {
              name: createdByUser.name,
              customId: createdByUser.customId,
            },
            metadata: {
              pinExpiresAt: pin.expiresAt,
            },
          });
        });
      }

      // Ordenar por fecha
      combinedActivities.sort((a, b) => {
        const dateA = typeof a.timestamp === "string" ? new Date(a.timestamp) : a.timestamp;
        const dateB = typeof b.timestamp === "string" ? new Date(b.timestamp) : b.timestamp;
        return dateB.getTime() - dateA.getTime();
      });

      // Guardar todas las actividades
      setAllActivities(combinedActivities);

      // Filtrar según el toggle
      if (showOnlyToday) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const todayActivities = combinedActivities.filter((activity) => {
          const activityDate =
            typeof activity.timestamp === "string"
              ? new Date(activity.timestamp)
              : activity.timestamp;
          return activityDate >= today && activityDate < tomorrow;
        });

        setActivities(todayActivities);
      } else {
        setActivities(combinedActivities);
      }
    } catch (error) {
      console.error("Error loading tracking data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [quotationId, getStatusLabel, showOnlyToday]);

  useEffect(() => {
    if (isOpen && quotationId) {
      loadData();
      loadQuotationInfo();
    }
  }, [isOpen, quotationId, loadData, loadQuotationInfo]);

  // Efecto para filtrar actividades cuando cambia el toggle
  useEffect(() => {
    if (allActivities.length > 0) {
      if (showOnlyToday) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const todayActivities = allActivities.filter((activity) => {
          const activityDate =
            typeof activity.timestamp === "string"
              ? new Date(activity.timestamp)
              : activity.timestamp;
          return activityDate >= today && activityDate < tomorrow;
        });

        setActivities(todayActivities);
      } else {
        setActivities(allActivities);
      }
    }
  }, [showOnlyToday, allActivities]);

  const handleTaskComplete = async (taskId: string) => {
    try {
      const res = await fetch(`/api/quotations/${quotationId}/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: TaskStatus.COMPLETED }),
      });
      if (res.ok) {
        loadData();
        onRefresh?.();
      }
    } catch (error) {
      console.error("Error completing task:", error);
    }
  };

  const handleTaskDelete = async (taskId: string) => {
    try {
      const res = await fetch(`/api/quotations/${quotationId}/tasks/${taskId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        loadData();
        onRefresh?.();
      }
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const handleInteractionDelete = async (interactionId: string) => {
    try {
      const res = await fetch(`/api/quotations/${quotationId}/interactions/${interactionId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        loadData();
        onRefresh?.();
      }
    } catch (error) {
      console.error("Error deleting interaction:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-white shadow-xl flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-[#166099] to-[#3698d0] flex-nowrap">
        <div className="flex items-center gap-3 flex-nowrap min-w-0 flex-1">
          <h2 className="text-xl font-bold text-white whitespace-nowrap flex-shrink-0">
            Seguimiento
          </h2>
          {currentStatus && (
            <span className="px-3 py-1 bg-white/20 rounded-full text-sm text-white font-medium whitespace-nowrap flex-shrink-0">
              {getStatusLabel(currentStatus)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 flex-nowrap flex-shrink-0">
          {currentStatus && currentStatus !== QuotationStatus.CLOSED && (
            <Button
              onClick={() => {
                console.log("Botón Avanzar Estado clickeado, estado actual:", currentStatus);
                setIsChangeStatusModalOpen(true);
              }}
              variant="secondary"
              size="sm"
              className="bg-white text-[#166099] hover:bg-gray-100 whitespace-nowrap"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Avanzar Estado
            </Button>
          )}
          {!currentStatus && (
            <div className="text-xs text-white/70 whitespace-nowrap">Cargando estado...</div>
          )}
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/20 transition-colors text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-6">
            <Loader2 className="w-12 h-12 animate-spin text-[#166099]" />
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-900">Cargando seguimiento...</p>
              <p className="text-sm text-gray-500 mt-2">Obteniendo datos de la cotización</p>
            </div>
            {/* Skeleton de las tabs */}
            <div className="w-full space-y-4 mt-8">
              <div className="flex gap-2">
                <div className="h-10 bg-gray-200 rounded-md w-32 animate-pulse" />
                <div className="h-10 bg-gray-200 rounded-md w-32 animate-pulse" />
                <div className="h-10 bg-gray-200 rounded-md w-32 animate-pulse" />
              </div>
              <div className="space-y-3 mt-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-4 border border-gray-200 rounded-lg">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-3 animate-pulse" />
                    <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="timeline">Cronología</TabsTrigger>
              <TabsTrigger value="tasks">Tareas</TabsTrigger>
              <TabsTrigger value="interactions">Interacciones</TabsTrigger>
              <TabsTrigger value="profile" className="relative">
                <User className="w-4 h-4 mr-1" />
                Perfil
                {profileNeedsValidation && (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center bg-yellow-500 text-white text-xs">
                    !
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="timeline" className="mt-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  Historial de línea de tiempo
                </h3>
                <div className="flex items-center gap-3">
                  <label
                    htmlFor="filter-toggle"
                    className="text-sm font-medium text-gray-700 cursor-pointer"
                  >
                    Solo hoy
                  </label>
                  <Switch
                    id="filter-toggle"
                    checked={showOnlyToday}
                    onCheckedChange={setShowOnlyToday}
                    aria-label="Mostrar solo actividades de hoy"
                  />
                </div>
              </div>
              <ActivityTimeline activities={activities} quotationId={quotationId} />
            </TabsContent>

            <TabsContent value="tasks" className="mt-6">
              <TaskList
                tasks={tasks}
                quotationId={quotationId}
                onTaskComplete={handleTaskComplete}
                onTaskDelete={handleTaskDelete}
                onCreateTask={() => setIsCreateTaskModalOpen(true)}
              />
            </TabsContent>

            <TabsContent value="interactions" className="mt-6">
              <InteractionList
                interactions={interactions}
                quotationId={quotationId}
                onInteractionDelete={handleInteractionDelete}
                onCreateInteraction={() => setIsCreateInteractionModalOpen(true)}
              />
            </TabsContent>

            <TabsContent value="profile" className="mt-6">
              <ClientProfileTab
                quotationId={quotationId}
                userId={clientUserId}
                isAssignedAdvisor={isAssignedAdvisor}
                onProfileValidated={() => {
                  // Recargar datos cuando el perfil sea validado
                  loadData();
                  loadQuotationInfo();
                  setProfileNeedsValidation(false);
                  onRefresh?.();
                }}
              />
            </TabsContent>
          </Tabs>
        )}
      </div>

      {/* Modal de Crear Tarea */}
      {quotationInfo && (
        <>
          <CreateTaskModal
            quotationId={quotationId}
            clientName={quotationInfo.clientName}
            clientEmail={quotationInfo.clientEmail}
            clientPhone={quotationInfo.clientPhone}
            isOpen={isCreateTaskModalOpen}
            onClose={() => setIsCreateTaskModalOpen(false)}
            onSuccess={() => {
              loadData();
              onRefresh?.();
            }}
          />
          <CreateInteractionModal
            quotationId={quotationId}
            clientName={quotationInfo.clientName}
            clientEmail={quotationInfo.clientEmail}
            clientPhone={quotationInfo.clientPhone}
            isOpen={isCreateInteractionModalOpen}
            onClose={() => setIsCreateInteractionModalOpen(false)}
            onSuccess={() => {
              loadData();
              onRefresh?.();
            }}
          />
        </>
      )}

      {/* Modal de Cambiar Estado */}
      {currentStatus && (
        <ChangeStatusModal
          quotationId={quotationId}
          currentStatus={currentStatus}
          isOpen={isChangeStatusModalOpen}
          onClose={() => setIsChangeStatusModalOpen(false)}
          onSuccess={() => {
            loadData();
            loadQuotationInfo();
            onRefresh?.();
          }}
        />
      )}
    </div>
  );
}
