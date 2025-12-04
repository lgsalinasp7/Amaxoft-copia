"use client";

import React, { useState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Plus, CheckCircle2, Clock, AlertCircle, Trash2, Edit2, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TaskPriority, TaskStatus } from "@prisma/client";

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

interface TaskListProps {
  tasks: Task[];
  quotationId: string;
  onTaskComplete?: (taskId: string) => void;
  onTaskDelete?: (taskId: string) => void;
  onCreateTask?: () => void;
  canEdit?: boolean;
}

const PRIORITY_CONFIG: Record<TaskPriority, { label: string; color: string }> = {
  LOW: { label: "Baja", color: "bg-gray-100 text-gray-700 border-gray-200" },
  MEDIUM: { label: "Media", color: "bg-blue-100 text-blue-700 border-blue-200" },
  HIGH: { label: "Alta", color: "bg-orange-100 text-orange-700 border-orange-200" },
  URGENT: { label: "Urgente", color: "bg-red-100 text-red-700 border-red-200" },
};

const STATUS_CONFIG: Record<TaskStatus, { label: string; color: string; icon: React.ReactNode }> = {
  PENDING: {
    label: "Pendiente",
    color: "bg-amber-100 text-amber-700 border-amber-200",
    icon: <Clock className="w-4 h-4" />,
  },
  IN_PROGRESS: {
    label: "En Progreso",
    color: "bg-blue-100 text-blue-700 border-blue-200",
    icon: <Clock className="w-4 h-4" />,
  },
  COMPLETED: {
    label: "Completada",
    color: "bg-green-100 text-green-700 border-green-200",
    icon: <CheckCircle2 className="w-4 h-4" />,
  },
  CANCELLED: {
    label: "Cancelada",
    color: "bg-gray-100 text-gray-700 border-gray-200",
    icon: <XCircle className="w-4 h-4" />,
  },
};

export default function TaskList({
  tasks,
  quotationId,
  onTaskComplete,
  onTaskDelete,
  onCreateTask,
  canEdit = true,
}: TaskListProps) {
  const isOverdue = (dueDate: Date | string | null | undefined) => {
    if (!dueDate) return false;
    const date = typeof dueDate === "string" ? new Date(dueDate) : dueDate;
    return date < new Date() && date.getTime() < Date.now();
  };

  const pendingTasks = tasks.filter(
    (t) => t.status !== TaskStatus.COMPLETED && t.status !== TaskStatus.CANCELLED
  );
  const completedTasks = tasks.filter((t) => t.status === TaskStatus.COMPLETED);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Tareas</CardTitle>
          {canEdit && onCreateTask && (
            <Button onClick={onCreateTask} size="sm" variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Nueva Tarea
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {tasks.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Clock className="w-12 h-12 mx-auto mb-2 text-gray-400" />
            <p>No hay tareas registradas</p>
            {canEdit && onCreateTask && (
              <Button onClick={onCreateTask} variant="outline" className="mt-4">
                <Plus className="w-4 h-4 mr-2" />
                Crear Primera Tarea
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Tareas Pendientes */}
            {pendingTasks.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  Pendientes ({pendingTasks.length})
                </h3>
                <div className="space-y-3">
                  {pendingTasks.map((task) => {
                    const dueDate = task.dueDate
                      ? typeof task.dueDate === "string"
                        ? new Date(task.dueDate)
                        : task.dueDate
                      : null;
                    const overdue = isOverdue(dueDate);

                    return (
                      <div
                        key={task.id}
                        className={`p-4 rounded-lg border-2 ${
                          overdue ? "border-red-300 bg-red-50" : "border-gray-200 bg-white"
                        } hover:shadow-md transition-shadow`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold text-gray-900">{task.title}</h4>
                              <Badge
                                variant="outline"
                                className={PRIORITY_CONFIG[task.priority].color}
                              >
                                {PRIORITY_CONFIG[task.priority].label}
                              </Badge>
                              <Badge variant="outline" className={STATUS_CONFIG[task.status].color}>
                                {STATUS_CONFIG[task.status].icon}
                                <span className="ml-1">{STATUS_CONFIG[task.status].label}</span>
                              </Badge>
                              {overdue && (
                                <Badge
                                  variant="outline"
                                  className="bg-red-100 text-red-700 border-red-200"
                                >
                                  <AlertCircle className="w-3 h-3 mr-1" />
                                  Vencida
                                </Badge>
                              )}
                            </div>
                            {task.description && (
                              <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                            )}
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              {dueDate && (
                                <span>Vence: {format(dueDate, "dd MMM yyyy", { locale: es })}</span>
                              )}
                              <span>
                                Creada:{" "}
                                {format(
                                  typeof task.createdAt === "string"
                                    ? new Date(task.createdAt)
                                    : task.createdAt,
                                  "dd MMM yyyy",
                                  { locale: es }
                                )}
                              </span>
                            </div>
                          </div>
                          {canEdit && (
                            <div className="flex items-center gap-2">
                              {task.status !== TaskStatus.COMPLETED && onTaskComplete && (
                                <Button
                                  onClick={() => onTaskComplete(task.id)}
                                  size="sm"
                                  variant="outline"
                                  className="text-green-700 hover:bg-green-50"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </Button>
                              )}
                              {onTaskDelete && (
                                <Button
                                  onClick={() => onTaskDelete(task.id)}
                                  size="sm"
                                  variant="outline"
                                  className="text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tareas Completadas */}
            {completedTasks.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  Completadas ({completedTasks.length})
                </h3>
                <div className="space-y-3">
                  {completedTasks.map((task) => {
                    const completedAt = task.completedAt
                      ? typeof task.completedAt === "string"
                        ? new Date(task.completedAt)
                        : task.completedAt
                      : null;

                    return (
                      <div
                        key={task.id}
                        className="p-4 rounded-lg border border-gray-200 bg-gray-50 opacity-75"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold text-gray-700 line-through">
                                {task.title}
                              </h4>
                              <Badge variant="outline" className={STATUS_CONFIG[task.status].color}>
                                {STATUS_CONFIG[task.status].icon}
                                <span className="ml-1">{STATUS_CONFIG[task.status].label}</span>
                              </Badge>
                            </div>
                            {task.description && (
                              <p className="text-sm text-gray-500 line-through">
                                {task.description}
                              </p>
                            )}
                            {completedAt && (
                              <p className="text-xs text-gray-500 mt-2">
                                Completada:{" "}
                                {format(completedAt, "dd MMM yyyy, HH:mm", { locale: es })}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
