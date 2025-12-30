import { PrismaClient } from "@prisma/client";
import { logger } from "./logger";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaPromise: Promise<void> | undefined;
};

// Función para crear una nueva instancia de Prisma con configuración optimizada
function createPrismaClient() {
  // Durante el build de Next.js, DATABASE_URL puede no estar disponible
  // Proporcionar un valor por defecto válido para evitar errores de validación
  // Este valor no se usará realmente durante el build, solo para pasar la validación
  const databaseUrl =
    process.env.DATABASE_URL || "postgresql://dummy:dummy@localhost:5432/dummy?schema=public";

  const client = new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    datasources: {
      db: {
        url: databaseUrl,
      },
    },
  });

  return client;
}

// Configuración extendida para manejar conexiones cerradas por inactividad
export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

// Asegurar conexión inicial y manejo de errores
// No conectar durante el build de Next.js (cuando DATABASE_URL no está disponible o es dummy)
if (
  typeof window === "undefined" &&
  process.env.DATABASE_URL &&
  !process.env.DATABASE_URL.includes("dummy") &&
  process.env.NEXT_PHASE !== "phase-production-build"
) {
  // Conectar al inicio solo si no está conectado y tenemos DATABASE_URL válida
  if (!globalForPrisma.prismaPromise) {
    globalForPrisma.prismaPromise = prisma
      .$connect()
      .then(() => {
        logger.info({}, "Prisma conectado a PostgreSQL");
      })
      .catch((error) => {
        logger.error({ error: error.message }, "Error al conectar Prisma");
        // No lanzar error, dejar que Prisma intente reconectar automáticamente
      });
  }

  // Manejo de señales de cierre para cerrar conexiones correctamente
  const shutdownHandler = async () => {
    logger.info({}, "Cerrando conexiones de Prisma");
    try {
      await prisma.$disconnect();
    } catch (error) {
      logger.error(
        { error: error instanceof Error ? error.message : String(error) },
        "Error al desconectar Prisma"
      );
    }
    process.exit(0);
  };

  process.on("SIGINT", shutdownHandler);
  process.on("SIGTERM", shutdownHandler);
  process.on("SIGUSR2", shutdownHandler); // Nodemon restart
}

export default prisma;

export const db = {
  users: {
    findById: async (id: string) => {
      return await prisma.user.findUnique({
        where: { id },
        include: {
          addresses: true,
          orders: {
            include: {
              orderItems: {
                include: {
                  product: true,
                },
              },
              payment: true,
            },
          },
        },
      });
    },

    findByEmail: async (email: string) => {
      return await prisma.user.findUnique({
        where: { email },
      });
    },

    create: async (data: Record<string, unknown>) => {
      return await prisma.user.create({
        data: data as unknown as never,
      });
    },

    update: async (id: string, data: Record<string, unknown>) => {
      return await prisma.user.update({
        where: { id },
        data: data as unknown as never,
      });
    },

    delete: async (id: string) => {
      return await prisma.user.delete({
        where: { id },
      });
    },
  },

  products: {
    findMany: async (params?: {
      skip?: number;
      take?: number;
      where?: Record<string, unknown>;
      orderBy?: Record<string, unknown>;
      include?: Record<string, unknown>;
    }) => {
      return await prisma.product.findMany({
        skip: params?.skip,
        take: params?.take,
        where: params?.where,
        orderBy: params?.orderBy,
        include:
          params?.include ||
          ({
            category: true,
            reviews: {
              include: {
                user: true,
              },
            },
          } as any),
      });
    },

    findById: async (id: string) => {
      return await prisma.product.findUnique({
        where: { id },
        include: {
          category: true,
          reviews: {
            include: {
              user: true,
            },
          },
        },
      });
    },

    create: async (data: Record<string, unknown>) => {
      return await prisma.product.create({
        data: data as unknown as never,
        include: {
          category: true,
        },
      });
    },

    update: async (id: string, data: Record<string, unknown>) => {
      return await prisma.product.update({
        where: { id },
        data: data as unknown as never,
        include: {
          category: true,
        },
      });
    },

    delete: async (id: string) => {
      return await prisma.product.delete({
        where: { id },
      });
    },

    count: async (where?: Record<string, unknown>) => {
      return await prisma.product.count({
        where,
      });
    },
  },

  categories: {
    findMany: async (params?: {
      skip?: number;
      take?: number;
      where?: Record<string, unknown>;
      orderBy?: Record<string, unknown>;
    }) => {
      return await prisma.category.findMany({
        skip: params?.skip,
        take: params?.take,
        where: params?.where,
        orderBy: params?.orderBy,
        include: {
          _count: {
            select: {
              products: true,
            },
          },
        },
      });
    },

    findById: async (id: string) => {
      return await prisma.category.findUnique({
        where: { id },
        include: {
          products: true,
        },
      });
    },

    create: async (data: Record<string, unknown>) => {
      return await prisma.category.create({
        data: data as unknown as never,
      });
    },

    update: async (id: string, data: Record<string, unknown>) => {
      return await prisma.category.update({
        where: { id },
        data: data as unknown as never,
      });
    },

    delete: async (id: string) => {
      return await prisma.category.delete({
        where: { id },
      });
    },
  },

  orders: {
    findMany: async (params?: {
      skip?: number;
      take?: number;
      where?: Record<string, unknown>;
      orderBy?: Record<string, unknown>;
    }) => {
      return await prisma.order.findMany({
        skip: params?.skip,
        take: params?.take,
        where: params?.where,
        orderBy: params?.orderBy,
        include: {
          user: true,
          address: true,
          orderItems: {
            include: {
              product: true,
            },
          },
          payment: true,
        },
      });
    },

    findById: async (id: string) => {
      return await prisma.order.findUnique({
        where: { id },
        include: {
          user: true,
          address: true,
          orderItems: {
            include: {
              product: true,
            },
          },
          payment: true,
        },
      });
    },

    create: async (data: Record<string, unknown>) => {
      return await prisma.order.create({
        data: data as unknown as never,
        include: {
          user: true,
          address: true,
          orderItems: {
            include: {
              product: true,
            },
          },
        },
      });
    },

    update: async (id: string, data: Record<string, unknown>) => {
      return await prisma.order.update({
        where: { id },
        data: data as unknown as never,
        include: {
          user: true,
          address: true,
          orderItems: {
            include: {
              product: true,
            },
          },
        },
      });
    },

    delete: async (id: string) => {
      return await prisma.order.delete({
        where: { id },
      });
    },
  },

  payments: {
    create: async (data: Record<string, unknown>) => {
      return await prisma.payment.create({
        data: data as unknown as never,
        include: {
          order: true,
        },
      });
    },

    update: async (id: string, data: Record<string, unknown>) => {
      return await prisma.payment.update({
        where: { id },
        data: data as unknown as never,
        include: {
          order: true,
        },
      });
    },

    findByOrderId: async (orderId: string) => {
      return await prisma.payment.findUnique({
        where: { orderId },
        include: {
          order: true,
        },
      });
    },
  },

  reviews: {
    findMany: async (params?: {
      skip?: number;
      take?: number;
      where?: Record<string, unknown>;
      orderBy?: Record<string, unknown>;
    }) => {
      return await prisma.review.findMany({
        skip: params?.skip,
        take: params?.take,
        where: params?.where,
        orderBy: params?.orderBy,
        include: {
          user: true,
          product: true,
        },
      });
    },

    create: async (data: Record<string, unknown>) => {
      return await prisma.review.create({
        data: data as unknown as never,
        include: {
          user: true,
          product: true,
        },
      });
    },

    update: async (id: string, data: Record<string, unknown>) => {
      return await prisma.review.update({
        where: { id },
        data: data as unknown as never,
        include: {
          product: true,
        },
      });
    },

    delete: async (id: string) => {
      return await prisma.review.delete({
        where: { id },
      });
    },
  },
};
