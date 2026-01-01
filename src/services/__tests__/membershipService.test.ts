/**
 * Tests unitarios para membershipService.ts
 * Valida lógica crítica de membresías
 */

import { membershipService } from "../membershipService";
import { prisma } from "@/lib/prisma";
import { MembershipStatus } from "@prisma/client";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    membership: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    membershipHistory: {
      update: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
    },
    auditLog: {
      create: jest.fn(),
    },
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    error: jest.fn(),
  },
}));

describe("MembershipService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getMemberships", () => {
    it("debe obtener solo membresías activas por defecto", async () => {
      const mockMemberships = [
        { id: "mem-1", name: "Básica", price: 100000, isActive: true },
        { id: "mem-2", name: "Pro", price: 200000, isActive: true },
      ];

      (prisma.membership.findMany as jest.Mock).mockResolvedValue(mockMemberships);

      const result = await membershipService.getMemberships();

      expect(result).toEqual(mockMemberships);
      expect(prisma.membership.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
        orderBy: [{ popular: "desc" }, { price: "asc" }],
      });
    });

    it("debe incluir inactivas si se especifica", async () => {
      const mockMemberships = [
        { id: "mem-1", name: "Básica", isActive: true },
        { id: "mem-2", name: "Pro", isActive: false },
      ];

      (prisma.membership.findMany as jest.Mock).mockResolvedValue(mockMemberships);

      const result = await membershipService.getMemberships(true);

      expect(result).toEqual(mockMemberships);
      expect(prisma.membership.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: [{ popular: "desc" }, { price: "asc" }],
      });
    });
  });

  describe("getMembershipById", () => {
    it("debe obtener membresía por ID", async () => {
      const mockMembership = {
        id: "mem-1",
        name: "Básica",
        price: 100000,
        isActive: true,
      };

      (prisma.membership.findUnique as jest.Mock).mockResolvedValue(mockMembership);

      const result = await membershipService.getMembershipById("mem-1");

      expect(result).toEqual(mockMembership);
      expect(prisma.membership.findUnique).toHaveBeenCalledWith({
        where: { id: "mem-1", isActive: true },
      });
    });

    it("debe retornar null si no existe", async () => {
      (prisma.membership.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await membershipService.getMembershipById("nonexistent");

      expect(result).toBeNull();
    });
  });

  describe("acquireMembership", () => {
    it("debe adquirir membresía exitosamente (primera vez)", async () => {
      const mockUser = {
        id: "user-1",
        isActive: true,
        currentMembershipId: null,
        membershipHistories: [],
      };

      const mockMembership = {
        id: "mem-1",
        name: "Básica",
        price: 100000,
        isActive: true,
      };

      const mockHistory = {
        id: "hist-1",
        userId: "user-1",
        membershipId: "mem-1",
        status: MembershipStatus.ACTIVE,
        membership: mockMembership,
        user: { email: "user@test.com", name: "Test User" },
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.membership.findUnique as jest.Mock).mockResolvedValue(mockMembership);
      (prisma.membershipHistory.create as jest.Mock).mockResolvedValue(mockHistory);
      (prisma.user.update as jest.Mock).mockResolvedValue({});
      (prisma.auditLog.create as jest.Mock).mockResolvedValue({});

      const result = await membershipService.acquireMembership({
        userId: "user-1",
        membershipId: "mem-1",
      });

      expect(result.success).toBe(true);
      expect(result.membershipHistory).toEqual(mockHistory);
      expect(prisma.membershipHistory.create).toHaveBeenCalled();
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: "user-1" },
        data: { currentMembershipId: "mem-1" },
      });
    });

    it("debe rechazar usuario no encontrado", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await membershipService.acquireMembership({
        userId: "nonexistent",
        membershipId: "mem-1",
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain("no encontrado");
    });

    it("debe rechazar usuario inactivo", async () => {
      const mockUser = {
        id: "user-1",
        isActive: false,
        currentMembershipId: null,
        membershipHistories: [],
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await membershipService.acquireMembership({
        userId: "user-1",
        membershipId: "mem-1",
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain("inactivo");
    });

    it("debe rechazar membresía no encontrada", async () => {
      const mockUser = {
        id: "user-1",
        isActive: true,
        currentMembershipId: null,
        membershipHistories: [],
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.membership.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await membershipService.acquireMembership({
        userId: "user-1",
        membershipId: "nonexistent",
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain("no encontrada");
    });

    it("debe cambiar membresía exitosamente (downgrade)", async () => {
      const mockActiveMembership = {
        id: "hist-1",
        membershipId: "mem-2",
        status: MembershipStatus.ACTIVE,
        price: 200000,
        membership: { id: "mem-2", name: "Pro", price: 200000 },
      };

      const mockUser = {
        id: "user-1",
        isActive: true,
        currentMembershipId: "mem-2",
        membershipHistories: [mockActiveMembership],
      };

      const mockMembership = {
        id: "mem-1",
        name: "Básica",
        price: 100000,
        isActive: true,
      };

      const mockNewHistory = {
        id: "hist-2",
        userId: "user-1",
        membershipId: "mem-1",
        status: MembershipStatus.ACTIVE,
        membership: mockMembership,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.membership.findUnique as jest.Mock).mockResolvedValue(mockMembership);
      (prisma.membershipHistory.update as jest.Mock).mockResolvedValue({});
      (prisma.membershipHistory.create as jest.Mock).mockResolvedValue(mockNewHistory);
      (prisma.user.update as jest.Mock).mockResolvedValue({});
      (prisma.auditLog.create as jest.Mock).mockResolvedValue({});

      const result = await membershipService.acquireMembership({
        userId: "user-1",
        membershipId: "mem-1",
      });

      expect(result.success).toBe(true);
      expect(prisma.membershipHistory.update).toHaveBeenCalled();
      expect(prisma.membershipHistory.create).toHaveBeenCalled();
    });

    it("debe rechazar upgrade sin autorización", async () => {
      const mockActiveMembership = {
        id: "hist-1",
        membershipId: "mem-1",
        status: MembershipStatus.ACTIVE,
        price: 100000,
        membership: { id: "mem-1", name: "Básica", price: 100000 },
      };

      const mockUser = {
        id: "user-1",
        isActive: true,
        currentMembershipId: "mem-1",
        membershipHistories: [mockActiveMembership],
      };

      const mockMembership = {
        id: "mem-2",
        name: "Pro",
        price: 200000,
        isActive: true,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.membership.findUnique as jest.Mock).mockResolvedValue(mockMembership);

      const result = await membershipService.acquireMembership({
        userId: "user-1",
        membershipId: "mem-2",
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain("autorización");
    });

    it("debe permitir upgrade con autorización", async () => {
      const mockActiveMembership = {
        id: "hist-1",
        membershipId: "mem-1",
        status: MembershipStatus.ACTIVE,
        price: 100000,
        membership: { id: "mem-1", name: "Básica", price: 100000 },
      };

      const mockUser = {
        id: "user-1",
        isActive: true,
        currentMembershipId: "mem-1",
        membershipHistories: [mockActiveMembership],
      };

      const mockMembership = {
        id: "mem-2",
        name: "Pro",
        price: 200000,
        isActive: true,
      };

      const mockNewHistory = {
        id: "hist-2",
        userId: "user-1",
        membershipId: "mem-2",
        status: MembershipStatus.ACTIVE,
        membership: mockMembership,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.membership.findUnique as jest.Mock).mockResolvedValue(mockMembership);
      (prisma.membershipHistory.update as jest.Mock).mockResolvedValue({});
      (prisma.membershipHistory.create as jest.Mock).mockResolvedValue(mockNewHistory);
      (prisma.user.update as jest.Mock).mockResolvedValue({});
      (prisma.auditLog.create as jest.Mock).mockResolvedValue({});

      const result = await membershipService.acquireMembership({
        userId: "user-1",
        membershipId: "mem-2",
        authorizedBy: "admin-1",
        changeReason: "Upgrade autorizado",
      });

      expect(result.success).toBe(true);
      expect(prisma.membershipHistory.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            authorizedBy: "admin-1",
            changeReason: "Upgrade autorizado",
          }),
        })
      );
    });
  });

  describe("getUserMembershipHistory", () => {
    it("debe obtener historial de membresías del usuario", async () => {
      const mockHistory = [
        {
          id: "hist-1",
          userId: "user-1",
          membershipId: "mem-1",
          membership: { name: "Básica" },
          authorizer: { name: "Admin", email: "admin@test.com" },
        },
      ];

      (prisma.membershipHistory.findMany as jest.Mock).mockResolvedValue(mockHistory);

      const result = await membershipService.getUserMembershipHistory("user-1");

      expect(result).toEqual(mockHistory);
      expect(prisma.membershipHistory.findMany).toHaveBeenCalledWith({
        where: { userId: "user-1" },
        include: {
          membership: true,
          authorizer: {
            select: {
              name: true,
              email: true,
            },
          },
        },
        orderBy: { startDate: "desc" },
      });
    });
  });

  describe("hasActiveMembership", () => {
    it("debe retornar true si tiene membresía activa", async () => {
      const mockUser = {
        id: "user-1",
        currentMembershipId: "mem-1",
      };

      const mockActiveHistory = {
        id: "hist-1",
        userId: "user-1",
        status: MembershipStatus.ACTIVE,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.membershipHistory.findFirst as jest.Mock).mockResolvedValue(mockActiveHistory);

      const result = await membershipService.hasActiveMembership("user-1");

      expect(result).toBe(true);
    });

    it("debe retornar false si no tiene membresía", async () => {
      const mockUser = {
        id: "user-1",
        currentMembershipId: null,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await membershipService.hasActiveMembership("user-1");

      expect(result).toBe(false);
    });

    it("debe retornar false si no tiene historial activo", async () => {
      const mockUser = {
        id: "user-1",
        currentMembershipId: "mem-1",
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.membershipHistory.findFirst as jest.Mock).mockResolvedValue(null);

      const result = await membershipService.hasActiveMembership("user-1");

      expect(result).toBe(false);
    });
  });

  describe("getUserActiveMembership", () => {
    it("debe obtener membresía activa del usuario", async () => {
      const mockActiveMembership = {
        id: "hist-1",
        userId: "user-1",
        membershipId: "mem-1",
        status: MembershipStatus.ACTIVE,
        membership: {
          id: "mem-1",
          name: "Básica",
          price: 100000,
        },
      };

      (prisma.membershipHistory.findFirst as jest.Mock).mockResolvedValue(mockActiveMembership);

      const result = await membershipService.getUserActiveMembership("user-1");

      expect(result).toEqual(mockActiveMembership);
      expect(prisma.membershipHistory.findFirst).toHaveBeenCalledWith({
        where: {
          userId: "user-1",
          status: MembershipStatus.ACTIVE,
          OR: [{ endDate: null }, { endDate: { gt: expect.any(Date) } }],
        },
        include: {
          membership: true,
        },
      });
    });

    it("debe retornar null si no tiene membresía activa", async () => {
      (prisma.membershipHistory.findFirst as jest.Mock).mockResolvedValue(null);

      const result = await membershipService.getUserActiveMembership("user-1");

      expect(result).toBeNull();
    });
  });
});
