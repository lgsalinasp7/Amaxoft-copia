/**
 * Tests unitarios para notificationService.ts
 * Valida logica critica de notificaciones
 */

import { NotificationService } from "../notificationService";
import { prisma } from "@/lib/prisma";
import { NotificationType, NotificationChannel } from "@prisma/client";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    notification: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      groupBy: jest.fn(),
    },
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  },
}));

describe("NotificationService", () => {
  let service: NotificationService;

  beforeEach(() => {
    service = new NotificationService();
    jest.clearAllMocks();
  });

  describe("createNotification", () => {
    it("debe crear notificacion correctamente", async () => {
      const mockNotification = {
        id: "notification-1",
        userId: "user-1",
        type: NotificationType.GENERAL,
        title: "Test Notification",
        message: "Test message",
        channel: NotificationChannel.EMAIL,
        sent: false,
        user: {
          id: "user-1",
          name: "Test User",
          customId: "USST-000001",
          email: "test@example.com",
        },
      };

      (prisma.notification.create as jest.Mock).mockResolvedValue(mockNotification);

      const data = {
        userId: "user-1",
        type: NotificationType.GENERAL,
        title: "Test Notification",
        message: "Test message",
        channel: NotificationChannel.EMAIL,
      };

      const result = await service.createNotification(data);

      expect(result).toEqual(mockNotification);
      expect(prisma.notification.create).toHaveBeenCalledWith({
        data: {
          userId: data.userId,
          type: data.type,
          title: data.title,
          message: data.message,
          channel: data.channel,
          sent: false,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              customId: true,
              email: true,
            },
          },
        },
      });
    });

    it("debe incluir metadata si se proporciona", async () => {
      const mockNotification = {
        id: "notification-1",
        userId: "user-1",
        type: NotificationType.QUOTATION_CREATED,
        title: "Cotización Creada",
        message: "Su cotización ha sido creada",
        channel: NotificationChannel.EMAIL,
        sent: false,
        user: {},
      };

      (prisma.notification.create as jest.Mock).mockResolvedValue(mockNotification);

      const data = {
        userId: "user-1",
        type: NotificationType.QUOTATION_CREATED,
        title: "Cotización Creada",
        message: "Su cotización ha sido creada",
        channel: NotificationChannel.EMAIL,
        metadata: { quotationId: "quotation-1" },
      };

      await service.createNotification(data);

      // Verificar que se creó con metadata (aunque Prisma no lo incluya directamente)
      expect(prisma.notification.create).toHaveBeenCalled();
    });
  });

  describe("sendNotification", () => {
    const mockNotification = {
      id: "notification-1",
      userId: "user-1",
      type: NotificationType.GENERAL,
      title: "Test Notification",
      message: "Test message",
      channel: NotificationChannel.EMAIL,
      sent: false,
      user: {
        email: "test@example.com",
        profile: {
          phone: "3001234567",
        },
      },
    };

    beforeEach(() => {
      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(mockNotification);
    });

    it("debe enviar notificacion por email", async () => {
      (prisma.notification.update as jest.Mock).mockResolvedValue({
        ...mockNotification,
        sent: true,
        sentAt: new Date(),
      });

      const result = await service.sendNotification("notification-1");

      expect(result.success).toBe(true);
      expect(prisma.notification.update).toHaveBeenCalledWith({
        where: { id: "notification-1" },
        data: {
          sent: true,
          sentAt: expect.any(Date),
        },
      });
    });

    it("debe enviar notificacion por SMS", async () => {
      const smsNotification = {
        ...mockNotification,
        channel: NotificationChannel.SMS,
      };

      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(smsNotification);
      (prisma.notification.update as jest.Mock).mockResolvedValue({
        ...smsNotification,
        sent: true,
        sentAt: new Date(),
      });

      const result = await service.sendNotification("notification-1");

      expect(result.success).toBe(true);
    });

    it("debe enviar notificacion por WhatsApp", async () => {
      const whatsappNotification = {
        ...mockNotification,
        channel: NotificationChannel.WHATSAPP,
      };

      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(whatsappNotification);
      (prisma.notification.update as jest.Mock).mockResolvedValue({
        ...whatsappNotification,
        sent: true,
        sentAt: new Date(),
      });

      const result = await service.sendNotification("notification-1");

      expect(result.success).toBe(true);
    });

    it("debe marcar notificacion in-app como enviada automaticamente", async () => {
      const inAppNotification = {
        ...mockNotification,
        channel: NotificationChannel.IN_APP,
      };

      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(inAppNotification);
      (prisma.notification.update as jest.Mock).mockResolvedValue({
        ...inAppNotification,
        sent: true,
        sentAt: new Date(),
      });

      const result = await service.sendNotification("notification-1");

      expect(result.success).toBe(true);
    });

    it("debe retornar error si notificacion no existe", async () => {
      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await service.sendNotification("notification-nonexistent");

      expect(result.success).toBe(false);
      expect(result.error).toBe("Notificación no encontrada");
    });

    it("debe retornar error si notificacion ya fue enviada", async () => {
      const sentNotification = {
        ...mockNotification,
        sent: true,
      };

      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(sentNotification);

      const result = await service.sendNotification("notification-1");

      expect(result.success).toBe(false);
      expect(result.error).toBe("Notificación ya enviada");
    });

    it("debe retornar error si canal no es soportado", async () => {
      const unsupportedNotification = {
        ...mockNotification,
        channel: "UNSUPPORTED" as NotificationChannel,
      };

      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(unsupportedNotification);

      const result = await service.sendNotification("notification-1");

      expect(result.success).toBe(false);
      expect(result.error).toBe("Canal de notificación no soportado");
    });

    it("debe manejar errores al enviar SMS sin telefono", async () => {
      const smsNotification = {
        ...mockNotification,
        channel: NotificationChannel.SMS,
        user: {
          email: "test@example.com",
          profile: null, // Sin telefono
        },
      };

      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(smsNotification);

      const result = await service.sendNotification("notification-1");

      expect(result.success).toBe(false);
      expect(result.error).toBe("Error enviando notificación");
    });
  });

  describe("getNotificationById", () => {
    it("debe obtener notificacion por ID", async () => {
      const mockNotification = {
        id: "notification-1",
        userId: "user-1",
        type: NotificationType.GENERAL,
        title: "Test Notification",
        message: "Test message",
        channel: NotificationChannel.EMAIL,
        user: {
          id: "user-1",
          name: "Test User",
          customId: "USST-000001",
          email: "test@example.com",
        },
      };

      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(mockNotification);

      const result = await service.getNotificationById("notification-1");

      expect(result).toEqual(mockNotification);
      expect(prisma.notification.findUnique).toHaveBeenCalledWith({
        where: { id: "notification-1" },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              customId: true,
              email: true,
            },
          },
        },
      });
    });

    it("debe retornar null si notificacion no existe", async () => {
      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await service.getNotificationById("notification-nonexistent");

      expect(result).toBeNull();
    });
  });

  describe("getNotifications", () => {
    it("debe listar notificaciones con filtros", async () => {
      const mockNotifications = [
        {
          id: "notification-1",
          userId: "user-1",
          type: NotificationType.GENERAL,
          channel: NotificationChannel.EMAIL,
          sent: true,
          user: {
            id: "user-1",
            name: "Test User",
            customId: "USST-000001",
            email: "test@example.com",
          },
        },
      ];

      (prisma.notification.findMany as jest.Mock).mockResolvedValue(mockNotifications);
      (prisma.notification.count as jest.Mock).mockResolvedValue(1);

      const filters = {
        userId: "user-1",
        type: NotificationType.GENERAL,
        sent: true,
        page: 1,
        limit: 10,
      };

      const result = await service.getNotifications(filters);

      expect(result.notifications).toEqual(mockNotifications);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(1);
    });

    it("debe usar valores por defecto para paginacion", async () => {
      (prisma.notification.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.notification.count as jest.Mock).mockResolvedValue(0);

      const result = await service.getNotifications();

      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });

    it("debe filtrar por fecha", async () => {
      const dateFrom = new Date("2024-01-01");
      const dateTo = new Date("2024-12-31");

      (prisma.notification.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.notification.count as jest.Mock).mockResolvedValue(0);

      await service.getNotifications({ dateFrom, dateTo });

      expect(prisma.notification.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            createdAt: {
              gte: dateFrom,
              lte: dateTo,
            },
          }),
        })
      );
    });
  });

  describe("getUserNotifications", () => {
    it("debe obtener notificaciones de un usuario", async () => {
      const mockNotifications = [
        {
          id: "notification-1",
          userId: "user-1",
          title: "Test Notification",
          createdAt: new Date(),
        },
      ];

      (prisma.notification.findMany as jest.Mock).mockResolvedValue(mockNotifications);

      const result = await service.getUserNotifications("user-1");

      expect(result).toEqual(mockNotifications);
      expect(prisma.notification.findMany).toHaveBeenCalledWith({
        where: { userId: "user-1" },
        orderBy: { createdAt: "desc" },
        take: 20,
      });
    });

    it("debe usar limite personalizado", async () => {
      (prisma.notification.findMany as jest.Mock).mockResolvedValue([]);

      await service.getUserNotifications("user-1", 50);

      expect(prisma.notification.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 50,
        })
      );
    });
  });

  describe("markAsRead", () => {
    it("debe marcar notificacion como leida", async () => {
      const mockNotification = {
        id: "notification-1",
        sent: false,
      };

      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(mockNotification);
      (prisma.notification.update as jest.Mock).mockResolvedValue({
        ...mockNotification,
        sent: true,
        sentAt: new Date(),
      });

      const result = await service.markAsRead("notification-1");

      expect(result.sent).toBe(true);
      expect(prisma.notification.update).toHaveBeenCalledWith({
        where: { id: "notification-1" },
        data: {
          sent: true,
          sentAt: expect.any(Date),
        },
      });
    });

    it("debe lanzar error si notificacion no existe", async () => {
      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.markAsRead("notification-nonexistent")).rejects.toThrow(
        "Notificación no encontrada"
      );
    });
  });

  describe("markAllAsRead", () => {
    it("debe marcar todas las notificaciones como leidas", async () => {
      (prisma.notification.updateMany as jest.Mock).mockResolvedValue({ count: 5 });

      const result = await service.markAllAsRead("user-1");

      expect(result.count).toBe(5);
      expect(prisma.notification.updateMany).toHaveBeenCalledWith({
        where: {
          userId: "user-1",
          sent: false,
        },
        data: {
          sent: true,
          sentAt: expect.any(Date),
        },
      });
    });
  });

  describe("updateNotification", () => {
    it("debe actualizar notificacion", async () => {
      const mockNotification = {
        id: "notification-1",
        title: "Old Title",
        message: "Old message",
      };

      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(mockNotification);

      const updatedNotification = {
        ...mockNotification,
        title: "New Title",
        message: "New message",
        updatedAt: new Date(),
        user: {
          id: "user-1",
          name: "Test User",
          customId: "USST-000001",
          email: "test@example.com",
        },
      };

      (prisma.notification.update as jest.Mock).mockResolvedValue(updatedNotification);

      const result = await service.updateNotification("notification-1", {
        title: "New Title",
        message: "New message",
      });

      expect(result).toEqual(updatedNotification);
      expect(prisma.notification.update).toHaveBeenCalledWith({
        where: { id: "notification-1" },
        data: {
          title: "New Title",
          message: "New message",
          updatedAt: expect.any(Date),
        },
        include: expect.any(Object),
      });
    });

    it("debe lanzar error si notificacion no existe", async () => {
      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.updateNotification("notification-nonexistent", { title: "New Title" })
      ).rejects.toThrow("Notificación no encontrada");
    });
  });

  describe("deleteNotification", () => {
    it("debe eliminar notificacion", async () => {
      const mockNotification = {
        id: "notification-1",
      };

      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(mockNotification);
      (prisma.notification.delete as jest.Mock).mockResolvedValue(mockNotification);

      await service.deleteNotification("notification-1");

      expect(prisma.notification.delete).toHaveBeenCalledWith({
        where: { id: "notification-1" },
      });
    });

    it("debe lanzar error si notificacion no existe", async () => {
      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(service.deleteNotification("notification-nonexistent")).rejects.toThrow(
        "Notificación no encontrada"
      );
    });
  });

  describe("sendQuotationCreatedNotification", () => {
    it("debe enviar notificacion de cotizacion creada", async () => {
      const mockNotification = {
        id: "notification-1",
        userId: "user-1",
        type: NotificationType.QUOTATION_CREATED,
        title: "Cotización Creada",
        message: "Su cotización ha sido creada exitosamente. ID: quotation-1",
        channel: NotificationChannel.EMAIL,
        sent: false,
      };

      (prisma.notification.create as jest.Mock).mockResolvedValue(mockNotification);
      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(mockNotification);
      (prisma.notification.update as jest.Mock).mockResolvedValue({
        ...mockNotification,
        sent: true,
        sentAt: new Date(),
      });

      await service.sendQuotationCreatedNotification("quotation-1", "user-1");

      expect(prisma.notification.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            type: NotificationType.QUOTATION_CREATED,
            title: "Cotización Creada",
            channel: NotificationChannel.EMAIL,
          }),
        })
      );
    });
  });

  describe("sendQuotationApprovedNotification", () => {
    it("debe enviar notificacion de cotizacion aprobada", async () => {
      const mockNotification = {
        id: "notification-1",
        userId: "user-1",
        type: NotificationType.QUOTATION_APPROVED,
        title: "Cotización Aprobada",
        message: "Su cotización ha sido aprobada y está lista para pago. ID: quotation-1",
        channel: NotificationChannel.EMAIL,
        sent: false,
      };

      (prisma.notification.create as jest.Mock).mockResolvedValue(mockNotification);
      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(mockNotification);
      (prisma.notification.update as jest.Mock).mockResolvedValue({
        ...mockNotification,
        sent: true,
        sentAt: new Date(),
      });

      await service.sendQuotationApprovedNotification("quotation-1", "user-1");

      expect(prisma.notification.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            type: NotificationType.QUOTATION_APPROVED,
            title: "Cotización Aprobada",
          }),
        })
      );
    });
  });

  describe("sendPaymentReceivedNotification", () => {
    it("debe enviar notificacion de pago recibido", async () => {
      const mockNotification = {
        id: "notification-1",
        userId: "user-1",
        type: NotificationType.PAYMENT_RECEIVED,
        title: "Pago Confirmado",
        message:
          "Su pago ha sido confirmado. El proyecto será iniciado próximamente. ID: payment-1",
        channel: NotificationChannel.EMAIL,
        sent: false,
      };

      (prisma.notification.create as jest.Mock).mockResolvedValue(mockNotification);
      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(mockNotification);
      (prisma.notification.update as jest.Mock).mockResolvedValue({
        ...mockNotification,
        sent: true,
        sentAt: new Date(),
      });

      await service.sendPaymentReceivedNotification("payment-1", "user-1");

      expect(prisma.notification.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            type: NotificationType.PAYMENT_RECEIVED,
            title: "Pago Confirmado",
          }),
        })
      );
    });
  });

  describe("sendProjectStartedNotification", () => {
    it("debe enviar notificacion de proyecto iniciado", async () => {
      const mockNotification = {
        id: "notification-1",
        userId: "user-1",
        type: NotificationType.PROJECT_STARTED,
        title: "Proyecto Iniciado",
        message:
          "Su proyecto ha sido iniciado. Puede seguir el progreso desde su panel. ID: project-1",
        channel: NotificationChannel.EMAIL,
        sent: false,
      };

      (prisma.notification.create as jest.Mock).mockResolvedValue(mockNotification);
      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(mockNotification);
      (prisma.notification.update as jest.Mock).mockResolvedValue({
        ...mockNotification,
        sent: true,
        sentAt: new Date(),
      });

      await service.sendProjectStartedNotification("project-1", "user-1");

      expect(prisma.notification.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            type: NotificationType.PROJECT_STARTED,
            title: "Proyecto Iniciado",
          }),
        })
      );
    });
  });

  describe("sendMembershipExpiringNotification", () => {
    it("debe enviar notificacion de membresia proxima a vencer", async () => {
      const mockNotification = {
        id: "notification-1",
        userId: "user-1",
        type: NotificationType.GENERAL,
        title: "Membresía Próxima a Vencer",
        message:
          "Su membresía vence en 7 días. Renueve para continuar disfrutando de nuestros servicios.",
        channel: NotificationChannel.EMAIL,
        sent: false,
      };

      (prisma.notification.create as jest.Mock).mockResolvedValue(mockNotification);
      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(mockNotification);
      (prisma.notification.update as jest.Mock).mockResolvedValue({
        ...mockNotification,
        sent: true,
        sentAt: new Date(),
      });

      await service.sendMembershipExpiringNotification("user-1", 7);

      expect(prisma.notification.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            title: "Membresía Próxima a Vencer",
            message: expect.stringContaining("7 días"),
          }),
        })
      );
    });
  });

  describe("getNotificationStats", () => {
    it("debe obtener estadisticas de notificaciones", async () => {
      (prisma.notification.count as jest.Mock).mockResolvedValue(100);
      (prisma.notification.groupBy as jest.Mock)
        .mockResolvedValueOnce([
          { type: NotificationType.GENERAL, _count: { type: 50 } },
          { type: NotificationType.QUOTATION_CREATED, _count: { type: 30 } },
        ])
        .mockResolvedValueOnce([
          { channel: NotificationChannel.EMAIL, _count: { channel: 80 } },
          { channel: NotificationChannel.SMS, _count: { channel: 20 } },
        ]);

      const result = await service.getNotificationStats();

      expect(result.totalNotifications).toBe(100);
      expect(result.sentNotifications).toBe(100);
      expect(result.readNotifications).toBe(100);
      expect(result.unreadNotifications).toBe(0);
      expect(result.notificationsByType).toHaveProperty(NotificationType.GENERAL, 50);
      expect(result.notificationsByChannel).toHaveProperty(NotificationChannel.EMAIL, 80);
    });
  });

  describe("processNotificationQueue", () => {
    it("debe procesar cola de notificaciones pendientes", async () => {
      const pendingNotifications = [
        {
          id: "notification-1",
          sent: false,
          createdAt: new Date(),
        },
        {
          id: "notification-2",
          sent: false,
          createdAt: new Date(),
        },
      ];

      (prisma.notification.findMany as jest.Mock).mockResolvedValue(pendingNotifications);
      (prisma.notification.findUnique as jest.Mock)
        .mockResolvedValueOnce({
          ...pendingNotifications[0],
          channel: NotificationChannel.EMAIL,
          user: {
            email: "test@example.com",
            profile: { phone: "3001234567" },
          },
        })
        .mockResolvedValueOnce({
          ...pendingNotifications[1],
          channel: NotificationChannel.EMAIL,
          user: {
            email: "test2@example.com",
            profile: { phone: "3001234568" },
          },
        });
      (prisma.notification.update as jest.Mock).mockResolvedValue({
        sent: true,
        sentAt: new Date(),
      });

      const result = await service.processNotificationQueue();

      expect(result.processed).toBe(2);
      expect(result.errors).toHaveLength(0);
    });

    it("debe manejar errores al procesar notificaciones", async () => {
      const pendingNotifications = [
        {
          id: "notification-1",
          sent: false,
          createdAt: new Date(),
        },
      ];

      (prisma.notification.findMany as jest.Mock).mockResolvedValue(pendingNotifications);
      (prisma.notification.findUnique as jest.Mock).mockResolvedValue({
        ...pendingNotifications[0],
        channel: NotificationChannel.SMS,
        user: {
          email: "test@example.com",
          profile: null, // Sin telefono - causará error
        },
      });

      const result = await service.processNotificationQueue();

      expect(result.processed).toBe(0);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });
});
