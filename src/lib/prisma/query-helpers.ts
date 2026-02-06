/**
 * Query Helpers para Prisma
 *
 * Define selects e includes optimizados para queries comunes.
 * Usa select en lugar de include cuando sea posible para reducir la carga de datos.
 */

/**
 * Campos mínimos para listas de usuarios
 * Solo incluye lo necesario para mostrar en tablas/listas
 */
export const USER_LIST_SELECT = {
  id: true,
  name: true,
  email: true,
  customId: true,
  profilePhoto: true,
  role: true,
  isActive: true,
  createdAt: true,
} as const;

/**
 * Campos mínimos para listas de cotizaciones
 * Incluye solo información esencial para listas
 */
export const QUOTATION_LIST_SELECT = {
  id: true,
  consecutiveNumber: true,
  status: true,
  totalAmount: true,
  createdAt: true,
  validity: true,
  user: {
    select: USER_LIST_SELECT,
  },
} as const;

/**
 * Include completo para detalles de cotización
 * Incluye todas las relaciones necesarias para vista detallada
 */
export const QUOTATION_DETAIL_INCLUDE = {
  user: {
    select: USER_LIST_SELECT,
  },
  quotationItems: {
    include: {
      product: {
        select: {
          id: true,
          name: true,
          sku: true,
          basePrice: true,
          imageThumbnail: true,
        },
      },
    },
  },
  quotationServiceItems: {
    include: {
      service: {
        select: {
          id: true,
          name: true,
          description: true,
          price: true,
        },
      },
    },
  },
  interactions: {
    orderBy: { createdAt: "desc" as const },
    take: 10, // Limitar a últimas 10 interacciones
    select: {
      id: true,
      type: true,
      description: true,
      createdAt: true,
      createdBy: {
        select: USER_LIST_SELECT,
      },
    },
  },
  statusHistory: {
    orderBy: { changedAt: "desc" as const },
    take: 5, // Limitar a últimos 5 cambios de estado
    select: {
      id: true,
      status: true,
      changedAt: true,
      changedBy: {
        select: USER_LIST_SELECT,
      },
    },
  },
  membership: {
    select: {
      id: true,
      name: true,
      price: true,
    },
  },
  contractPlan: {
    select: {
      id: true,
      name: true,
      price: true,
    },
  },
} as const;

/**
 * Campos mínimos para listas de órdenes
 */
export const ORDER_LIST_SELECT = {
  id: true,
  orderNumber: true,
  status: true,
  totalAmount: true,
  createdAt: true,
  user: {
    select: USER_LIST_SELECT,
  },
} as const;

/**
 * Include completo para detalles de orden
 */
export const ORDER_DETAIL_INCLUDE = {
  user: {
    select: USER_LIST_SELECT,
  },
  orderItems: {
    include: {
      product: {
        select: {
          id: true,
          name: true,
          sku: true,
          basePrice: true,
        },
      },
    },
  },
  payment: {
    select: {
      id: true,
      status: true,
      amount: true,
      paymentMethod: true,
      transactionId: true,
      createdAt: true,
    },
  },
  quotation: {
    select: {
      id: true,
      consecutiveNumber: true,
      status: true,
    },
  },
} as const;

/**
 * Campos mínimos para listas de pagos
 */
export const PAYMENT_LIST_SELECT = {
  id: true,
  status: true,
  amount: true,
  paymentMethod: true,
  transactionId: true,
  createdAt: true,
  user: {
    select: USER_LIST_SELECT,
  },
} as const;

/**
 * Campos mínimos para listas de proyectos
 */
export const PROJECT_LIST_SELECT = {
  id: true,
  name: true,
  status: true,
  startDate: true,
  endDate: true,
  createdAt: true,
  user: {
    select: USER_LIST_SELECT,
  },
} as const;

/**
 * Include completo para detalles de proyecto
 */
export const PROJECT_DETAIL_INCLUDE = {
  user: {
    select: USER_LIST_SELECT,
  },
  quotation: {
    select: {
      id: true,
      consecutiveNumber: true,
      status: true,
    },
  },
  order: {
    select: {
      id: true,
      orderNumber: true,
      status: true,
    },
  },
  milestones: {
    orderBy: { dueDate: "asc" as const },
    select: {
      id: true,
      name: true,
      description: true,
      dueDate: true,
      status: true,
      completedAt: true,
    },
  },
  meetings: {
    orderBy: { scheduledAt: "asc" as const },
    take: 10, // Limitar a próximas 10 reuniones
    select: {
      id: true,
      title: true,
      description: true,
      scheduledAt: true,
      location: true,
    },
  },
  documents: {
    orderBy: { createdAt: "desc" as const },
    take: 20, // Limitar a últimos 20 documentos
    select: {
      id: true,
      name: true,
      type: true,
      url: true,
      createdAt: true,
    },
  },
} as const;

/**
 * Helper para construir select de usuario con diferentes niveles de detalle
 */
export const USER_SELECT_LEVELS = {
  minimal: {
    id: true,
    name: true,
    customId: true,
  },
  list: USER_LIST_SELECT,
  detail: {
    ...USER_LIST_SELECT,
    profile: {
      select: {
        id: true,
        phone: true,
        address: true,
        userType: true,
        companyName: true,
      },
    },
    membership: {
      select: {
        id: true,
        name: true,
        price: true,
      },
    },
  },
} as const;
