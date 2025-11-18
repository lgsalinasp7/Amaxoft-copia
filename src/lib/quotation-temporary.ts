import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

/**
 * Validez de cotizaciones temporales en días (configurable)
 */
export const TEMPORARY_QUOTATION_VALIDITY_DAYS = 30;

/**
 * Calcula la fecha de expiración para una cotización temporal
 * @returns Date con la fecha de expiración (30 días desde ahora)
 */
export function getTemporaryQuotationExpiryDate(): Date {
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + TEMPORARY_QUOTATION_VALIDITY_DAYS);
  return expiryDate;
}

/**
 * Busca cotizaciones temporales por email o teléfono
 * @param email - Email a buscar
 * @param phone - Teléfono a buscar
 * @returns Array de cotizaciones temporales encontradas
 */
export async function findTemporaryQuotationsByContact(
  email?: string,
  phone?: string
) {
  if (!email && !phone) {
    return [];
  }

  const where: any = {
    userId: null,
    OR: [],
  };

  if (email) {
    where.OR.push({ temporaryEmail: email });
  }

  if (phone) {
    where.OR.push({ temporaryPhone: phone });
  }

  return await prisma.quotation.findMany({
    where,
    include: {
      quotationItems: true,
      membership: true,
      contractPlan: true,
    },
  });
}

/**
 * Vincula cotizaciones temporales a un usuario
 * @param userId - ID del usuario
 * @param email - Email del usuario
 * @param phone - Teléfono del usuario
 * @returns Número de cotizaciones vinculadas
 */
export async function linkTemporaryQuotationsToUser(
  userId: string,
  email: string,
  phone?: string
): Promise<number> {
  try {
    const temporaryQuotations = await findTemporaryQuotationsByContact(
      email,
      phone
    );

    if (temporaryQuotations.length === 0) {
      return 0;
    }

    // Actualizar todas las cotizaciones temporales encontradas
    const updateResult = await prisma.quotation.updateMany({
      where: {
        id: {
          in: temporaryQuotations.map((q) => q.id),
        },
      },
      data: {
        userId,
        temporaryEmail: null,
        temporaryPhone: null,
      },
    });

    logger.info(
      {
        userId,
        email,
        linkedCount: updateResult.count,
      },
      "Temporary quotations linked to user"
    );

    return updateResult.count;
  } catch (error) {
    logger.error(
      {
        error: error instanceof Error ? error.message : String(error),
        userId,
        email,
      },
      "Error linking temporary quotations"
    );
    return 0;
  }
}

/**
 * Limpia cotizaciones temporales expiradas (más de 30 días sin registro)
 * @returns Número de cotizaciones eliminadas
 */
export async function cleanupExpiredTemporaryQuotations(): Promise<number> {
  try {
    const expiryDate = new Date();
    expiryDate.setDate(
      expiryDate.getDate() - TEMPORARY_QUOTATION_VALIDITY_DAYS
    );

    const result = await prisma.quotation.deleteMany({
      where: {
        userId: null,
        temporaryEmail: { not: null },
        createdAt: {
          lt: expiryDate,
        },
      },
    });

    logger.info(
      {
        deletedCount: result.count,
        expiryDate: expiryDate.toISOString(),
      },
      "Expired temporary quotations cleaned up"
    );

    return result.count;
  } catch (error) {
    logger.error(
      {
        error: error instanceof Error ? error.message : String(error),
      },
      "Error cleaning up expired temporary quotations"
    );
    return 0;
  }
}

/**
 * Verifica si una cotización es temporal (sin userId)
 * @param quotation - Cotización a verificar
 * @returns true si es temporal, false si no
 */
export function isTemporaryQuotation(quotation: {
  userId: string | null;
  temporaryEmail: string | null;
  temporaryPhone: string | null;
}): boolean {
  return (
    quotation.userId === null &&
    (quotation.temporaryEmail !== null || quotation.temporaryPhone !== null)
  );
}

