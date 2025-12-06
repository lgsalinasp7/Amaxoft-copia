import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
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
        include: params?.include || {
          category: true,
          reviews: {
            include: {
              user: true,
            },
          },
        },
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
