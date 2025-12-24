/**
 * Cliente Prisma para la base de datos principal (branch main)
 *
 * Este cliente se usa para acceder a:
 * - Users
 * - Quotations
 * - Products
 * - Tenants
 * - Orders
 * - Memberships
 * - etc.
 */

import { PrismaClient } from "@prisma/client";

const prismaClientSingleton = () => {
  return new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });
};

declare global {
   
  var prismaMain: undefined | ReturnType<typeof prismaClientSingleton>;
}

export const prismaMain = globalThis.prismaMain ?? prismaClientSingleton();

if (process.env.NODE_ENV !== "production") {
  globalThis.prismaMain = prismaMain;
}

export default prismaMain;

