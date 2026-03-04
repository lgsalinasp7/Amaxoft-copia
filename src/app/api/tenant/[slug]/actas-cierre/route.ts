/**
 * API de Actas de Cierre del Tenant
 *
 * GET  - Lista todas las actas de cierre
 * POST - Genera una nueva acta de cierre para una orden
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { tenantRepository } from "@/modules/tenants/repository/tenant.repository";
import { withTenantAccess } from "@/lib/tenant-access";

// Schema de validación para crear acta
const createActaSchema = z.object({
  ordenId: z.string().min(1, "El ID de la orden es requerido"),
  generadoPorId: z.string().min(1, "El ID del usuario es requerido"),
  resumenPersonalizado: z.string().optional(),
  logros: z.array(z.string()).optional(),
  lecciones: z.array(z.string()).optional(),
});

// GET - Lista actas de cierre
export async function GET(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { slug } = await params;
    const tenantAccess = await withTenantAccess(request, { slug });
    if (!tenantAccess.success) {
      return tenantAccess.response!;
    }

    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    // TODO: Cuando se conecte a la BD del tenant, usar ActaCierreService real
    // Por ahora, retornamos datos mock

    const actas = [
      {
        id: "acta-001",
        ordenId: "orden-001",
        ordenNumero: "OT-2025-000001",
        ordenNombre: "Implementación Sistema ERP",
        titulo: "Acta de Cierre - OT-2025-000001",
        fechaCierre: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        porcentajeCumplimiento: 98,
        costoFinal: 48500000,
        presupuestoInicial: 50000000,
        generadoPorNombre: "Juan Pérez",
      },
      {
        id: "acta-002",
        ordenId: "orden-002",
        ordenNumero: "OT-2025-000002",
        ordenNombre: "Migración Base de Datos",
        titulo: "Acta de Cierre - OT-2025-000002",
        fechaCierre: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        porcentajeCumplimiento: 100,
        costoFinal: 22000000,
        presupuestoInicial: 25000000,
        generadoPorNombre: "María García",
      },
    ];

    return NextResponse.json({
      success: true,
      data: actas,
      total: actas.length,
    });
  } catch (error) {
    logger.error(
      { error: error instanceof Error ? error.message : String(error) },
      "Error obteniendo actas de cierre"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// POST - Generar nueva acta de cierre
export async function POST(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { slug } = await params;
    const tenantAccess = await withTenantAccess(request, { slug });
    if (!tenantAccess.success) {
      return tenantAccess.response!;
    }

    const tenant = await tenantRepository.findActiveBySlug(slug);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant no encontrado o inactivo" }, { status: 404 });
    }

    const body = await request.json();
    const validatedData = createActaSchema.parse(body);

    // TODO: Cuando se conecte a la BD del tenant, usar ActaCierreService real
    // Por ahora, generamos un acta de ejemplo

    // Generar métricas simuladas
    const fechaInicio = new Date();
    fechaInicio.setMonth(fechaInicio.getMonth() - 2);
    const fechaFinPlanificada = new Date();
    fechaFinPlanificada.setMonth(fechaFinPlanificada.getMonth() - 1);
    const fechaFinReal = new Date();

    const diasPlanificados = Math.ceil(
      (fechaFinPlanificada.getTime() - fechaInicio.getTime()) / (1000 * 60 * 60 * 24)
    );
    const diasReales = Math.ceil(
      (fechaFinReal.getTime() - fechaInicio.getTime()) / (1000 * 60 * 60 * 24)
    );

    const acta = {
      id: `acta-${Date.now()}`,
      ordenId: validatedData.ordenId,
      ordenNumero: "OT-2025-000003",
      ordenNombre: "Proyecto de Ejemplo",
      titulo: "Acta de Cierre - OT-2025-000003",

      resumenEjecutivo:
        validatedData.resumenPersonalizado ||
        `El proyecto ha sido completado exitosamente con un nivel de cumplimiento del 95%. El proyecto se ejecutó en ${diasReales} días con un costo total de $48,500,000, completando todas las actividades planificadas.`,

      logrosAlcanzados: validatedData.logros || [
        "✅ Se completaron todas las actividades planificadas",
        "💰 Proyecto entregado bajo presupuesto (ahorro: $1,500,000)",
        "⏱️ Proyecto entregado dentro del tiempo planificado",
        "🎯 Excelente nivel de cumplimiento de objetivos",
      ],

      leccionesAprendidas: validatedData.lecciones || [
        "📌 Mantener las prácticas actuales de gestión de proyectos",
        "📌 Documentar el proceso para replicar en futuros proyectos",
        "📌 La comunicación temprana con stakeholders fue clave para el éxito",
      ],

      metricas: {
        fechaInicio,
        fechaFinPlanificada,
        fechaFinReal,
        diasPlanificados,
        diasReales,
        diferenciaDias: diasReales - diasPlanificados,
        presupuestoEstimado: 50000000,
        costoReal: 48500000,
        diferenciaCosto: -1500000,
        porcentajeCumplimiento: 95,
        totalActividades: 20,
        actividadesCompletadas: 20,
        horasPlanificadas: 400,
        horasReales: 385,
      },

      actividades: [
        {
          nombre: "Análisis de requerimientos",
          estado: "COMPLETADA",
          responsable: "Juan Pérez",
          horasEstimadas: 40,
          horasReales: 45,
        },
        {
          nombre: "Diseño de arquitectura",
          estado: "COMPLETADA",
          responsable: "María García",
          horasEstimadas: 30,
          horasReales: 28,
        },
        {
          nombre: "Desarrollo de módulos",
          estado: "COMPLETADA",
          responsable: "Carlos López",
          horasEstimadas: 120,
          horasReales: 125,
        },
        {
          nombre: "Pruebas e integración",
          estado: "COMPLETADA",
          responsable: "Ana Torres",
          horasEstimadas: 50,
          horasReales: 48,
        },
      ],

      recursos: [
        {
          nombre: "Desarrollador Senior",
          tipo: "HUMANO",
          costoEstimado: 32000000,
          costoReal: 33000000,
        },
        {
          nombre: "Licencias de Software",
          tipo: "MATERIAL",
          costoEstimado: 5000000,
          costoReal: 4250000,
        },
      ],

      firmas: [
        {
          nombre: "Responsable del Proyecto",
          cargo: "Líder de Proyecto",
          fecha: new Date(),
        },
        {
          nombre: "Cliente / Stakeholder",
          cargo: "Representante del Cliente",
          fecha: new Date(),
        },
      ],

      generadoPorId: validatedData.generadoPorId,
      generadoPorNombre: "Usuario",
      generadoEn: new Date(),
    };

    // Generar HTML del acta
    const htmlContenido = generarHTMLActa(acta);

    return NextResponse.json(
      {
        success: true,
        data: {
          ...acta,
          htmlContenido,
        },
        message: "Acta de cierre generada exitosamente",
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
      "Error generando acta de cierre"
    );
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

// Función para generar HTML del acta
function generarHTMLActa(acta: any): string {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Acta de Cierre - ${acta.ordenNumero}</title>
    <style>
        body {
            font-family: 'Segoe UI', sans-serif;
            line-height: 1.6;
            max-width: 800px;
            margin: 0 auto;
            padding: 40px;
        }
        .header {
            text-align: center;
            border-bottom: 3px solid #166099;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .header h1 { color: #166099; font-size: 28px; }
        .section { margin-bottom: 30px; }
        .section h2 {
            color: #166099;
            font-size: 18px;
            border-bottom: 2px solid #e0e0e0;
            padding-bottom: 8px;
        }
        .metricas-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
        }
        .metrica-card {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            text-align: center;
        }
        .metrica-card .valor { font-size: 24px; font-weight: bold; color: #166099; }
        .metrica-card .label { font-size: 12px; color: #666; }
        .resumen {
            background: #f0f7ff;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #166099;
        }
        .lista { list-style: none; padding: 0; }
        .lista li { padding: 10px 15px; background: #f8f9fa; margin-bottom: 8px; border-radius: 6px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e0e0e0; }
        th { background: #166099; color: white; }
        .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #999; }
    </style>
</head>
<body>
    <div class="header">
        <h1>ACTA DE CIERRE DE PROYECTO</h1>
        <div>${acta.ordenNumero} - ${acta.ordenNombre}</div>
    </div>

    <div class="section">
        <h2>📊 Métricas del Proyecto</h2>
        <div class="metricas-grid">
            <div class="metrica-card">
                <div class="valor">${acta.metricas.porcentajeCumplimiento}%</div>
                <div class="label">Cumplimiento</div>
            </div>
            <div class="metrica-card">
                <div class="valor">${acta.metricas.diasReales}</div>
                <div class="label">Días de ejecución</div>
            </div>
            <div class="metrica-card">
                <div class="valor">$${(acta.metricas.costoReal / 1000000).toFixed(1)}M</div>
                <div class="label">Costo Final</div>
            </div>
            <div class="metrica-card">
                <div class="valor">${acta.metricas.actividadesCompletadas}/${acta.metricas.totalActividades}</div>
                <div class="label">Actividades Completadas</div>
            </div>
        </div>
    </div>

    <div class="section">
        <h2>📝 Resumen Ejecutivo</h2>
        <div class="resumen">${acta.resumenEjecutivo}</div>
    </div>

    <div class="section">
        <h2>🏆 Logros Alcanzados</h2>
        <ul class="lista">
            ${acta.logrosAlcanzados.map((l: string) => `<li>${l}</li>`).join("")}
        </ul>
    </div>

    <div class="section">
        <h2>📚 Lecciones Aprendidas</h2>
        <ul class="lista">
            ${acta.leccionesAprendidas.map((l: string) => `<li>${l}</li>`).join("")}
        </ul>
    </div>

    <div class="footer">
        <p>Documento generado el ${new Date().toLocaleString("es-CO")}</p>
        <p>Sistema de Gestión de Órdenes de Trabajo - AMAXOFT</p>
    </div>
</body>
</html>
  `.trim();
}
