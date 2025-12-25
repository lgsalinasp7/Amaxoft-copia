/**
 * Utilidades de Optimización para Prisma
 *
 * Proporciona helpers para optimizar queries de Prisma:
 * - Selects comunes para evitar cargar campos innecesarios
 * - Includes comunes para eager loading
 * - Helpers de paginación
 */

/**
 * Selects comunes para usuarios (evita cargar campos sensibles)
 */
export const USER_SELECT = {
  /** Select básico para listas */
  basic: {
    id: true,
    customId: true,
    email: true,
    name: true,
    profilePhoto: true,
    role: true,
    isActive: true,
  },
  /** Select para mostrar en UI */
  display: {
    id: true,
    customId: true,
    email: true,
    name: true,
    profilePhoto: true,
    role: true,
  },
  /** Select mínimo (solo ID y nombre) */
  minimal: {
    id: true,
    name: true,
    customId: true,
  },
  /** Select con información de perfil */
  withProfile: {
    id: true,
    customId: true,
    email: true,
    name: true,
    profilePhoto: true,
    role: true,
    isActive: true,
    profile: {
      select: {
        firstName: true,
        lastName: true,
        phone: true,
        userType: true,
      },
    },
  },
} as const;

/**
 * Selects comunes para productos
 */
export const PRODUCT_SELECT = {
  /** Select básico para listas */
  basic: {
    id: true,
    name: true,
    description: true,
    basePrice: true,
    imageThumbnail: true,
    isActive: true,
  },
  /** Select para cards de producto */
  card: {
    id: true,
    name: true,
    description: true,
    basePrice: true,
    imageThumbnail: true,
    primaryColor: true,
    gradientStart: true,
    gradientEnd: true,
    cardFeatures: true,
    category: {
      select: {
        id: true,
        name: true,
      },
    },
  },
  /** Select completo para detalle */
  detail: {
    id: true,
    name: true,
    sku: true,
    description: true,
    basePrice: true,
    stock: true,
    imageThumbnail: true,
    modalTitle: true,
    modalDescription: true,
    modalDetailedFeatures: true,
    modalBenefits: true,
    modalImageLarge: true,
    category: {
      select: {
        id: true,
        name: true,
        description: true,
      },
    },
  },
} as const;

/**
 * Selects comunes para cotizaciones
 */
export const QUOTATION_SELECT = {
  /** Select básico para listas */
  basic: {
    id: true,
    quotationNumber: true,
    status: true,
    totalAmount: true,
    createdAt: true,
    validity: true,
  },
  /** Select con usuario */
  withUser: {
    id: true,
    quotationNumber: true,
    status: true,
    totalAmount: true,
    createdAt: true,
    validity: true,
    user: {
      select: {
        id: true,
        name: true,
        email: true,
        customId: true,
      },
    },
  },
  /** Select para detalle */
  detail: {
    id: true,
    quotationNumber: true,
    status: true,
    totalAmount: true,
    subtotal: true,
    discount: true,
    taxes: true,
    createdAt: true,
    validity: true,
    notes: true,
    user: {
      select: {
        id: true,
        name: true,
        email: true,
        customId: true,
        profile: {
          select: {
            phone: true,
            address: true,
          },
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
    items: {
      select: {
        id: true,
        quantity: true,
        unitPrice: true,
        product: {
          select: {
            id: true,
            name: true,
            imageThumbnail: true,
          },
        },
      },
    },
  },
} as const;

/**
 * Selects comunes para órdenes
 */
export const ORDER_SELECT = {
  /** Select básico para listas */
  basic: {
    id: true,
    orderNumber: true,
    status: true,
    totalAmount: true,
    createdAt: true,
  },
  /** Select con usuario */
  withUser: {
    id: true,
    orderNumber: true,
    status: true,
    totalAmount: true,
    createdAt: true,
    user: {
      select: {
        id: true,
        name: true,
        email: true,
        customId: true,
      },
    },
  },
} as const;

/**
 * Selects comunes para servicios
 */
export const SERVICE_SELECT = {
  /** Select básico para listas */
  basic: {
    id: true,
    name: true,
    description: true,
    price: true,
    pricingType: true,
    isActive: true,
  },
  /** Select con categoría */
  withCategory: {
    id: true,
    name: true,
    description: true,
    price: true,
    pricingType: true,
    minQuantity: true,
    maxQuantity: true,
    category: {
      select: {
        id: true,
        name: true,
        color: true,
        icon: true,
      },
    },
  },
} as const;

/**
 * Helper para calcular parámetros de paginación
 */
export function getPaginationParams(page: number = 1, limit: number = 10) {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(Math.max(1, limit), 100); // Máximo 100 items

  return {
    skip: (safePage - 1) * safeLimit,
    take: safeLimit,
  };
}

/**
 * Helper para construir resultado de paginación
 */
export function buildPaginatedResult<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
) {
  const totalPages = Math.ceil(total / limit);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasMore: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

/**
 * Helper para construir orderBy dinámicamente
 */
export function buildOrderBy(
  field: string = "createdAt",
  direction: "asc" | "desc" = "desc"
): Record<string, "asc" | "desc"> {
  return { [field]: direction };
}

/**
 * Helper para construir condiciones de búsqueda
 */
export function buildSearchCondition(
  search: string | undefined,
  fields: string[]
): object | undefined {
  if (!search || search.trim().length === 0) {
    return undefined;
  }

  return {
    OR: fields.map((field) => ({
      [field]: {
        contains: search.trim(),
        mode: "insensitive",
      },
    })),
  };
}

/**
 * Helper para construir condición de rango de fechas
 */
export function buildDateRangeCondition(
  from?: Date,
  to?: Date,
  field: string = "createdAt"
): object | undefined {
  if (!from && !to) {
    return undefined;
  }

  const condition: Record<string, object> = {};

  if (from) {
    condition[field] = { ...condition[field], gte: from };
  }

  if (to) {
    condition[field] = { ...condition[field], lte: to };
  }

  return condition;
}

/**
 * Tipo para resultados paginados genéricos
 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
    hasPrev: boolean;
  };
}

