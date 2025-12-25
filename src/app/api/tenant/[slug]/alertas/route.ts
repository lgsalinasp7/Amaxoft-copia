/**
 * API de Alertas del Tenant
 *
 * GET - Obtiene todas las alertas activas del tenant
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

// Verificar que el tenant existe y está activo
async function getTenant(slug: string) {
  const tenant = await prisma.tenant.findUnique({
    where: { slug },
    select: {
      id: true,
      status: true,
      connectionUrl: true,
    },
  });

  if (!tenant || tenant.status !== "ACTIVE") {
    return null;
  }

  return tenant;
}

// GET - Obtener alertas
export async function GET(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { slug } = await params;
    const tenant = await getTenant(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    // Obtener parámetros de filtro
    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get("tipo");
    const severidad = searchParams.get("severidad");

    // TODO: Cuando se conecte a la BD del tenant, usar AlertasService real
    // Por ahora, generamos alertas de ejemplo basadas en datos simulados

    const hoy = new Date();
    const alertas = [];

    // Simular alertas de retraso
    alertas.push({
      id: "retraso-001",
      tipo: "RETRASO",
      severidad: "ALTA",
      titulo: "Orden OT-2025-000005 atrasada",
      mensaje: "La orden 'Actualización módulo de pagos' tiene 8 días de atraso",
      ordenTrabajoId: "001",
      ordenNumero: "OT-2025-000005",
      fechaCreacion: hoy,
    });

    // Simular alertas de vencimiento próximo
    alertas.push({
      id: "vencimiento-002",
      tipo: "VENCIMIENTO",
      severidad: "MEDIA",
      titulo: "Orden OT-2025-000012 vence pronto",
      mensaje: "La orden 'Documentación técnica' vence en 2 días (60% completado)",
      ordenTrabajoId: "002",
      ordenNumero: "OT-2025-000012",
      fechaCreacion: hoy,
    });

    // Simular alerta de sobre presupuesto
    alertas.push({
      id: "presupuesto-003",
      tipo: "SOBRE_PRESUPUESTO",
      severidad: "MEDIA",
      titulo: "Orden OT-2025-000003 cerca del límite",
      mensaje: "La orden 'Desarrollo API' ha usado 95% del presupuesto",
      ordenTrabajoId: "003",
      ordenNumero: "OT-2025-000003",
      fechaCreacion: hoy,
    });

    // Filtrar si se especifica tipo o severidad
    let alertasFiltradas = alertas;
    if (tipo) {
      alertasFiltradas = alertasFiltradas.filter((a) => a.tipo === tipo);
    }
    if (severidad) {
      alertasFiltradas = alertasFiltradas.filter((a) => a.severidad === severidad);
    }

    // Ordenar por severidad
    const ordenSeveridad: Record<string, number> = { CRITICA: 0, ALTA: 1, MEDIA: 2, BAJA: 3 };
    alertasFiltradas.sort((a, b) => ordenSeveridad[a.severidad] - ordenSeveridad[b.severidad]);

    // Calcular resumen
    const resumen = {
      total: alertasFiltradas.length,
      criticas: alertasFiltradas.filter((a) => a.severidad === "CRITICA").length,
      altas: alertasFiltradas.filter((a) => a.severidad === "ALTA").length,
      medias: alertasFiltradas.filter((a) => a.severidad === "MEDIA").length,
      bajas: alertasFiltradas.filter((a) => a.severidad === "BAJA").length,
    };

    return NextResponse.json({
      success: true,
      data: alertasFiltradas,
      resumen,
    });
  } catch (error) {
    logger.error({ error: error instanceof Error ? error.message : String(error) }, "Error obteniendo alertas");
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
