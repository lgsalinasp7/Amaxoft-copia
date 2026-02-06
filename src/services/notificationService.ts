import { NotificationType, NotificationChannel } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export interface CreateNotificationData {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  channel: NotificationChannel;
  metadata?: Record<string, any>;
}

export interface NotificationFilters {
  userId?: string;
  type?: NotificationType;
  channel?: NotificationChannel;
  sent?: boolean;
  read?: boolean;
  dateFrom?: Date;
  dateTo?: Date;
  page?: number;
  limit?: number;
}

export interface NotificationListResponse {
  notifications: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class NotificationService {
  // Crear notificación
  async createNotification(data: CreateNotificationData): Promise<any> {
    const notification = await prisma.notification.create({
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

    return notification;
  }

  // Enviar notificación
  async sendNotification(notificationId: string): Promise<{ success: boolean; error?: string }> {
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
      include: {
        user: {
          select: {
            email: true,
            profile: true,
          },
        },
      },
    });

    if (!notification) {
      return { success: false, error: "Notificación no encontrada" };
    }

    if (notification.sent) {
      return { success: false, error: "Notificación ya enviada" };
    }

    try {
      let sent = false;

      switch (notification.channel) {
        case NotificationChannel.EMAIL:
          sent = await this.sendEmailNotification(notification);
          break;
        case NotificationChannel.SMS:
          sent = await this.sendSMSNotification(notification);
          break;
        case NotificationChannel.WHATSAPP:
          sent = await this.sendWhatsAppNotification(notification);
          break;
        case NotificationChannel.IN_APP:
          sent = true; // Las notificaciones in-app se marcan como enviadas automáticamente
          break;
        default:
          return { success: false, error: "Canal de notificación no soportado" };
      }

      if (sent) {
        await prisma.notification.update({
          where: { id: notificationId },
          data: {
            sent: true,
            sentAt: new Date(),
          },
        });

        return { success: true };
      } else {
        return { success: false, error: "Error enviando notificación" };
      }
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error), notificationId },
        "Error enviando notificación"
      );
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error desconocido",
      };
    }
  }

  // Enviar notificación por email
  private async sendEmailNotification(notification: any): Promise<boolean> {
    try {
      // En un entorno real, aquí se usaría un servicio de email como SendGrid, Nodemailer, etc.
      logger.info(
        { email: notification.user.email, title: notification.title },
        "Enviando notificación por email"
      );

      // Simular envío exitoso
      return true;
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error) },
        "Error enviando email"
      );
      return false;
    }
  }

  // Enviar notificación por SMS
  private async sendSMSNotification(notification: any): Promise<boolean> {
    try {
      const phone = notification.user.profile?.phone;
      if (!phone) {
        logger.warn({ userId: notification.userId }, "No hay número de teléfono para enviar SMS");
        return false;
      }

      // En un entorno real, aquí se usaría un servicio de SMS como Twilio, etc.
      logger.info({ phone }, "Enviando notificación por SMS");

      // Simular envío exitoso
      return true;
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error) },
        "Error enviando SMS"
      );
      return false;
    }
  }

  // Enviar notificación por WhatsApp
  private async sendWhatsAppNotification(notification: any): Promise<boolean> {
    try {
      const phone = notification.user.profile?.phone;
      if (!phone) {
        logger.warn(
          { userId: notification.userId },
          "No hay número de teléfono para enviar WhatsApp"
        );
        return false;
      }

      // En un entorno real, aquí se usaría la API de WhatsApp Business
      logger.info({ phone }, "Enviando notificación por WhatsApp");

      // Simular envío exitoso
      return true;
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error) },
        "Error enviando WhatsApp"
      );
      return false;
    }
  }

  // Obtener notificación por ID
  async getNotificationById(id: string): Promise<any | null> {
    const notification = await prisma.notification.findUnique({
      where: { id },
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

    return notification;
  }

  // Listar notificaciones con filtros
  async getNotifications(filters: NotificationFilters = {}): Promise<NotificationListResponse> {
    const {
      userId,
      type,
      channel,
      sent,
      read,
      dateFrom,
      dateTo,
      page: rawPage = 1,
      limit: rawLimit = 10,
    } = filters;

    // Asegurar que limit y page sean números (pueden venir como string desde query params)
    const page =
      typeof rawPage === "string"
        ? parseInt(rawPage, 10) || 1
        : typeof rawPage === "number"
          ? rawPage
          : 1;
    const limit =
      typeof rawLimit === "string"
        ? parseInt(rawLimit, 10) || 10
        : typeof rawLimit === "number"
          ? rawLimit
          : 10;

    // Validar que limit esté en un rango válido
    const numericLimit = limit > 0 && limit <= 100 ? limit : 10;
    const skip = (page - 1) * numericLimit;

    const where: any = {};

    if (userId) where.userId = userId;
    if (type) where.type = type;
    if (channel) where.channel = channel;
    if (sent !== undefined) where.sent = sent;
    if (read !== undefined) where.read = read;
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = dateFrom;
      if (dateTo) where.createdAt.lte = dateTo;
    }

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where,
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
        skip,
        take: numericLimit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.notification.count({ where }),
    ]);

    return {
      notifications,
      total,
      page,
      limit: numericLimit,
      totalPages: Math.ceil(total / numericLimit),
    };
  }

  // Obtener notificaciones de un usuario
  async getUserNotifications(userId: string, limit: number = 20): Promise<any[]> {
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return notifications;
  }

  // Marcar notificación como leída
  async markAsRead(notificationId: string): Promise<any> {
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new Error("Notificación no encontrada");
    }

    const updatedNotification = await prisma.notification.update({
      where: { id: notificationId },
      data: {
        sent: true,
        sentAt: new Date(),
      },
    });

    return updatedNotification;
  }

  // Marcar todas las notificaciones como leídas
  async markAllAsRead(userId: string): Promise<{ count: number }> {
    const result = await prisma.notification.updateMany({
      where: {
        userId,
        sent: false,
      },
      data: {
        sent: true,
        sentAt: new Date(),
      },
    });

    return { count: result.count };
  }

  // Actualizar notificación
  async updateNotification(id: string, data: any): Promise<any> {
    logger.debug({ notificationId: id, updateData: data }, "Updating notification");

    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      logger.error({ notificationId: id }, "Notification not found");
      throw new Error("Notificación no encontrada");
    }

    logger.debug({ notificationId: id, title: notification.title }, "Notification found");

    const updatedNotification = await prisma.notification.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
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

    logger.info(
      { notificationId: id, title: updatedNotification.title },
      "Notification updated successfully"
    );
    return updatedNotification;
  }

  // Eliminar notificación
  async deleteNotification(notificationId: string): Promise<void> {
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new Error("Notificación no encontrada");
    }

    await prisma.notification.delete({
      where: { id: notificationId },
    });
  }

  // Enviar notificación de cotización creada
  async sendQuotationCreatedNotification(quotationId: string, userId: string): Promise<void> {
    const notification = await this.createNotification({
      userId,
      type: NotificationType.QUOTATION_CREATED,
      title: "Cotización Creada",
      message: `Su cotización ha sido creada exitosamente. ID: ${quotationId}`,
      channel: NotificationChannel.EMAIL,
      metadata: { quotationId },
    });

    await this.sendNotification(notification.id);
  }

  // Enviar notificación de cotización aprobada
  async sendQuotationApprovedNotification(quotationId: string, userId: string): Promise<void> {
    const notification = await this.createNotification({
      userId,
      type: NotificationType.QUOTATION_APPROVED,
      title: "Cotización Aprobada",
      message: `Su cotización ha sido aprobada y está lista para pago. ID: ${quotationId}`,
      channel: NotificationChannel.EMAIL,
      metadata: { quotationId },
    });

    await this.sendNotification(notification.id);
  }

  // Enviar notificación de pago recibido
  async sendPaymentReceivedNotification(paymentId: string, userId: string): Promise<void> {
    const notification = await this.createNotification({
      userId,
      type: NotificationType.PAYMENT_RECEIVED,
      title: "Pago Confirmado",
      message: `Su pago ha sido confirmado. El proyecto será iniciado próximamente. ID: ${paymentId}`,
      channel: NotificationChannel.EMAIL,
      metadata: { paymentId },
    });

    await this.sendNotification(notification.id);
  }

  // Enviar notificación de proyecto iniciado
  async sendProjectStartedNotification(projectId: string, userId: string): Promise<void> {
    const notification = await this.createNotification({
      userId,
      type: NotificationType.PROJECT_STARTED,
      title: "Proyecto Iniciado",
      message: `Su proyecto ha sido iniciado. Puede seguir el progreso desde su panel. ID: ${projectId}`,
      channel: NotificationChannel.EMAIL,
      metadata: { projectId },
    });

    await this.sendNotification(notification.id);
  }

  // Enviar notificación de membresía próxima a vencer
  async sendMembershipExpiringNotification(userId: string, daysLeft: number): Promise<void> {
    const notification = await this.createNotification({
      userId,
      type: NotificationType.GENERAL,
      title: "Membresía Próxima a Vencer",
      message: `Su membresía vence en ${daysLeft} días. Renueve para continuar disfrutando de nuestros servicios.`,
      channel: NotificationChannel.EMAIL,
    });

    await this.sendNotification(notification.id);
  }

  // Obtener estadísticas de notificaciones
  async getNotificationStats() {
    const [
      totalNotifications,
      notificationsByType,
      notificationsByChannel,
      sentNotifications,
      readNotifications,
    ] = await Promise.all([
      prisma.notification.count(),
      prisma.notification.groupBy({
        by: ["type"],
        _count: { type: true },
      }),
      prisma.notification.groupBy({
        by: ["channel"],
        _count: { channel: true },
      }),
      prisma.notification.count({ where: { sent: true } }),
      prisma.notification.count({ where: { sent: true } }),
    ]);

    return {
      totalNotifications,
      sentNotifications,
      readNotifications,
      unreadNotifications: totalNotifications - readNotifications,
      notificationsByType: notificationsByType.reduce(
        (acc, item) => {
          acc[item.type] = item._count.type;
          return acc;
        },
        {} as Record<string, number>
      ),
      notificationsByChannel: notificationsByChannel.reduce(
        (acc, item) => {
          acc[item.channel] = item._count.channel;
          return acc;
        },
        {} as Record<string, number>
      ),
    };
  }

  // Procesar cola de notificaciones pendientes
  async processNotificationQueue(): Promise<{ processed: number; errors: string[] }> {
    const pendingNotifications = await prisma.notification.findMany({
      where: {
        sent: false,
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Últimas 24 horas
        },
      },
      take: 100, // Procesar máximo 100 a la vez
    });

    const errors: string[] = [];
    let processed = 0;

    for (const notification of pendingNotifications) {
      try {
        const result = await this.sendNotification(notification.id);
        if (result.success) {
          processed++;
        } else {
          errors.push(`Error enviando notificación ${notification.id}: ${result.error}`);
        }
      } catch (error) {
        errors.push(
          `Error procesando notificación ${notification.id}: ${error instanceof Error ? error.message : "Error desconocido"}`
        );
      }
    }

    return { processed, errors };
  }
}

export const notificationService = new NotificationService();
