/**
 * Exportaciones del repositorio de Usuarios
 */

import { prisma } from "@/lib/prisma";
import { UserRepository } from "./user.repository";

export { UserRepository } from "./user.repository";
export type { CreateUserRepoDTO, UpdateUserRepoDTO } from "./user.repository";

// Instancia singleton del repositorio
export const userRepository = new UserRepository(prisma);
