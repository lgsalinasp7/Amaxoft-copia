"use client";

/**
 * Página de Dashboard del Proyecto
 * Adapta la vista según el modo de gestión (Sencillo/Scrum)
 * Usa modales siguiendo el patrón del proyecto (Dialog de Radix UI + sonner)
 */

import { useState, useEffect, useCallback } from "react";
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
  sprintActual?: any;
  burndown?: any[];
  backlog?: any;
  equipo?: any;
  // Datos específicos de modo Sencillo
  tareas?: any;
  proximasTareas?: any[];
  actividadReciente: any[];
  alertas: any[];
}

export default function ProyectoDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;
  const id = params?.id as string;

  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [tareas, setTareas] = useState<any[]>([]);
  const [backlogItems, setBacklogItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  // Estados para modales
  const [isTareaModalOpen, setIsTareaModalOpen] = useState(false);
  const [selectedTarea, setSelectedTarea] = useState<any | null>(null);
  const [isBacklogModalOpen, setIsBacklogModalOpen] = useState(false);
  const [selectedBacklogItem, setSelectedBacklogItem] = useState<any | null>(null);

  const fetchDashboard = useCallback(async () => {
    if (!slug || !id) return;
    setIsLoading(true);
    try {
      const [dashboardRes, tareasRes, backlogRes] = await Promise.all([
        fetch(`/api/tenant/${slug}/proyectos/${id}/dashboard`),
        fetch(`/api/tenant/${slug}/proyectos/${id}/tareas`),
        fetch(`/api/tenant/${slug}/proyectos/${id}/backlog`),
      ]);

      const dashboardData = await dashboardRes.json();
      const tareasData = await tareasRes.json();
      const backlogData = await backlogRes.json();

      if (dashboardData.success) {
        setDashboardData(dashboardData.data);
      }
      if (tareasData.success) {
        setTareas(tareasData.data || []);
      }
      if (backlogData.success) {
        setBacklogItems(backlogData.data || []);
      }
    } catch (error) {
      console.error("Error fetching dashboard:", error);
      toast.error("Error al cargar el dashboard");
    } finally {
      setIsLoading(false);
    }
  }, [slug, id]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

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
    const item = backlogItems.find((i: any) => i.id === itemId);
    if (item) {
      setSelectedBacklogItem(item);
      setIsBacklogModalOpen(true);
    }
  };

  const handleBacklogItemSave = () => {
    fetchDashboard();
  };

  if (isLoading || !dashboardData) {
    return (
      <div className="container mx-auto py-6 px-4">
        <div className="space-y-4">
          <div className="h-20 bg-muted animate-pulse rounded-lg" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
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
                <span className="text-sm">{alerta.mensaje}</span>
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
                    {tareas.slice(0, 5).map((tarea) => (
                      <TareaSimpleCard key={tarea.id} tarea={tarea} />
                    ))}
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Sprint Actual */}
                {dashboardData.sprintActual ? (
                  <SprintBoard
                    sprint={dashboardData.sprintActual}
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
                    tareas.map((tarea) => <TareaSimpleCard key={tarea.id} tarea={tarea} />)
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
                items={backlogItems}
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
            tarea={selectedTarea}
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
            item={selectedBacklogItem}
            proyectoId={id}
            tenantSlug={slug}
          />
        )}
      </div>
    </ProtectedTenantPage>
  );
}
