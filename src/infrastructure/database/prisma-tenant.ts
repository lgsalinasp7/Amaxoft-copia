/**
 * Cliente Prisma para bases de datos de tenants
 *
 * Proporciona acceso dinámico a la base de datos de cada tenant
 * basándose en el slug del subdominio.
 */

import { PrismaClient } from "@prisma/client";
import { prismaMain } from "./prisma-main";
import { getOrCreateConnection, closeTenantConnection } from "./tenant-connection";

/**
 * Error cuando el tenant no existe o no está activo
 */
export class TenantNotFoundError extends Error {
  constructor(slug: string) {
    super(`Tenant '${slug}' no encontrado o no está activo`);
    this.name = "TenantNotFoundError";
  }
}

/**
 * Error cuando el tenant no tiene conexión configurada
 */
export class TenantNotProvisionedError extends Error {
  constructor(slug: string) {
    super(`Tenant '${slug}' no ha sido aprovisionado aún`);
    this.name = "TenantNotProvisionedError";
  }
}

/**
 * Obtener cliente Prisma para un tenant específico
 *
 * @param slug - Slug del tenant (extraído del subdominio)
 * @returns Cliente Prisma conectado a la BD del tenant
 * @throws TenantNotFoundError si el tenant no existe
 * @throws TenantNotProvisionedError si el tenant no tiene BD
 */
export async function getTenantPrisma(slug: string): Promise<PrismaClient> {
  // Buscar tenant en BD principal
  const tenant = await prismaMain.tenant.findUnique({
    where: { slug },
    select: {
      id: true,
      status: true,
      connectionUrl: true,
      branchId: true,
    },
  });

  if (!tenant) {
    throw new TenantNotFoundError(slug);
  }

  if (tenant.status !== "ACTIVE") {
    throw new TenantNotFoundError(slug);
  }

  if (!tenant.connectionUrl) {
    throw new TenantNotProvisionedError(slug);
  }

  // Obtener o crear conexión del cache
  return getOrCreateConnection(slug, tenant.connectionUrl);
}

/**
 * Verificar si un tenant existe y está activo
 */
export async function isTenantActive(slug: string): Promise<boolean> {
  const tenant = await prismaMain.tenant.findUnique({
    where: { slug },
    select: { status: true },
  });

  return tenant?.status === "ACTIVE";
}

/**
 * Obtener información básica del tenant
 */
export async function getTenantInfo(slug: string): Promise<{
  id: string;
  name: string;
  slug: string;
  status: string;
  plan: string;
} | null> {
  const tenant = await prismaMain.tenant.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      status: true,
      plan: true,
    },
  });

  return tenant;
}

/**
 * Invalidar conexión de un tenant (forzar reconexión)
 */
export async function invalidateTenantConnection(slug: string): Promise<void> {
  await closeTenantConnection(slug);
}

export { closeTenantConnection, closeAllConnections } from "./tenant-connection";

