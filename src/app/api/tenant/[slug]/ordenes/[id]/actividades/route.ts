/**
 * API de Actividades de una Orden de Trabajo
 *
 * GET  - Lista todas las actividades de una orden
 * POST - Crea una nueva actividad
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { withTenantAccess } from "@/lib/tenant-access";

// Schema de validación para crear actividad
const createActividadSchema = z.object({
  nombre: z.string().min(1, "El nombre es requerido"),
  descripcion: z.string().optional(),
  orden: z.number().optional(),
  fechaInicio: z.string().optional(),
  fechaFinEstimada: z.string().optional(),
  horasEstimadas: z.number().optional(),
  asignadoAId: z.string().optional(),
  dependeDeId: z.string().optional(),
  tipoDependencia: z.enum(["NINGUNA", "FIN_A_INICIO", "PARALELA"]).optional(),
});

// GET - Lista actividades de una orden
export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string; id: string } }
) {
  try {
    const { slug, id: ordenId } = await params;
    const tenantAccess = await withTenantAccess(request, { slug });
    if (!tenantAccess.success) {
      return tenantAccess.response!;
    }

    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    // TODO: Conectar a la BD del tenant y obtener actividades
    // Por ahora, retornamos datos de prueba
    const actividades = [
      {
        id: "a1",
        ordenTrabajoId: ordenId,
        nombre: "Análisis de requerimientos",
        descripcion: "Levantamiento de información",
        estado: "COMPLETADA",
        orden: 1,
        fechaInicio: "2024-12-01",
        fechaFinEstimada: "2024-12-05",
        horasEstimadas: 20,
        horasReales: 18,
        porcentaje: 100,
        asignadoA: { id: "u1", nombre: "Juan Pérez" },
        dependeDeId: null,
        tipoDependencia: "NINGUNA",
      },
      {
        id: "a2",
        ordenTrabajoId: ordenId,
        nombre: "Diseño de arquitectura",
        descripcion: "Diseño técnico del sistema",
        estado: "COMPLETADA",
        orden: 2,
        fechaInicio: "2024-12-06",
        fechaFinEstimada: "2024-12-10",
        horasEstimadas: 16,
        horasReales: 20,
        porcentaje: 100,
        asignadoA: { id: "u2", nombre: "María García" },
        dependeDeId: "a1",
        tipoDependencia: "FIN_A_INICIO",
      },
      {
        id: "a3",
        ordenTrabajoId: ordenId,
        nombre: "Desarrollo módulo ventas",
        descripcion: null,
        estado: "EN_PROGRESO",
        orden: 3,
        fechaInicio: "2024-12-11",
        fechaFinEstimada: "2024-12-20",
        horasEstimadas: 40,
        horasReales: 28,
        porcentaje: 70,
        asignadoA: { id: "u3", nombre: "Carlos López" },
        dependeDeId: "a2",
        tipoDependencia: "FIN_A_INICIO",
      },
    ];

    return NextResponse.json({
      success: true,
      data: actividades,
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo actividades"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// POST - Crear actividad
export async function POST(
  request: NextRequest,
  { params }: { params: { slug: string; id: string } }
) {
  try {
    const { slug, id: ordenId } = await params;
    const tenantAccess = await withTenantAccess(request, { slug });
    if (!tenantAccess.success) {
      return tenantAccess.response!;
    }

    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    const body = await request.json();
    const validatedData = createActividadSchema.parse(body);

    // TODO: Conectar a la BD del tenant y crear la actividad
    // TODO: Validar dependencias (si dependeDeId existe, verificar que la actividad existe)

    const nuevaActividad = {
      id: `actividad-${Date.now()}`,
      ordenTrabajoId: ordenId,
      ...validatedData,
      estado: "PENDIENTE",
      porcentaje: 0,
      horasReales: 0,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json(
      {
        success: true,
        data: nuevaActividad,
        message: "Actividad creada exitosamente",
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

    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error creando actividad"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
