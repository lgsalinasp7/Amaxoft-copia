import { User, UserRole } from "@prisma/client";
import { AuthUser, UserRole as AuthUserRole } from "@/types/auth";

/**
 * Transforma un usuario de Prisma a AuthUser para el cliente
 * @param user - Usuario de Prisma
 * @returns AuthUser para el cliente
 */
export function transformUserToAuthUser(user: User): AuthUser {
  return {
    id: user.id,
    email: user.email,
    role: user.role as AuthUserRole,
    profile: undefined, // No se incluye el perfil completo en AuthUser
    hasCompletedPurchase: user.hasCompletedPurchase || false,
    purchaseDate: user.purchaseDate,
    membershipId: user.membershipId,
  };
}

/**
 * Selección de campos básicos del usuario para respuestas de API
 */
export const USER_BASIC_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  customId: true,
  currentMembershipId: true,
  companyName: true,
  profilePhoto: true,
  hasCompletedPurchase: true,
  purchaseDate: true,
  membershipId: true,
  isActive: true,
  createdAt: true,
} as const;

/**
 * Crea un objeto de usuario para respuestas de API
 * @param user - Usuario de Prisma con campos seleccionados
 * @returns Objeto de usuario para respuesta API
 */
export function createUserResponse(user: {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  customId: string;
  currentMembershipId: string | null;
  companyName: string | null;
  profilePhoto: string | null;
  hasCompletedPurchase: boolean;
  purchaseDate: Date | null;
  membershipId: string | null;
  isActive: boolean;
  createdAt: Date;
}) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    customId: user.customId,
    currentMembershipId: user.currentMembershipId,
    companyName: user.companyName,
    profilePhoto: user.profilePhoto,
    hasCompletedPurchase: user.hasCompletedPurchase || false,
    purchaseDate: user.purchaseDate,
    membershipId: user.membershipId,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

/**
 * Crea el payload del token JWT desde un usuario de Prisma
 * @param user - Usuario de Prisma
 * @returns Payload para token JWT
 */
export function createTokenPayload(user: User) {
  return {
    userId: user.id,
    email: user.email,
    role: user.role,
    customId: user.customId,
    currentMembershipId: user.currentMembershipId,
    companyName: user.companyName,
    hasCompletedPurchase: user.hasCompletedPurchase || false,
    purchaseDate: user.purchaseDate,
    membershipId: user.membershipId,
  };
}
