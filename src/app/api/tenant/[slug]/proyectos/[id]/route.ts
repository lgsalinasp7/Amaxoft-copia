/**
 * API de Proyecto Individual del Tenant
 *
 * GET    - Obtiene un proyecto por ID
 * PUT    - Actualiza un proyecto
 * DELETE - Elimina un proyecto
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { withTenantAccess } from "@/lib/tenant-access";

// Schema de validación para actualizar proyecto
const updateProyectoSchema = z.object({
  nombre: z.string().min(1).max(200).optional(),
  descripcion: z.string().optional(),
  fechaInicio: z.string().optional(),
  fechaFinEstimada: z.string().optional(),
  fechaFinReal: z.string().optional(),
  presupuestoEstimado: z.number().optional(),
  costoReal: z.number().optional(),
  porcentajeAvance: z.number().min(0).max(100).optional(),
  estado: z
    .enum(["PLANIFICACION", "EN_PROGRESO", "EN_PAUSA", "COMPLETADO", "CANCELADO"])
    .optional(),
  prioridad: z.enum(["BAJA", "MEDIA", "ALTA", "URGENTE"]).optional(),
  clienteNombre: z.string().optional(),
  clienteEmail: z.email().optional(),
  clienteTelefono: z.string().optional(),
  objetivoProyecto: z.string().optional(),
  visionProducto: z.string().optional(),
});

// GET - Obtener proyecto
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id } = await params;
    const tenantAccess = await withTenantAccess(request, { slug });
    if (!tenantAccess.success) {
      return tenantAccess.response!;
    }

    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    // TODO: Conectar a la BD del tenant y buscar el proyecto
    // Por ahora, retornamos datos de ejemplo
    const proyecto = {
      id,
      codigo: "PRY-000001",
      nombre: "Sistema de Inventarios",
      descripcion: "Implementación del nuevo sistema de inventarios para el control de stock",
      metodoGestion: "SENCILLO",
      estado: "EN_PROGRESO",
      prioridad: "ALTA",
      fechaInicio: "2024-12-01",
      fechaFinEstimada: "2025-02-28",
      porcentajeAvance: 45,
      presupuestoEstimado: 50000,
      costoReal: 22000,
      clienteNombre: "Empresa ABC",
      clienteEmail: "contacto@empresaabc.com",
      clienteTelefono: "+57 300 123 4567",
      createdAt: "2024-12-01T10:00:00Z",
      updatedAt: "2024-12-20T15:30:00Z",
      // Estadísticas
      estadisticas: {
        tareasTotal: 20,
        tareasCompletadas: 9,
        horasEstimadas: 400,
        horasRegistradas: 180,
        diasRestantes: 70,
      },
      // Actividad reciente
      actividadReciente: [
        {
          id: "act-1",
          tipo: "tarea",
          descripcion: "Completada: Configuración base de datos",
          fecha: "2024-12-20T14:00:00Z",
        },
        {
          id: "act-2",
          tipo: "tarea",
          descripcion: "Iniciada: Desarrollo módulo inventarios",
          fecha: "2024-12-19T10:00:00Z",
        },
      ],
    };

    return NextResponse.json({
      success: true,
      data: proyecto,
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo proyecto"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// PUT - Actualizar proyecto
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id } = await params;
    const tenantAccess = await withTenantAccess(request, { slug });
    if (!tenantAccess.success) {
      return tenantAccess.response!;
    }

    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    const body = await request.json();
    const validatedData = updateProyectoSchema.parse(body);

    // TODO: Conectar a la BD del tenant y actualizar el proyecto

    const proyectoActualizado = {
      id,
      ...validatedData,
      updatedAt: new Date().toISOString(),
    };

    logger.info({ proyectoId: id, slug }, "Proyecto actualizado exitosamente");

    return NextResponse.json({
      success: true,
      data: proyectoActualizado,
      message: "Proyecto actualizado exitosamente",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Datos inválidos", details: error.issues },
        { status: 400 }
      );
    }

    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error actualizando proyecto"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// DELETE - Eliminar proyecto
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id } = await params;
    const tenantAccess = await withTenantAccess(request, { slug });
    if (!tenantAccess.success) {
      return tenantAccess.response!;
    }

    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    // TODO: Conectar a la BD del tenant y eliminar el proyecto
    // Verificar que no esté en progreso

    logger.info({ proyectoId: id, slug }, "Proyecto eliminado exitosamente");

    return NextResponse.json({
      success: true,
      message: "Proyecto eliminado exitosamente",
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error eliminando proyecto"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
