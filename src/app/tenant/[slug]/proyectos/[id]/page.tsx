"use client";

/**
 * Página de Dashboard del Proyecto
 * Adapta la vista según el modo de gestión (Sencillo/Scrum)
 * Usa modales siguiendo el patrón del proyecto (Dialog de Radix UI + sonner)
 */

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Users,
  TrendingUp,
  Settings,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Plus,
} from "lucide-react";
import { TareaSimpleCard, ProgresoVisual, TareaFormModal } from "@/components/proyectos/sencillo";
import {
  SprintBoard,
  ProductBacklogList,
  BacklogItemFormModal,
} from "@/components/proyectos/scrum";
import { toast } from "sonner";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { useApiQuery } from "@/hooks/useApiQuery";

interface DashboardData {
  proyecto: {
    id: string;
    codigo: string;
    nombre: string;
    descripcion?: string;
    metodoGestion: "SENCILLO" | "SCRUM";
    estado: string;
    prioridad: string;
    fechaInicio?: string;
    fechaFinEstimada?: string;
    porcentajeAvance: number;
    presupuestoEstimado?: number;
    costoReal?: number;
    clienteNombre?: string;
  };
  estadisticas: {
    tareasCompletadas: number;
    tareasTotal: number;
    horasRegistradas: number;
    horasEstimadas: number;
    presupuestoUsado: number;
    diasRestantes: number;
  };
  // Datos específicos de modo Scrum
  sprintActual?: Record<string, unknown>;
  burndown?: Array<Record<string, unknown>>;
  backlog?: Record<string, unknown>;
  equipo?: Record<string, unknown>;
  // Datos específicos de modo Sencillo
  tareas?: Array<Record<string, unknown>>;
  proximasTareas?: Array<Record<string, unknown>>;
  actividadReciente: Array<Record<string, unknown>>;
  alertas: Array<Record<string, unknown>>;
}

export default function ProyectoDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;
  const id = params?.id as string;

  const [activeTab, setActiveTab] = useState("overview");

  // Estados para modales
  const [isTareaModalOpen, setIsTareaModalOpen] = useState(false);
  const [selectedTarea, setSelectedTarea] = useState<Record<string, unknown> | null>(null);
  const [isBacklogModalOpen, setIsBacklogModalOpen] = useState(false);
  const [selectedBacklogItem, setSelectedBacklogItem] = useState<Record<string, unknown> | null>(
    null
  );

  // Múltiples consultas paralelas
  const {
    data: dashboardData,
    isLoading: isLoadingDashboard,
    refetch: refetchDashboard,
  } = useApiQuery<DashboardData>(
    slug && id ? `/api/tenant/${slug}/proyectos/${id}/dashboard` : null,
    { enabled: !!slug && !!id }
  );

  const {
    data: tareasData,
    isLoading: isLoadingTareas,
    refetch: refetchTareas,
  } = useApiQuery<Array<Record<string, unknown>>>(
    slug && id ? `/api/tenant/${slug}/proyectos/${id}/tareas` : null,
    {
      enabled: !!slug && !!id,
    }
  );

  const {
    data: backlogData,
    isLoading: isLoadingBacklog,
    refetch: refetchBacklog,
  } = useApiQuery<Array<Record<string, unknown>>>(
    slug && id ? `/api/tenant/${slug}/proyectos/${id}/backlog` : null,
    {
      enabled: !!slug && !!id,
    }
  );

  const isLoading = isLoadingDashboard || isLoadingTareas || isLoadingBacklog;
  const tareas = tareasData || [];
  const backlogItems = backlogData || [];

  // Función para refrescar todos los datos
  const fetchDashboard = async () => {
    await Promise.all([refetchDashboard(), refetchTareas(), refetchBacklog()]);
  };

  // Handlers para tareas (Modo Sencillo)
  const handleAddTarea = () => {
    setSelectedTarea(null);
    setIsTareaModalOpen(true);
  };

  const handleTareaSave = () => {
    fetchDashboard();
  };

  // Handlers para backlog (Modo Scrum)
  const handleAddBacklogItem = () => {
    setSelectedBacklogItem(null);
    setIsBacklogModalOpen(true);
  };

  const handleEditBacklogItem = (itemId: string) => {
    const item = backlogItems.find((i: Record<string, unknown>) => (i.id as string) === itemId);
    if (item) {
      setSelectedBacklogItem(item);
      setIsBacklogModalOpen(true);
    }
  };

  const handleBacklogItemSave = () => {
    fetchDashboard();
  };

  if (isLoading || !dashboardData) {
    return <LoadingSpinner size="lg" />;
  }

  const { proyecto, estadisticas, alertas } = dashboardData;
  const isSencillo = proyecto.metodoGestion === "SENCILLO";

  return (
    <ProtectedTenantPage permission="proyectos.ver" pageTitle="Detalle de Proyecto">
      <div className="container mx-auto py-6 px-4">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            className="mb-4"
            onClick={() => router.push(`/tenant/${slug}/proyectos`)}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver a Proyectos
          </Button>

          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Badge variant="outline" className="font-mono">
                  {proyecto.codigo}
                </Badge>
                <Badge
                  className={
                    proyecto.metodoGestion === "SCRUM"
                      ? "bg-purple-100 text-purple-800"
                      : "bg-emerald-100 text-emerald-800"
                  }
                >
                  {proyecto.metodoGestion === "SCRUM" ? "Scrum" : "Sencillo"}
                </Badge>
                <Badge variant="outline">{proyecto.estado.replace("_", " ")}</Badge>
              </div>
              <h1 className="text-2xl font-bold">{proyecto.nombre}</h1>
              {proyecto.descripcion && (
                <p className="text-muted-foreground mt-1">{proyecto.descripcion}</p>
              )}
            </div>
            <PermissionGate permission="proyectos.editar">
              <div className="flex gap-2">
                <Button variant="outline">
                  <Settings className="h-4 w-4 mr-2" />
                  Configuración
                </Button>
              </div>
            </PermissionGate>
          </div>
        </div>

        {/* Alertas */}
        {alertas.length > 0 && (
          <div className="mb-6 space-y-2">
            {alertas.map((alerta, i) => (
              <div
                key={i}
                className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800"
              >
                <AlertTriangle className="h-4 w-4" />
                <span className="text-sm">{alerta.mensaje as string}</span>
              </div>
            ))}
          </div>
        )}

        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Progreso</span>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-2xl font-bold">{proyecto.porcentajeAvance}%</p>
              <Progress value={proyecto.porcentajeAvance} className="h-2 mt-2" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Tareas</span>
                <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-2xl font-bold">
                {estadisticas.tareasCompletadas}/{estadisticas.tareasTotal}
              </p>
              <p className="text-xs text-muted-foreground mt-1">completadas</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Horas</span>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-2xl font-bold">
                {estadisticas.horasRegistradas}/{estadisticas.horasEstimadas}
              </p>
              <p className="text-xs text-muted-foreground mt-1">horas registradas</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Días</span>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </div>
              <p
                className={`text-2xl font-bold ${
                  estadisticas.diasRestantes < 7 ? "text-red-600" : ""
                }`}
              >
                {estadisticas.diasRestantes}
              </p>
              <p className="text-xs text-muted-foreground mt-1">días restantes</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs según modo */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="overview">Vista General</TabsTrigger>
            {isSencillo ? (
              <TabsTrigger value="tareas">Tareas</TabsTrigger>
            ) : (
              <>
                <TabsTrigger value="sprints">Sprints</TabsTrigger>
                <TabsTrigger value="backlog">Backlog</TabsTrigger>
                <TabsTrigger value="evm">Valor Ganado</TabsTrigger>
              </>
            )}
            <TabsTrigger value="equipo">
              <Users className="h-4 w-4 mr-1" />
              Equipo
            </TabsTrigger>
            <TabsTrigger value="lecciones">
              <BookOpen className="h-4 w-4 mr-1" />
              Lecciones
            </TabsTrigger>
          </TabsList>

          {/* Vista General */}
          <TabsContent value="overview">
            {isSencillo ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ProgresoVisual
                  estadisticas={{
                    total: estadisticas.tareasTotal,
                    completadas: estadisticas.tareasCompletadas,
                    enProgreso: tareas.filter((t) => t.estado === "EN_PROGRESO").length,
                    pendientes: tareas.filter((t) => t.estado === "PENDIENTE").length,
                    atrasadas: 0,
                  }}
                  porcentajeGeneral={proyecto.porcentajeAvance}
                  diasRestantes={estadisticas.diasRestantes}
                />

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Próximas Tareas</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {tareas.slice(0, 5).map((tarea) => {
                      const tareaTyped = tarea as unknown as {
                        id: string;
                        nombre: string;
                        descripcion?: string;
                        estado: "PENDIENTE" | "EN_PROGRESO" | "COMPLETADA" | "BLOQUEADA";
                        porcentaje: number;
                        horasEstimadas?: number;
                        horasReales?: number;
                        fechaFinEstimada?: string;
                        asignadoA?: {
                          id: string;
                          nombre: string;
                        };
                      };
                      return <TareaSimpleCard key={tareaTyped.id} tarea={tareaTyped} />;
                    })}
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Sprint Actual */}
                {dashboardData.sprintActual ? (
                  <SprintBoard
                    sprint={
                      dashboardData.sprintActual as unknown as {
                        id: string;
                        numero: number;
                        nombre: string;
                        objetivo?: string;
                        fechaFin: string;
                        diasRestantes: number;
                      }
                    }
                    items={[]}
                    onViewItem={(itemId) => handleEditBacklogItem(itemId)}
                  />
                ) : (
                  <Card>
                    <CardContent className="py-8 text-center text-muted-foreground">
                      No hay sprint activo. Ve a la pestaña Sprints para crear uno.
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </TabsContent>

          {/* Tareas (Modo Sencillo) */}
          {isSencillo && (
            <TabsContent value="tareas">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-lg">Todas las Tareas</h3>
                  <PermissionGate permission="proyectos.editar">
                    <Button onClick={handleAddTarea} className="gap-2">
                      <Plus className="h-4 w-4" />
                      Agregar Tarea
                    </Button>
                  </PermissionGate>
                </div>
                <div className="space-y-3">
                  {tareas.length === 0 ? (
                    <Card>
                      <CardContent className="py-8 text-center text-muted-foreground">
                        No hay tareas aún. Agrega la primera tarea para comenzar.
                      </CardContent>
                    </Card>
                  ) : (
                    tareas.map((tarea) => {
                      const tareaTyped = tarea as unknown as {
                        id: string;
                        nombre: string;
                        descripcion?: string;
                        estado: "PENDIENTE" | "EN_PROGRESO" | "COMPLETADA" | "BLOQUEADA";
                        porcentaje: number;
                        horasEstimadas?: number;
                        horasReales?: number;
                        fechaFinEstimada?: string;
                        asignadoA?: {
                          id: string;
                          nombre: string;
                        };
                      };
                      return <TareaSimpleCard key={tareaTyped.id} tarea={tareaTyped} />;
                    })
                  )}
                </div>
              </div>
            </TabsContent>
          )}

          {/* Sprints (Modo Scrum) */}
          {!isSencillo && (
            <TabsContent value="sprints">
              <div className="text-center py-8 text-muted-foreground">
                Vista de Sprints - En desarrollo
              </div>
            </TabsContent>
          )}

          {/* Backlog (Modo Scrum) */}
          {!isSencillo && (
            <TabsContent value="backlog">
              <ProductBacklogList
                items={
                  backlogItems as unknown as Array<{
                    id: string;
                    titulo: string;
                    descripcion?: string;
                    tipo: "USER_STORY" | "BUG" | "TECHNICAL_DEBT" | "SPIKE" | "TASK" | "EPIC";
                    prioridad:
                      | "MUST_HAVE"
                      | "SHOULD_HAVE"
                      | "COULD_HAVE"
                      | "WONT_HAVE"
                      | "ALTA"
                      | "MEDIA"
                      | "BAJA";
                    estado:
                      | "NUEVO"
                      | "REFINADO"
                      | "LISTO"
                      | "EN_SPRINT"
                      | "COMPLETADO"
                      | "CANCELADO";
                    storyPoints?: number;
                    etiquetas?: string[];
                    orden: number;
                  }>
                }
                onAddItem={handleAddBacklogItem}
                onEditItem={handleEditBacklogItem}
              />
            </TabsContent>
          )}

          {/* EVM (Modo Scrum) */}
          {!isSencillo && (
            <TabsContent value="evm">
              <div className="text-center py-8 text-muted-foreground">
                Vista de Valor Ganado - En desarrollo
              </div>
            </TabsContent>
          )}

          {/* Equipo */}
          <TabsContent value="equipo">
            <div className="text-center py-8 text-muted-foreground">
              Vista de Equipo - En desarrollo
            </div>
          </TabsContent>

          {/* Lecciones Aprendidas */}
          <TabsContent value="lecciones">
            <div className="text-center py-8 text-muted-foreground">
              Vista de Lecciones Aprendidas - En desarrollo
            </div>
          </TabsContent>
        </Tabs>

        {/* Modal de Tarea (Modo Sencillo) */}
        {isSencillo && (
          <TareaFormModal
            isOpen={isTareaModalOpen}
            onClose={() => {
              setIsTareaModalOpen(false);
              setSelectedTarea(null);
            }}
            onSave={handleTareaSave}
            tarea={
              selectedTarea as unknown as {
                id: string;
                nombre: string;
                descripcion?: string;
                estado: "PENDIENTE" | "EN_PROGRESO" | "COMPLETADA" | "BLOQUEADA";
                prioridad?: "BAJA" | "MEDIA" | "ALTA" | "URGENTE";
                horasEstimadas?: number;
                fechaFinEstimada?: string;
                asignadoAId?: string;
              } | null
            }
            proyectoId={id}
            tenantSlug={slug}
          />
        )}

        {/* Modal de Backlog Item (Modo Scrum) */}
        {!isSencillo && (
          <BacklogItemFormModal
            isOpen={isBacklogModalOpen}
            onClose={() => {
              setIsBacklogModalOpen(false);
              setSelectedBacklogItem(null);
            }}
            onSave={handleBacklogItemSave}
            item={
              selectedBacklogItem as unknown as {
                id: string;
                titulo: string;
                descripcion?: string;
                tipo: "USER_STORY" | "BUG" | "TECHNICAL_DEBT" | "SPIKE" | "TASK" | "EPIC";
                prioridad: "MUST_HAVE" | "SHOULD_HAVE" | "COULD_HAVE" | "WONT_HAVE";
                estado: "NUEVO" | "REFINADO" | "LISTO" | "EN_SPRINT" | "COMPLETADO" | "CANCELADO";
                storyPoints?: number;
                etiquetas?: string[];
                orden: number;
              } | null
            }
            proyectoId={id}
            tenantSlug={slug}
          />
        )}
      </div>
    </ProtectedTenantPage>
  );
}
