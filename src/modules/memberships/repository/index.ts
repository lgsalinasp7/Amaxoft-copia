/**
 * Exportaciones del repositorio de Membresías
 */

import { prisma } from "@/lib/prisma";
import { MembershipRepository } from "./membership.repository";

export { MembershipRepository } from "./membership.repository";

// Instancia singleton del repositorio
export const membershipRepository = new MembershipRepository(prisma);
