/**
 * Tests unitarios para audit-helpers.ts
 * Valida creación de logs de auditoría
 */

import { createAuthAuditLog, createLoginAuditLog, createRegisterAuditLog } from "../audit-helpers";
import { NextRequest } from "next/server";
import { prisma } from "../prisma";

jest.mock("../prisma", () => ({
  prisma: {
    auditLog: {
      create: jest.fn(),
    },
  },
}));

describe("AuditHelpers", () => {
  let mockRequest: NextRequest;

  beforeEach(() => {
    jest.clearAllMocks();

    mockRequest = {
      headers: {
        get: jest.fn((key: string) => {
          if (key === "x-forwarded-for") return "192.168.1.1";
          if (key === "user-agent") return "Mozilla/5.0";
          return null;
        }),
      },
    } as unknown as NextRequest;
  });

  describe("createAuthAuditLog", () => {
    it("debe crear log de auditoría correctamente", async () => {
      await createAuthAuditLog({
        userId: "user-1",
        action: "LOGIN",
        request: mockRequest,
        newValue: { email: "test@example.com" },
      });

      expect(prisma.auditLog.create).toHaveBeenCalledWith({
        data: {
          userId: "user-1",
          action: "LOGIN",
          entityType: "User",
          entityId: "user-1",
          newValue: { email: "test@example.com" },
          ipAddress: "192.168.1.1",
          userAgent: "Mozilla/5.0",
          timestamp: expect.any(Date),
        },
      });
    });

    it("debe usar valores por defecto si no se proporcionan", async () => {
      await createAuthAuditLog({
        userId: "user-1",
        action: "LOGOUT",
        request: mockRequest,
      });

      expect(prisma.auditLog.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            newValue: {},
            entityId: "user-1",
            entityType: "User",
          }),
        })
      );
    });
  });

  describe("createLoginAuditLog", () => {
    it("debe crear log de login correctamente", async () => {
      await createLoginAuditLog("user-1", "test@example.com", "USST", mockRequest);

      expect(prisma.auditLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          userId: "user-1",
          action: "LOGIN",
          newValue: { email: "test@example.com", role: "USST" },
        }),
      });
    });
  });

  describe("createRegisterAuditLog", () => {
    it("debe crear log de registro correctamente", async () => {
      await createRegisterAuditLog("user-1", "test@example.com", "USST", "USR-001", mockRequest);

      expect(prisma.auditLog.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          userId: "user-1",
          action: "REGISTER",
          newValue: {
            email: "test@example.com",
            role: "USST",
            customId: "USR-001",
          },
        }),
      });
    });
  });
});
