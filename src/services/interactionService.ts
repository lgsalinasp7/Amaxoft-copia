import { prisma } from "@/lib/prisma";
import { ContactType, Prisma } from "@prisma/client";
import { logger } from "@/lib/logger";

export interface CreateInteractionData {
  quotationId: string;
  advisorId: string;
  contactType: ContactType;
  type: string;
  subject?: string;
  notes: string;
  duration?: number;
  scheduledAt?: Date;
  completedAt?: Date;
  outcome?: string;
}

export interface UpdateInteractionData {
  contactType?: ContactType;
  type?: string;
  subject?: string;
  notes?: string;
  duration?: number;
  scheduledAt?: Date | null;
  completedAt?: Date | null;
  outcome?: string;
}

export interface InteractionFilters {
  quotationId?: string;
  advisorId?: string;
  contactType?: ContactType;
  dateFrom?: Date;
  dateTo?: Date;
}

export class InteractionService {
  /**
   * Crear una nueva interacción
   */
  static async createInteraction(data: CreateInteractionData) {
    try {
      const interaction = await prisma.quotationInteraction.create({
        data: {
          quotationId: data.quotationId,
          advisorId: data.advisorId,
          contactType: data.contactType,
          type: data.type,
          subject: data.subject,
          notes: data.notes,
          duration: data.duration,
          scheduledAt: data.scheduledAt,
          completedAt: data.completedAt,
          outcome: data.outcome,
        },
        include: {
          advisor: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  customId: true,
                },
              },
            },
          },
          quotation: {
            select: {
              id: true,
              consecutiveNumber: true,
              clientName: true,
            },
          },
        },
      });

      logger.info(
        {
          interactionId: interaction.id,
          quotationId: data.quotationId,
          advisorId: data.advisorId,
        },
        "Interaction created"
      );

      return interaction;
    } catch (error) {
      logger.error({ error, data }, "Error creating interaction");
      throw error;
    }
  }

  /**
   * Obtener interacciones con filtros
   */
  static async getInteractions(filters: InteractionFilters = {}) {
    try {
      const where: Prisma.QuotationInteractionWhereInput = {};

      if (filters.quotationId) {
        where.quotationId = filters.quotationId;
      }

      if (filters.advisorId) {
        where.advisorId = filters.advisorId;
      }

      if (filters.contactType) {
        where.contactType = filters.contactType;
      }

      if (filters.dateFrom || filters.dateTo) {
        where.createdAt = {};
        if (filters.dateFrom) {
          where.createdAt.gte = filters.dateFrom;
        }
        if (filters.dateTo) {
          where.createdAt.lte = filters.dateTo;
        }
      }

      const interactions = await prisma.quotationInteraction.findMany({
        where,
        include: {
          advisor: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  customId: true,
                },
              },
            },
          },
          quotation: {
            select: {
              id: true,
              consecutiveNumber: true,
              clientName: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return interactions;
    } catch (error) {
      logger.error({ error, filters }, "Error getting interactions");
      throw error;
    }
  }

  /**
   * Obtener interacciones de una cotización específica
   */
  static async getQuotationInteractions(quotationId: string) {
    return this.getInteractions({ quotationId });
  }

  /**
   * Obtener interacción por ID
   */
  static async getInteractionById(interactionId: string) {
    try {
      const interaction = await prisma.quotationInteraction.findUnique({
        where: { id: interactionId },
        include: {
          advisor: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  customId: true,
                },
              },
            },
          },
          quotation: {
            select: {
              id: true,
              consecutiveNumber: true,
              clientName: true,
            },
          },
        },
      });

      return interaction;
    } catch (error) {
      logger.error({ error, interactionId }, "Error getting interaction by ID");
      throw error;
    }
  }

  /**
   * Actualizar interacción
   */
  static async updateInteraction(interactionId: string, data: UpdateInteractionData) {
    try {
      const updateData: Prisma.QuotationInteractionUpdateInput = {};

      if (data.contactType !== undefined) updateData.contactType = data.contactType;
      if (data.type !== undefined) updateData.type = data.type;
      if (data.subject !== undefined) updateData.subject = data.subject;
      if (data.notes !== undefined) updateData.notes = data.notes;
      if (data.duration !== undefined) updateData.duration = data.duration;
      if (data.scheduledAt !== undefined) updateData.scheduledAt = data.scheduledAt;
      if (data.completedAt !== undefined) updateData.completedAt = data.completedAt;
      if (data.outcome !== undefined) updateData.outcome = data.outcome;

      const interaction = await prisma.quotationInteraction.update({
        where: { id: interactionId },
        data: updateData,
        include: {
          advisor: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  customId: true,
                },
              },
            },
          },
          quotation: {
            select: {
              id: true,
              consecutiveNumber: true,
              clientName: true,
            },
          },
        },
      });

      logger.info({ interactionId }, "Interaction updated");

      return interaction;
    } catch (error) {
      logger.error({ error, interactionId, data }, "Error updating interaction");
      throw error;
    }
  }

  /**
   * Eliminar interacción
   */
  static async deleteInteraction(interactionId: string) {
    try {
      await prisma.quotationInteraction.delete({
        where: { id: interactionId },
      });

      logger.info({ interactionId }, "Interaction deleted");

      return { success: true };
    } catch (error) {
      logger.error({ error, interactionId }, "Error deleting interaction");
      throw error;
    }
  }
}

