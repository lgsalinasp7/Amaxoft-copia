/**
 * API de Lecciones Aprendidas del Proyecto
 *
 * GET  - Lista todas las lecciones del proyecto
 * POST - Crea una nueva lección aprendida
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { withTenantAccess } from "@/lib/tenant-access";

// Schema para crear lección
const createLeccionSchema = z.object({
  titulo: z.string().min(1, "El título es requerido").max(200),
  descripcion: z.string().min(1, "La descripción es requerida"),
  tipo: z.enum(["EXITO", "FRACASO", "MEJORA", "BUENA_PRACTICA", "RIESGO"]).default("MEJORA"),
  area: z
    .enum([
      "GENERAL",
      "PLANIFICACION",
      "EJECUCION",
      "COMUNICACION",
      "CALIDAD",
      "RIESGOS",
      "RECURSOS",
      "TECNOLOGIA",
    ])
    .default("GENERAL"),
  impacto: z.enum(["BAJO", "MEDIO", "ALTO"]).default("MEDIO"),
  situacion: z.string().optional(),
  accionTomada: z.string().optional(),
  resultado: z.string().optional(),
  recomendacion: z.string().optional(),
  etiquetas: z.array(z.string()).optional(),
});

// GET - Lista lecciones
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id: proyectoId } = await params;
    const tenantAccess = await withTenantAccess(request, { slug });
    if (!tenantAccess.success) {
      return tenantAccess.response!;
    }

    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    // Obtener filtros
    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get("tipo");
    const area = searchParams.get("area");

    // TODO: Conectar a la BD del tenant y obtener lecciones
    const lecciones = [
      {
        id: "leccion-1",
        titulo: "Importancia de la comunicación temprana con stakeholders",
        descripcion:
          "La falta de comunicación temprana con los stakeholders causó cambios de alcance tardíos.",
        tipo: "MEJORA",
        area: "COMUNICACION",
        impacto: "ALTO",
        situacion:
          "Durante el Sprint 2, el cliente solicitó cambios importantes que no habían sido contemplados inicialmente.",
        accionTomada:
          "Se implementaron reuniones semanales de alineación con todos los stakeholders.",
        resultado: "Los cambios de alcance disminuyeron un 60% en los sprints siguientes.",
        recomendacion:
          "Establecer canales de comunicación claros y reuniones periódicas desde el inicio del proyecto.",
        etiquetas: ["comunicación", "stakeholders", "alcance"],
        autorId: "u2",
        autor: { nombre: "María García" },
        createdAt: "2025-01-20T10:00:00Z",
      },
      {
        id: "leccion-2",
        titulo: "Estimaciones más precisas con Planning Poker",
        descripcion:
          "El uso de Planning Poker mejoró significativamente la precisión de las estimaciones.",
        tipo: "BUENA_PRACTICA",
        area: "PLANIFICACION",
        impacto: "MEDIO",
        situacion:
          "Las estimaciones iniciales tenían una desviación del 40% respecto al tiempo real.",
        accionTomada:
          "Se implementó Planning Poker con todo el equipo de desarrollo en cada Sprint Planning.",
        resultado: "La desviación de estimaciones se redujo al 15%.",
        recomendacion:
          "Utilizar Planning Poker involucrando a todo el equipo para obtener estimaciones más precisas.",
        etiquetas: ["estimaciones", "planning-poker", "scrum"],
        autorId: "u1",
        autor: { nombre: "Juan Pérez" },
        createdAt: "2025-01-25T14:30:00Z",
      },
      {
        id: "leccion-3",
        titulo: "Problemas de integración con sistema legado",
        descripcion:
          "La integración con el sistema ERP existente presentó más dificultades de las esperadas.",
        tipo: "RIESGO",
        area: "TECNOLOGIA",
        impacto: "ALTO",
        situacion:
          "La API del sistema ERP no estaba documentada adecuadamente y tenía comportamientos inconsistentes.",
        accionTomada:
          "Se asignó un desarrollador dedicado a investigar la API y crear documentación.",
        resultado: "Se logró la integración, pero con 2 semanas de retraso.",
        recomendacion:
          "Realizar un spike técnico antes de comprometerse con integraciones de sistemas legados.",
        etiquetas: ["integración", "ERP", "riesgo-técnico"],
        autorId: "u3",
        autor: { nombre: "Carlos López" },
        createdAt: "2025-01-28T09:15:00Z",
      },
    ];

    // Filtrar
    let filteredLecciones = lecciones;
    if (tipo) filteredLecciones = filteredLecciones.filter((l) => l.tipo === tipo);
    if (area) filteredLecciones = filteredLecciones.filter((l) => l.area === area);

    // Estadísticas
    const estadisticas = {
      total: lecciones.length,
      porTipo: {
        EXITO: lecciones.filter((l) => l.tipo === "EXITO").length,
        FRACASO: lecciones.filter((l) => l.tipo === "FRACASO").length,
        MEJORA: lecciones.filter((l) => l.tipo === "MEJORA").length,
        BUENA_PRACTICA: lecciones.filter((l) => l.tipo === "BUENA_PRACTICA").length,
        RIESGO: lecciones.filter((l) => l.tipo === "RIESGO").length,
      },
      porArea: {
        GENERAL: lecciones.filter((l) => l.area === "GENERAL").length,
        PLANIFICACION: lecciones.filter((l) => l.area === "PLANIFICACION").length,
        COMUNICACION: lecciones.filter((l) => l.area === "COMUNICACION").length,
        TECNOLOGIA: lecciones.filter((l) => l.area === "TECNOLOGIA").length,
      },
    };

    return NextResponse.json({
      success: true,
      data: filteredLecciones,
      estadisticas,
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo lecciones aprendidas"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// POST - Crear lección
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const { slug, id: proyectoId } = await params;
    const tenantAccess = await withTenantAccess(request, { slug });
    if (!tenantAccess.success) {
      return tenantAccess.response!;
    }

    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    const body = await request.json();
    const validatedData = createLeccionSchema.parse(body);

    // TODO: Conectar a la BD del tenant y crear lección
    // TODO: Obtener autorId del usuario autenticado
    const nuevaLeccion = {
      id: `leccion-${Date.now()}`,
      ...validatedData,
      etiquetas: validatedData.etiquetas || [],
      proyectoId,
      autorId: "current-user", // Se obtendría del token
      createdAt: new Date().toISOString(),
    };

    logger.info(
      { leccionId: nuevaLeccion.id, proyectoId, slug },
      "Lección aprendida creada exitosamente"
    );

    return NextResponse.json(
      {
        success: true,
        data: nuevaLeccion,
        message: "Lección aprendida registrada exitosamente",
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Datos inválidos", details: error.issues },
        { status: 400 }
      );
    }

    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error creando lección aprendida"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
