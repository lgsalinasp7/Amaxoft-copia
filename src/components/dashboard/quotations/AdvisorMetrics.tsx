"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  TrendingUp,
  Users,
  CheckCircle,
  Clock,
  DollarSign,
  Phone,
  Mail,
  MessageSquare,
  Calendar,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import KPICard from "../shared/KPICard";

interface AdvisorMetricsProps {
  advisorId: string;
}

interface MetricsData {
  advisor: {
    id: string;
    customId: string;
    name: string | null;
  };
  quotations: {
    total: number;
    byStatus: Record<string, number>;
    conversionRate: number;
    pipeline: {
      assigned: number;
      inNegotiation: number;
      pendingAuthorization: number;
      authorized: number;
      paid: number;
      closed: number;
      dismissed: number;
    };
    totalRevenue: number;
  };
  interactions: {
    total: number;
    last30Days: number;
    byType: Record<string, number>;
  };
  tasks: {
    total: number;
    completed: number;
    pending: number;
    overdue: number;
    byStatus: Record<string, number>;
  };
  averageTimePerStage: {
    assignedToNegotiation: number;
    negotiationToPendingAuth: number;
    pendingAuthToAuthorized: number;
    authorizedToPaid: number;
  };
}

export default function AdvisorMetrics({ advisorId }: AdvisorMetricsProps) {
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadMetrics = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/advisors/${advisorId}/metrics`);
      if (res.ok) {
        const data = await res.json();
        setMetrics(data.data);
      }
    } catch (error) {
      console.error("Error loading metrics:", error);
    } finally {
      setIsLoading(false);
    }
  }, [advisorId]);

  useEffect(() => {
    loadMetrics();
  }, [loadMetrics]);

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-20 bg-gray-200 rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!metrics) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-gray-500">No se pudieron cargar las métricas</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPIs Principales */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Cotizaciones Totales"
          value={metrics.quotations.total}
          icon={Users}
          iconColor="text-blue-600"
          iconBgColor="bg-blue-50"
        />
        <KPICard
          title="Tasa de Conversión"
          value={`${metrics.quotations.conversionRate.toFixed(1)}%`}
          icon={TrendingUp}
          iconColor="text-green-600"
          iconBgColor="bg-green-50"
        />
        <KPICard
          title="Tareas Pendientes"
          value={metrics.tasks.pending}
          icon={Clock}
          iconColor="text-amber-600"
          iconBgColor="bg-amber-50"
          alert={metrics.tasks.overdue > 0}
          badge={metrics.tasks.overdue > 0 ? `${metrics.tasks.overdue} vencidas` : undefined}
        />
        <KPICard
          title="Ingresos Totales"
          value={`$${metrics.quotations.totalRevenue.toLocaleString()}`}
          icon={DollarSign}
          iconColor="text-emerald-600"
          iconBgColor="bg-emerald-50"
        />
      </div>

      {/* Pipeline de Cotizaciones */}
      <Card>
        <CardHeader>
          <CardTitle>Pipeline de Cotizaciones</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-700">
                {metrics.quotations.pipeline.assigned}
              </div>
              <div className="text-sm text-gray-600">Asignadas</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-700">
                {metrics.quotations.pipeline.inNegotiation}
              </div>
              <div className="text-sm text-gray-600">En Negociación</div>
            </div>
            <div className="text-center p-4 bg-amber-50 rounded-lg">
              <div className="text-2xl font-bold text-amber-700">
                {metrics.quotations.pipeline.pendingAuthorization}
              </div>
              <div className="text-sm text-gray-600">Por Autorizar</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-700">
                {metrics.quotations.pipeline.paid}
              </div>
              <div className="text-sm text-gray-600">Pagadas</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Interacciones */}
      <Card>
        <CardHeader>
          <CardTitle>Interacciones (Últimos 30 días)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <Mail className="w-6 h-6 mx-auto mb-2 text-blue-600" />
              <div className="text-xl font-bold text-blue-700">
                {metrics.interactions.byType.EMAIL || 0}
              </div>
              <div className="text-sm text-gray-600">Emails</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <Phone className="w-6 h-6 mx-auto mb-2 text-green-600" />
              <div className="text-xl font-bold text-green-700">
                {metrics.interactions.byType.PHONE || 0}
              </div>
              <div className="text-sm text-gray-600">Llamadas</div>
            </div>
            <div className="text-center p-4 bg-emerald-50 rounded-lg">
              <MessageSquare className="w-6 h-6 mx-auto mb-2 text-emerald-600" />
              <div className="text-xl font-bold text-emerald-700">
                {metrics.interactions.byType.WHATSAPP || 0}
              </div>
              <div className="text-sm text-gray-600">WhatsApp</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <Calendar className="w-6 h-6 mx-auto mb-2 text-purple-600" />
              <div className="text-xl font-bold text-purple-700">
                {metrics.interactions.byType.MEETING || 0}
              </div>
              <div className="text-sm text-gray-600">Reuniones</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
