import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { UserRole } from "@prisma/client";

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
export async function findTemporaryQuotationsByContact(email?: string, phone?: string) {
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
 * Determina el rol de usuario basándose en el nombre de la membresía
 * @param membershipName - Nombre de la membresía (BÁSICA, PRO, PLUS, null)
 * @returns Rol de usuario correspondiente
 */
export function getRoleFromMembership(membershipName: string | null | undefined): UserRole {
  if (!membershipName) {
    return UserRole.USSS; // Sin membresía = Usuario de Servicios
  }

  const name = membershipName.toUpperCase();

  if (name.includes("PLUS")) {
    return UserRole.USPL; // Usuario Plus
  }

  if (name.includes("PRO")) {
    return UserRole.USPR; // Usuario Pro
  }

  // BÁSICA o cualquier otra membresía
  return UserRole.USST; // Usuario Estándar
}

/**
 * Vincula cotizaciones temporales a un usuario y actualiza su rol basándose en la membresía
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
    const temporaryQuotations = await findTemporaryQuotationsByContact(email, phone);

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

    // Determinar el rol basándose en la primera cotización con membresía
    const quotationWithMembership = temporaryQuotations.find((q) => q.membership);
    const newRole = getRoleFromMembership(quotationWithMembership?.membership?.name);

    // Actualizar el rol del usuario si es diferente al actual
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, customId: true },
    });

    if (currentUser && currentUser.role !== newRole) {
      try {
        // Usar transacción para asegurar atomicidad
        await prisma.$transaction(async (tx) => {
          // Generar nuevo customId con el prefijo correcto
          const sequence = await tx.userIdSequence.findUnique({
            where: { rolePrefix: newRole },
          });

          const newNumber = sequence ? sequence.lastNumber + 1 : 1;
          const newCustomId = `${newRole}-${newNumber.toString().padStart(6, "0")}`;

          // Verificar que el customId no exista (por si acaso)
          const existingUserWithCustomId = await tx.user.findUnique({
            where: { customId: newCustomId },
            select: { id: true },
          });

          if (existingUserWithCustomId && existingUserWithCustomId.id !== userId) {
            throw new Error(
              `CustomId ${newCustomId} already exists for another user. This should not happen.`
            );
          }

          // Actualizar secuencia
          await tx.userIdSequence.upsert({
            where: { rolePrefix: newRole },
            update: { lastNumber: newNumber },
            create: { rolePrefix: newRole, lastNumber: newNumber },
          });

          // Actualizar usuario con nuevo rol y customId
          await tx.user.update({
            where: { id: userId },
            data: {
              role: newRole,
              customId: newCustomId,
            },
          });

          logger.info(
            {
              userId,
              oldRole: currentUser.role,
              newRole,
              oldCustomId: currentUser.customId,
              newCustomId,
              membershipName: quotationWithMembership?.membership?.name,
            },
            "User role updated based on quotation membership"
          );
        });
      } catch (updateError) {
        logger.error(
          {
            error: updateError instanceof Error ? updateError.message : String(updateError),
            userId,
            oldRole: currentUser.role,
            newRole,
            membershipName: quotationWithMembership?.membership?.name,
          },
          "Error updating user role and customId"
        );
        // Re-lanzar el error para que sea manejado por el catch externo
        throw updateError;
      }
    }

    logger.info(
      {
        userId,
        email,
        linkedCount: updateResult.count,
        membershipName: quotationWithMembership?.membership?.name,
        role: newRole,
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
    expiryDate.setDate(expiryDate.getDate() - TEMPORARY_QUOTATION_VALIDITY_DAYS);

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
