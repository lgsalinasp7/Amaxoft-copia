/**
 * Use Case: Asignar Asesor a Cotización
 *
 * Orquesta la asignación de un asesor a una cotización:
 * - Verificación de disponibilidad del asesor
 * - Validación de estado de cotización
 * - Creación de asignación
 * - Actualización de estado
 */

import { QuotationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { quotationService } from "../services/quotation.service";
import type { QuotationWithRelations } from "../types";

export interface AssignAdvisorInput {
  quotationId: string;
  advisorId: string;
  assignedBy: string;
}

export interface AssignAdvisorOutput {
  success: boolean;
  quotation?: QuotationWithRelations;
  error?: string;
}

export class AssignAdvisorUseCase {
  /**
   * Ejecuta el caso de uso
   */
  async execute(input: AssignAdvisorInput): Promise<AssignAdvisorOutput> {
    try {
      logger.debug(
        {
          quotationId: input.quotationId,
          advisorId: input.advisorId,
        },
        "AssignAdvisorUseCase: Starting execution"
      );

      // 1. Verificar que el asesor existe y está activo
      const advisor = await prisma.advisor.findUnique({
        where: { id: input.advisorId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              isActive: true,
            },
          },
        },
      });

      if (!advisor) {
        return {
          success: false,
          error: "Asesor no encontrado",
        };
      }

      if (!advisor.isActive || !advisor.user.isActive) {
        return {
          success: false,
          error: "El asesor no está activo",
        };
      }

      // 2. Obtener cotización
      const quotation = await quotationService.getQuotationById(input.quotationId);

      if (!quotation) {
        return {
          success: false,
          error: "Cotización no encontrada",
        };
      }

      // 3. Validar estado de cotización
      if (quotation.status !== "OPEN") {
        return {
          success: false,
          error: `La cotización no puede ser asignada desde el estado ${quotation.status}`,
        };
      }

      // 4. Verificar si ya tiene asesor asignado
      const existingAssignment = await prisma.advisorQuotation.findFirst({
        where: { quotationId: input.quotationId },
      });

      if (existingAssignment) {
        return {
          success: false,
          error: "La cotización ya tiene un asesor asignado",
        };
      }

      // 5. Crear asignación
      await prisma.advisorQuotation.create({
        data: {
          advisorId: input.advisorId,
          quotationId: input.quotationId,
          assignedAt: new Date(),
        },
      });

      // 6. Actualizar estado de cotización
      const updatedQuotation = await quotationService.updateQuotation(
        input.quotationId,
        { status: QuotationStatus.ASSIGNED },
        input.assignedBy
      );

      logger.info(
        {
          quotationId: input.quotationId,
          advisorId: input.advisorId,
          advisorName: advisor.user.name,
        },
        "AssignAdvisorUseCase: Advisor assigned successfully"
      );

      return {
        success: true,
        quotation: updatedQuotation,
      };
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error) },
        "AssignAdvisorUseCase: Error assigning advisor"
      );

      return {
        success: false,
        error: error instanceof Error ? error.message : "Error al asignar asesor",
      };
    }
  }
}

// Instancia singleton
export const assignAdvisorUseCase = new AssignAdvisorUseCase();
