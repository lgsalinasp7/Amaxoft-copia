/**
 * Tests unitarios para interactionService.ts
 * Valida lógica crítica de interacciones con clientes
 */

import { InteractionService } from "../interactionService";
import { prisma } from "@/lib/prisma";
import { ContactType } from "@prisma/client";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    quotationInteraction: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

describe("InteractionService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createInteraction", () => {
    it("debe crear interacción exitosamente", async () => {
      const mockInteraction = {
        id: "inter-1",
        quotationId: "quot-1",
        advisorId: "adv-1",
        contactType: ContactType.EMAIL,
        type: "Consulta",
        notes: "Cliente consultó sobre producto",
        advisor: {
          user: {
            id: "user-1",
            name: "Advisor",
            customId: "ASIN-000001",
          },
        },
        quotation: {
          id: "quot-1",
          consecutiveNumber: "COT-000001",
          clientName: "Test Client",
        },
      };

      (prisma.quotationInteraction.create as jest.Mock).mockResolvedValue(mockInteraction);

      const result = await InteractionService.createInteraction({
        quotationId: "quot-1",
        advisorId: "adv-1",
        contactType: ContactType.EMAIL,
        type: "Consulta",
        notes: "Cliente consultó sobre producto",
      });

      expect(result).toEqual(mockInteraction);
      expect(prisma.quotationInteraction.create).toHaveBeenCalledWith({
        data: {
          quotationId: "quot-1",
          advisorId: "adv-1",
          contactType: ContactType.EMAIL,
          type: "Consulta",
          notes: "Cliente consultó sobre producto",
          subject: undefined,
          duration: undefined,
          scheduledAt: undefined,
          completedAt: undefined,
          outcome: undefined,
        },
        include: expect.any(Object),
      });
    });

    it("debe crear interacción con todos los campos", async () => {
      const mockInteraction = {
        id: "inter-1",
        quotationId: "quot-1",
        advisorId: "adv-1",
        contactType: ContactType.PHONE,
        type: "Llamada",
        subject: "Seguimiento",
        notes: "Llamada realizada",
        duration: 15,
        scheduledAt: new Date(),
        completedAt: new Date(),
        outcome: "Cliente interesado",
      };

      (prisma.quotationInteraction.create as jest.Mock).mockResolvedValue(mockInteraction);

      const result = await InteractionService.createInteraction({
        quotationId: "quot-1",
        advisorId: "adv-1",
        contactType: ContactType.PHONE,
        type: "Llamada",
        subject: "Seguimiento",
        notes: "Llamada realizada",
        duration: 15,
        scheduledAt: new Date(),
        completedAt: new Date(),
        outcome: "Cliente interesado",
      });

      expect(result).toEqual(mockInteraction);
      expect(prisma.quotationInteraction.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          duration: 15,
          outcome: "Cliente interesado",
        }),
        include: expect.any(Object),
      });
    });
  });

  describe("getInteractions", () => {
    it("debe obtener interacciones sin filtros", async () => {
      const mockInteractions = [
        {
          id: "inter-1",
          quotationId: "quot-1",
          advisorId: "adv-1",
          contactType: ContactType.EMAIL,
        },
      ];

      (prisma.quotationInteraction.findMany as jest.Mock).mockResolvedValue(mockInteractions);

      const result = await InteractionService.getInteractions();

      expect(result).toEqual(mockInteractions);
      expect(prisma.quotationInteraction.findMany).toHaveBeenCalledWith({
        where: {},
        include: expect.any(Object),
        orderBy: {
          createdAt: "desc",
        },
      });
    });

    it("debe aplicar filtros correctamente", async () => {
      const mockInteractions: any[] = [];

      (prisma.quotationInteraction.findMany as jest.Mock).mockResolvedValue(mockInteractions);

      await InteractionService.getInteractions({
        quotationId: "quot-1",
        advisorId: "adv-1",
        contactType: ContactType.EMAIL,
        dateFrom: new Date("2024-01-01"),
        dateTo: new Date("2024-12-31"),
      });

      expect(prisma.quotationInteraction.findMany).toHaveBeenCalledWith({
        where: {
          quotationId: "quot-1",
          advisorId: "adv-1",
          contactType: ContactType.EMAIL,
          createdAt: {
            gte: new Date("2024-01-01"),
            lte: new Date("2024-12-31"),
          },
        },
        include: expect.any(Object),
        orderBy: {
          createdAt: "desc",
        },
      });
    });
  });

  describe("getQuotationInteractions", () => {
    it("debe obtener interacciones de una cotización", async () => {
      const mockInteractions = [
        {
          id: "inter-1",
          quotationId: "quot-1",
        },
      ];

      (prisma.quotationInteraction.findMany as jest.Mock).mockResolvedValue(mockInteractions);

      const result = await InteractionService.getQuotationInteractions("quot-1");

      expect(result).toEqual(mockInteractions);
      expect(prisma.quotationInteraction.findMany).toHaveBeenCalledWith({
        where: {
          quotationId: "quot-1",
        },
        include: expect.any(Object),
        orderBy: {
          createdAt: "desc",
        },
      });
    });
  });

  describe("getInteractionById", () => {
    it("debe obtener interacción por ID", async () => {
      const mockInteraction = {
        id: "inter-1",
        quotationId: "quot-1",
        advisorId: "adv-1",
        advisor: {
          user: {
            id: "user-1",
            name: "Advisor",
            customId: "ASIN-000001",
          },
        },
        quotation: {
          id: "quot-1",
          consecutiveNumber: "COT-000001",
          clientName: "Test Client",
        },
      };

      (prisma.quotationInteraction.findUnique as jest.Mock).mockResolvedValue(mockInteraction);

      const result = await InteractionService.getInteractionById("inter-1");

      expect(result).toEqual(mockInteraction);
      expect(prisma.quotationInteraction.findUnique).toHaveBeenCalledWith({
        where: { id: "inter-1" },
        include: expect.any(Object),
      });
    });

    it("debe retornar null si no existe", async () => {
      (prisma.quotationInteraction.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await InteractionService.getInteractionById("nonexistent");

      expect(result).toBeNull();
    });
  });

  describe("updateInteraction", () => {
    it("debe actualizar interacción exitosamente", async () => {
      const mockUpdatedInteraction = {
        id: "inter-1",
        quotationId: "quot-1",
        advisorId: "adv-1",
        contactType: ContactType.PHONE,
        notes: "Notas actualizadas",
        duration: 20,
      };

      (prisma.quotationInteraction.update as jest.Mock).mockResolvedValue(mockUpdatedInteraction);

      const result = await InteractionService.updateInteraction("inter-1", {
        notes: "Notas actualizadas",
        duration: 20,
      });

      expect(result).toEqual(mockUpdatedInteraction);
      expect(prisma.quotationInteraction.update).toHaveBeenCalledWith({
        where: { id: "inter-1" },
        data: expect.objectContaining({
          notes: "Notas actualizadas",
          duration: 20,
        }),
        include: expect.any(Object),
      });
    });

    it("debe actualizar solo campos proporcionados", async () => {
      const mockUpdatedInteraction = {
        id: "inter-1",
        notes: "Solo notas",
      };

      (prisma.quotationInteraction.update as jest.Mock).mockResolvedValue(mockUpdatedInteraction);

      await InteractionService.updateInteraction("inter-1", {
        notes: "Solo notas",
      });

      expect(prisma.quotationInteraction.update).toHaveBeenCalledWith({
        where: { id: "inter-1" },
        data: {
          notes: "Solo notas",
        },
        include: expect.any(Object),
      });
    });

    it("debe permitir establecer campos a null", async () => {
      const mockUpdatedInteraction = {
        id: "inter-1",
        scheduledAt: null,
      };

      (prisma.quotationInteraction.update as jest.Mock).mockResolvedValue(mockUpdatedInteraction);

      await InteractionService.updateInteraction("inter-1", {
        scheduledAt: null,
      });

      expect(prisma.quotationInteraction.update).toHaveBeenCalledWith({
        where: { id: "inter-1" },
        data: {
          scheduledAt: null,
        },
        include: expect.any(Object),
      });
    });
  });

  describe("deleteInteraction", () => {
    it("debe eliminar interacción exitosamente", async () => {
      (prisma.quotationInteraction.delete as jest.Mock).mockResolvedValue({});

      const result = await InteractionService.deleteInteraction("inter-1");

      expect(result.success).toBe(true);
      expect(prisma.quotationInteraction.delete).toHaveBeenCalledWith({
        where: { id: "inter-1" },
      });
    });
  });
});
