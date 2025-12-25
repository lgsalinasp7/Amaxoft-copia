/**
 * API de Órdenes de Trabajo del Tenant
 *
 * GET  - Lista todas las órdenes del tenant
 * POST - Crea una nueva orden de trabajo
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { logger } from "@/lib/logger";

// Schema de validación para crear orden
const createOrdenSchema = z.object({
  nombre: z.string().min(1, "El nombre es requerido"),
  descripcion: z.string().optional(),
  fechaInicio: z.string(),
  fechaFinEstimada: z.string(),
  presupuestoEstimado: z.number().optional(),
  prioridad: z.enum(["BAJA", "MEDIA", "ALTA", "URGENTE"]).optional(),
  responsableId: z.string().optional(),
  plantillaId: z.string().optional(),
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

// GET - Lista órdenes
export async function GET(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { slug } = await params;
    const tenant = await getTenant(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    // TODO: Conectar a la BD del tenant usando connectionUrl
    // Por ahora, retornamos datos de prueba
    const ordenes = [
      {
        id: "1",
        numero: "OT-000001",
        nombre: "Implementación Sistema ERP",
        descripcion: "Proyecto de implementación del nuevo sistema ERP",
        estado: "EN_PROGRESO",
        prioridad: "ALTA",
        fechaInicio: "2024-12-01",
        fechaFinEstimada: "2025-01-15",
        porcentajeAvance: 65,
        responsable: { id: "u1", nombre: "Juan Pérez" },
        actividadesTotal: 20,
        actividadesCompletadas: 13,
      },
      // Más órdenes de ejemplo...
    ];

    return NextResponse.json({
      success: true,
      data: ordenes,
      pagination: {
        total: ordenes.length,
        page: 1,
        limit: 20,
      },
    });
  } catch (error) {
    logger.error({ error: error instanceof Error ? error.message : String(error) }, "Error obteniendo órdenes");
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// POST - Crear orden
export async function POST(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { slug } = await params;
    const tenant = await getTenant(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    const body = await request.json();
    const validatedData = createOrdenSchema.parse(body);

    // TODO: Conectar a la BD del tenant y crear la orden
    // TODO: Generar número consecutivo (OT-YYYY-NNNNNN)

    const nuevaOrden = {
      id: `orden-${Date.now()}`,
      numero: `OT-${new Date().getFullYear()}-000001`,
      ...validatedData,
      estado: "PENDIENTE",
      porcentajeAvance: 0,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json(
      {
        success: true,
        data: nuevaOrden,
        message: "Orden creada exitosamente",
      },
      { status: 201 }
    );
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

    logger.error({ error: error instanceof Error ? error.message : String(error) }, "Error creando orden");
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
