/**
 * API de Orden de Trabajo específica
 *
 * GET    - Obtiene detalle de una orden
 * PUT    - Actualiza una orden
 * DELETE - Elimina una orden
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { logger } from "@/lib/logger";

// Schema de validación para actualizar orden
const updateOrdenSchema = z.object({
  nombre: z.string().min(1).optional(),
  descripcion: z.string().optional(),
  estado: z.enum(["PENDIENTE", "EN_PROGRESO", "PAUSADA", "COMPLETADA", "CANCELADA"]).optional(),
  prioridad: z.enum(["BAJA", "MEDIA", "ALTA", "URGENTE"]).optional(),
  fechaInicio: z.string().optional(),
  fechaFinEstimada: z.string().optional(),
  presupuestoEstimado: z.number().optional(),
  responsableId: z.string().optional(),
});

// Obtener tenant y verificar acceso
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

// GET - Detalle de orden
export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string; id: string } }
) {
  try {
    const { slug, id } = await params;
    const tenant = await getTenant(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    // TODO: Conectar a la BD del tenant y obtener la orden
    // Por ahora, retornamos datos de prueba
    const orden = {
      id,
      numero: "OT-000001",
      nombre: "Implementación Sistema ERP",
      descripcion: "Proyecto de implementación del nuevo sistema ERP para la empresa",
      estado: "EN_PROGRESO",
      prioridad: "ALTA",
      fechaInicio: "2024-12-01",
      fechaFinEstimada: "2025-01-15",
      porcentajeAvance: 65,
      presupuestoEstimado: 15000000,
      costoReal: 9750000,
      responsable: { id: "u1", nombre: "Juan Pérez" },
      actividades: [
        {
          id: "a1",
          nombre: "Análisis de requerimientos",
          estado: "COMPLETADA",
          porcentaje: 100,
          asignadoA: { id: "u1", nombre: "Juan Pérez" },
        },
        {
          id: "a2",
          nombre: "Diseño de arquitectura",
          estado: "COMPLETADA",
          porcentaje: 100,
          asignadoA: { id: "u2", nombre: "María García" },
        },
        {
          id: "a3",
          nombre: "Desarrollo módulo ventas",
          estado: "EN_PROGRESO",
          porcentaje: 70,
          asignadoA: { id: "u3", nombre: "Carlos López" },
        },
      ],
      createdAt: "2024-12-01T00:00:00Z",
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: orden,
    });
  } catch (error) {
    logger.error({ error: error instanceof Error ? error.message : String(error) }, "Error obteniendo orden");
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// PUT - Actualizar orden
export async function PUT(
  request: NextRequest,
  { params }: { params: { slug: string; id: string } }
) {
  try {
    const { slug, id } = await params;
    const tenant = await getTenant(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    const body = await request.json();
    const validatedData = updateOrdenSchema.parse(body);

    // TODO: Conectar a la BD del tenant y actualizar la orden

    const ordenActualizada = {
      id,
      ...validatedData,
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: ordenActualizada,
      message: "Orden actualizada exitosamente",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Datos inválidos",
          details: error.issues,
        },
        { status: 400 }
      );
    }

    logger.error({ error: error instanceof Error ? error.message : String(error) }, "Error actualizando orden");
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// DELETE - Eliminar orden
export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string; id: string } }
) {
  try {
    const { slug, id } = await params;
    const tenant = await getTenant(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    // TODO: Conectar a la BD del tenant y eliminar la orden
    // (Verificar que no tenga actividades activas antes de eliminar)

    return NextResponse.json({
      success: true,
      message: "Orden eliminada exitosamente",
    });
  } catch (error) {
    logger.error({ error: error instanceof Error ? error.message : String(error) }, "Error eliminando orden");
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
