/**
 * Cache de conexiones a bases de datos de tenants
 *
 * Implementa un cache LRU para reutilizar conexiones Prisma
 * y evitar crear nuevas conexiones en cada request.
 */

import { PrismaClient } from "@prisma/client";

interface CachedConnection {
  client: PrismaClient;
  lastUsed: number;
  slug: string;
}

// Cache de conexiones
const connectionCache = new Map<string, CachedConnection>();

// Configuración
const MAX_CONNECTIONS = 20;
const CONNECTION_TTL = 5 * 60 * 1000; // 5 minutos

/**
 * Obtener o crear conexión para un tenant
 */
export async function getOrCreateConnection(
  slug: string,
  connectionUrl: string
): Promise<PrismaClient> {
  const cached = connectionCache.get(slug);

  if (cached) {
    // Actualizar timestamp de uso
    cached.lastUsed = Date.now();
    return cached.client;
  }

  // Limpiar conexiones antiguas si excedemos el límite
  if (connectionCache.size >= MAX_CONNECTIONS) {
    await cleanupOldConnections();
  }

  // Crear nueva conexión
  const client = new PrismaClient({
    datasources: {
      db: { url: connectionUrl },
    },
    log: process.env.NODE_ENV === "development" ? ["error"] : ["error"],
  });

  // Guardar en cache
  connectionCache.set(slug, {
    client,
    lastUsed: Date.now(),
    slug,
  });

  return client;
}

/**
 * Limpiar conexiones no usadas recientemente
 */
async function cleanupOldConnections(): Promise<void> {
  const now = Date.now();
  const toRemove: string[] = [];

  // Encontrar conexiones a eliminar (las más antiguas)
  const connections = Array.from(connectionCache.entries())
    .sort(([, a], [, b]) => a.lastUsed - b.lastUsed)
    .slice(0, 5); // Eliminar las 5 más antiguas

  for (const [slug, connection] of connections) {
    if (now - connection.lastUsed > CONNECTION_TTL) {
      toRemove.push(slug);
    }
  }

  // Si no hay conexiones expiradas, eliminar la más antigua
  if (toRemove.length === 0 && connections.length > 0) {
    toRemove.push(connections[0][0]);
  }

  // Desconectar y eliminar del cache
  for (const slug of toRemove) {
    const connection = connectionCache.get(slug);
    if (connection) {
      try {
        await connection.client.$disconnect();
      } catch (error) {
        console.error(`Error disconnecting tenant ${slug}:`, error);
      }
      connectionCache.delete(slug);
    }
  }
}

/**
 * Cerrar conexión específica de un tenant
 */
export async function closeTenantConnection(slug: string): Promise<void> {
  const connection = connectionCache.get(slug);
  if (connection) {
    try {
      await connection.client.$disconnect();
    } catch (error) {
      console.error(`Error disconnecting tenant ${slug}:`, error);
    }
    connectionCache.delete(slug);
  }
}

/**
 * Cerrar todas las conexiones (para cleanup en tests o shutdown)
 */
export async function closeAllConnections(): Promise<void> {
  for (const [slug, connection] of connectionCache.entries()) {
    try {
      await connection.client.$disconnect();
    } catch (error) {
      console.error(`Error disconnecting tenant ${slug}:`, error);
    }
  }
  connectionCache.clear();
}

/**
 * Obtener estadísticas del cache de conexiones
 */
export function getConnectionStats(): {
  totalConnections: number;
  connectionsByTenant: { slug: string; lastUsed: Date }[];
} {
  return {
    totalConnections: connectionCache.size,
    connectionsByTenant: Array.from(connectionCache.values()).map((conn) => ({
      slug: conn.slug,
      lastUsed: new Date(conn.lastUsed),
    })),
  };
}

