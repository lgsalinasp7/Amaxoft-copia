/**
 * Tests unitarios para user-transformers.ts
 * Valida transformacion de usuarios entre formatos
 */

import { UserRole } from "@prisma/client";
import {
  transformUserToAuthUser,
  createUserResponse,
  createTokenPayload,
  USER_BASIC_SELECT,
} from "../user-transformers";

describe("user-transformers", () => {
  // Usuario mock para tests
  const mockPrismaUser = {
    id: "user-123",
    email: "test@example.com",
    name: "Test User",
    role: UserRole.USST,
    customId: "USST-001",
    password: "hashed",
    currentMembershipId: "membership-1",
    companyName: "Test Company",
    profilePhoto: "https://example.com/photo.jpg",
    image: null,
    hasCompletedPurchase: true,
    purchaseDate: new Date("2024-01-15"),
    membershipId: "membership-1",
    isActive: true,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-15"),
    emailVerified: null,
    firstName: "Test",
    lastName: "User",
    phone: "3001234567",
    phonePrefix: "+57",
    tenantId: "tenant-1",
    deletedAt: null,
    invitationCode: null,
    referrerId: null,
    hasPendingReferral: false,
    loginAttempts: 0,
    accountLockedUntil: null,
    tokenVersion: 0,
    emailVerificationToken: null,
  };

  describe("transformUserToAuthUser", () => {
    it("debe transformar usuario basico correctamente", () => {
      const result = transformUserToAuthUser(mockPrismaUser as any);

      expect(result.id).toBe(mockPrismaUser.id);
      expect(result.email).toBe(mockPrismaUser.email);
      expect(result.name).toBe(mockPrismaUser.name);
      expect(result.role).toBe(mockPrismaUser.role);
      expect(result.customId).toBe(mockPrismaUser.customId);
    });

    it("debe incluir estado de compra", () => {
      const result = transformUserToAuthUser(mockPrismaUser as any);

      expect(result.hasCompletedPurchase).toBe(true);
      expect(result.purchaseDate).toEqual(mockPrismaUser.purchaseDate);
      expect(result.membershipId).toBe(mockPrismaUser.membershipId);
    });

    it("debe manejar profilePhoto y image", () => {
      const result = transformUserToAuthUser(mockPrismaUser as any);

      expect(result.profilePhoto).toBe(mockPrismaUser.profilePhoto);
    });

    it("debe usar image como fallback de profilePhoto", () => {
      const userWithImage = {
        ...mockPrismaUser,
        profilePhoto: null,
        image: "https://example.com/image.jpg",
      };

      const result = transformUserToAuthUser(userWithImage as any);

      expect(result.profilePhoto).toBe("https://example.com/image.jpg");
      expect(result.image).toBe("https://example.com/image.jpg");
    });

    it("debe manejar valores null como undefined", () => {
      const userWithNulls = {
        ...mockPrismaUser,
        name: null,
        purchaseDate: null,
        membershipId: null,
        profilePhoto: null,
        image: null,
      };

      const result = transformUserToAuthUser(userWithNulls as any);

      expect(result.name).toBeUndefined();
      expect(result.purchaseDate).toBeUndefined();
      expect(result.membershipId).toBeUndefined();
      expect(result.profilePhoto).toBeUndefined();
    });

    it("debe establecer profile como undefined", () => {
      const result = transformUserToAuthUser(mockPrismaUser as any);
      expect(result.profile).toBeUndefined();
    });

    it("debe manejar hasCompletedPurchase false", () => {
      const userNotPurchased = {
        ...mockPrismaUser,
        hasCompletedPurchase: false,
      };

      const result = transformUserToAuthUser(userNotPurchased as any);
      expect(result.hasCompletedPurchase).toBe(false);
    });
  });

  describe("createUserResponse", () => {
    const mockUserForResponse = {
      id: "user-123",
      email: "test@example.com",
      name: "Test User",
      role: UserRole.USST,
      customId: "USST-001",
      currentMembershipId: "membership-1",
      companyName: "Test Company",
      profilePhoto: "https://example.com/photo.jpg",
      hasCompletedPurchase: true,
      purchaseDate: new Date("2024-01-15"),
      membershipId: "membership-1",
      isActive: true,
      createdAt: new Date("2024-01-01"),
    };

    it("debe crear respuesta con todos los campos", () => {
      const result = createUserResponse(mockUserForResponse);

      expect(result.id).toBe(mockUserForResponse.id);
      expect(result.email).toBe(mockUserForResponse.email);
      expect(result.name).toBe(mockUserForResponse.name);
      expect(result.role).toBe(mockUserForResponse.role);
      expect(result.customId).toBe(mockUserForResponse.customId);
      expect(result.currentMembershipId).toBe(mockUserForResponse.currentMembershipId);
      expect(result.companyName).toBe(mockUserForResponse.companyName);
      expect(result.profilePhoto).toBe(mockUserForResponse.profilePhoto);
      expect(result.hasCompletedPurchase).toBe(true);
      expect(result.purchaseDate).toEqual(mockUserForResponse.purchaseDate);
      expect(result.membershipId).toBe(mockUserForResponse.membershipId);
      expect(result.isActive).toBe(true);
      expect(result.createdAt).toEqual(mockUserForResponse.createdAt);
    });

    it("debe manejar valores null", () => {
      const userWithNulls = {
        ...mockUserForResponse,
        name: null,
        currentMembershipId: null,
        companyName: null,
        profilePhoto: null,
        purchaseDate: null,
        membershipId: null,
      };

      const result = createUserResponse(userWithNulls);

      expect(result.name).toBeNull();
      expect(result.currentMembershipId).toBeNull();
      expect(result.companyName).toBeNull();
      expect(result.profilePhoto).toBeNull();
      expect(result.purchaseDate).toBeNull();
      expect(result.membershipId).toBeNull();
    });

    it("debe establecer hasCompletedPurchase como false si no existe", () => {
      const userNoProperty = {
        ...mockUserForResponse,
        hasCompletedPurchase: false,
      };

      const result = createUserResponse(userNoProperty);
      expect(result.hasCompletedPurchase).toBe(false);
    });
  });

  describe("createTokenPayload", () => {
    it("debe crear payload con todos los campos", () => {
      const result = createTokenPayload(mockPrismaUser as any);

      expect(result.userId).toBe(mockPrismaUser.id);
      expect(result.email).toBe(mockPrismaUser.email);
      expect(result.role).toBe(mockPrismaUser.role);
      expect(result.customId).toBe(mockPrismaUser.customId);
      expect(result.currentMembershipId).toBe(mockPrismaUser.currentMembershipId);
      expect(result.companyName).toBe(mockPrismaUser.companyName);
      expect(result.hasCompletedPurchase).toBe(true);
      expect(result.purchaseDate).toEqual(mockPrismaUser.purchaseDate);
      expect(result.membershipId).toBe(mockPrismaUser.membershipId);
    });

    it("debe manejar valores null", () => {
      const userWithNulls = {
        ...mockPrismaUser,
        currentMembershipId: null,
        companyName: null,
        purchaseDate: null,
        membershipId: null,
      };

      const result = createTokenPayload(userWithNulls as any);

      expect(result.currentMembershipId).toBeNull();
      expect(result.companyName).toBeNull();
      expect(result.purchaseDate).toBeNull();
      expect(result.membershipId).toBeNull();
    });

    it("debe manejar diferentes roles", () => {
      const adminUser = { ...mockPrismaUser, role: UserRole.ADM1 };
      const advisorUser = { ...mockPrismaUser, role: UserRole.ASIN };
      const superUser = { ...mockPrismaUser, role: UserRole.CEOM };

      expect(createTokenPayload(adminUser as any).role).toBe(UserRole.ADM1);
      expect(createTokenPayload(advisorUser as any).role).toBe(UserRole.ASIN);
      expect(createTokenPayload(superUser as any).role).toBe(UserRole.CEOM);
    });
  });

  describe("USER_BASIC_SELECT", () => {
    it("debe incluir todos los campos basicos requeridos", () => {
      expect(USER_BASIC_SELECT.id).toBe(true);
      expect(USER_BASIC_SELECT.email).toBe(true);
      expect(USER_BASIC_SELECT.name).toBe(true);
      expect(USER_BASIC_SELECT.role).toBe(true);
      expect(USER_BASIC_SELECT.customId).toBe(true);
    });

    it("debe incluir campos de membresia", () => {
      expect(USER_BASIC_SELECT.currentMembershipId).toBe(true);
      expect(USER_BASIC_SELECT.membershipId).toBe(true);
      expect(USER_BASIC_SELECT.hasCompletedPurchase).toBe(true);
      expect(USER_BASIC_SELECT.purchaseDate).toBe(true);
    });

    it("debe incluir campos de empresa y foto", () => {
      expect(USER_BASIC_SELECT.companyName).toBe(true);
      expect(USER_BASIC_SELECT.profilePhoto).toBe(true);
    });

    it("debe incluir campos de estado y fecha", () => {
      expect(USER_BASIC_SELECT.isActive).toBe(true);
      expect(USER_BASIC_SELECT.createdAt).toBe(true);
    });

    it("no debe incluir campos sensibles", () => {
      expect((USER_BASIC_SELECT as any).password).toBeUndefined();
      expect((USER_BASIC_SELECT as any).tokenVersion).toBeUndefined();
      expect((USER_BASIC_SELECT as any).emailVerificationToken).toBeUndefined();
    });
  });
});
