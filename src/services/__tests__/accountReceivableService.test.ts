/**
 * Tests unitarios para accountReceivableService.ts
 * Valida lógica de cuentas por cobrar
 */

import { accountReceivableService } from "../accountReceivableService";
import { prisma } from "@/lib/prisma";
import { CxCStatus } from "@prisma/client";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    accountReceivable: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
      groupBy: jest.fn(),
      aggregate: jest.fn(),
    },
    membershipHistory: {
      findMany: jest.fn(),
    },
    bankAccountConfig: {
      findMany: jest.fn(),
    },
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    error: jest.fn(),
  },
}));

describe("AccountReceivableService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("generateConsecutiveNumber", () => {
    it("debe generar número consecutivo cuando no hay CxC previas", async () => {
      (prisma.accountReceivable.findFirst as jest.Mock).mockResolvedValue(null);

      const result = await accountReceivableService.generateConsecutiveNumber();

      expect(result).toMatch(/^CXC-\d{6}-\d{6}$/);
      expect(prisma.accountReceivable.findFirst).toHaveBeenCalled();
    });

    it("debe generar número consecutivo incrementando el último", async () => {
      const now = new Date();
      const yearMonth = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, "0")}`;

      (prisma.accountReceivable.findFirst as jest.Mock).mockResolvedValue({
        consecutiveNumber: `CXC-${yearMonth}-000001`,
      });

      const result = await accountReceivableService.generateConsecutiveNumber();

      expect(result).toBe(`CXC-${yearMonth}-000002`);
    });
  });

  describe("createCxC", () => {
    it("debe crear CxC exitosamente", async () => {
      const now = new Date();
      const yearMonth = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, "0")}`;

      const mockCxC = {
        id: "cxc-1",
        consecutiveNumber: `CXC-${yearMonth}-000001`,
        userId: "user-1",
        membershipId: "mem-1",
        amount: 100000,
        status: CxCStatus.PENDING,
      };

      (prisma.accountReceivable.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.accountReceivable.create as jest.Mock).mockResolvedValue(mockCxC);

      const result = await accountReceivableService.createCxC({
        userId: "user-1",
        membershipId: "mem-1",
        amount: 100000,
        dueDate: new Date(),
      });

      expect(result).toEqual(mockCxC);
      expect(prisma.accountReceivable.create).toHaveBeenCalled();
    });
  });

  describe("getCxCById", () => {
    it("debe obtener CxC por ID", async () => {
      const mockCxC = {
        id: "cxc-1",
        consecutiveNumber: "CXC-202401-000001",
      };

      (prisma.accountReceivable.findUnique as jest.Mock).mockResolvedValue(mockCxC);

      const result = await accountReceivableService.getCxCById("cxc-1");

      expect(result).toEqual(mockCxC);
      expect(prisma.accountReceivable.findUnique).toHaveBeenCalledWith({
        where: { id: "cxc-1" },
        include: expect.any(Object),
      });
    });

    it("debe retornar null si no existe", async () => {
      (prisma.accountReceivable.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await accountReceivableService.getCxCById("nonexistent");

      expect(result).toBeNull();
    });
  });

  describe("getCxCs", () => {
    it("debe obtener CxCs con filtros", async () => {
      const mockCxCs = [
        {
          id: "cxc-1",
          status: CxCStatus.PENDING,
        },
      ];

      (prisma.accountReceivable.findMany as jest.Mock).mockResolvedValue(mockCxCs);
      (prisma.accountReceivable.count as jest.Mock).mockResolvedValue(1);

      const result = await accountReceivableService.getCxCs({
        status: CxCStatus.PENDING,
        page: 1,
        limit: 10,
      });

      expect(result.accountsReceivable).toEqual(mockCxCs);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });
  });

  describe("getUserCxCs", () => {
    it("debe obtener CxCs de un usuario", async () => {
      const mockCxCs = [
        {
          id: "cxc-1",
          userId: "user-1",
        },
      ];

      (prisma.accountReceivable.findMany as jest.Mock).mockResolvedValue(mockCxCs);

      const result = await accountReceivableService.getUserCxCs("user-1");

      expect(result).toEqual(mockCxCs);
      expect(prisma.accountReceivable.findMany).toHaveBeenCalledWith({
        where: { userId: "user-1" },
        include: expect.any(Object),
        orderBy: { dueDate: "desc" },
      });
    });
  });

  describe("markAsPaid", () => {
    it("debe marcar CxC como pagada", async () => {
      const mockCxC = {
        id: "cxc-1",
        status: CxCStatus.PENDING,
      };

      const mockUpdatedCxC = {
        id: "cxc-1",
        status: CxCStatus.PAID,
        paidDate: new Date(),
      };

      (prisma.accountReceivable.findUnique as jest.Mock).mockResolvedValue(mockCxC);
      (prisma.accountReceivable.update as jest.Mock).mockResolvedValue(mockUpdatedCxC);

      const result = await accountReceivableService.markAsPaid("cxc-1", "payment-1", "user-1");

      expect(result).toEqual(mockUpdatedCxC);
      expect(prisma.accountReceivable.update).toHaveBeenCalled();
    });

    it("debe rechazar si CxC no existe", async () => {
      (prisma.accountReceivable.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        accountReceivableService.markAsPaid("nonexistent", "payment-1", "user-1")
      ).rejects.toThrow("CxC no encontrada");
    });

    it("debe rechazar si CxC ya está pagada", async () => {
      const mockCxC = {
        id: "cxc-1",
        status: CxCStatus.PAID,
      };

      (prisma.accountReceivable.findUnique as jest.Mock).mockResolvedValue(mockCxC);

      await expect(
        accountReceivableService.markAsPaid("cxc-1", "payment-1", "user-1")
      ).rejects.toThrow("La CxC ya está marcada como pagada");
    });
  });

  describe("verifyCxC", () => {
    it("debe verificar CxC pagada", async () => {
      const mockCxC = {
        id: "cxc-1",
        status: CxCStatus.PAID,
      };

      const mockVerifiedCxC = {
        id: "cxc-1",
        status: CxCStatus.VERIFIED,
      };

      (prisma.accountReceivable.findUnique as jest.Mock).mockResolvedValue(mockCxC);
      (prisma.accountReceivable.update as jest.Mock).mockResolvedValue(mockVerifiedCxC);

      const result = await accountReceivableService.verifyCxC("cxc-1", "user-1");

      expect(result).toEqual(mockVerifiedCxC);
      expect(prisma.accountReceivable.update).toHaveBeenCalled();
    });

    it("debe rechazar si CxC no está pagada", async () => {
      const mockCxC = {
        id: "cxc-1",
        status: CxCStatus.PENDING,
      };

      (prisma.accountReceivable.findUnique as jest.Mock).mockResolvedValue(mockCxC);

      await expect(accountReceivableService.verifyCxC("cxc-1", "user-1")).rejects.toThrow(
        "Solo se pueden verificar CxC pagadas"
      );
    });
  });

  describe("getOverdueCxCs", () => {
    it("debe obtener CxCs vencidas", async () => {
      const mockCxCs = [
        {
          id: "cxc-1",
          status: CxCStatus.PENDING,
          dueDate: new Date(Date.now() - 1000 * 60 * 60 * 24),
        },
      ];

      (prisma.accountReceivable.findMany as jest.Mock).mockResolvedValue(mockCxCs);

      const result = await accountReceivableService.getOverdueCxCs();

      expect(result).toEqual(mockCxCs);
      expect(prisma.accountReceivable.findMany).toHaveBeenCalled();
    });
  });

  describe("cancelCxC", () => {
    it("debe cancelar CxC pendiente", async () => {
      const mockCxC = {
        id: "cxc-1",
        status: CxCStatus.PENDING,
        notes: null,
      };

      const mockCancelledCxC = {
        id: "cxc-1",
        status: CxCStatus.CANCELLED,
      };

      (prisma.accountReceivable.findUnique as jest.Mock).mockResolvedValue(mockCxC);
      (prisma.accountReceivable.update as jest.Mock).mockResolvedValue(mockCancelledCxC);

      const result = await accountReceivableService.cancelCxC("cxc-1", "user-1", "Razón");

      expect(result).toEqual(mockCancelledCxC);
      expect(prisma.accountReceivable.update).toHaveBeenCalled();
    });

    it("debe rechazar cancelar CxC pagada", async () => {
      const mockCxC = {
        id: "cxc-1",
        status: CxCStatus.PAID,
      };

      (prisma.accountReceivable.findUnique as jest.Mock).mockResolvedValue(mockCxC);

      await expect(accountReceivableService.cancelCxC("cxc-1", "user-1", "Razón")).rejects.toThrow(
        "No se puede cancelar una CxC pagada o verificada"
      );
    });
  });

  describe("updateCxC", () => {
    it("debe actualizar CxC exitosamente", async () => {
      const mockCxC = {
        id: "cxc-1",
        status: CxCStatus.PENDING,
      };

      const mockUpdatedCxC = {
        id: "cxc-1",
        status: CxCStatus.PENDING,
        amount: 150000,
      };

      (prisma.accountReceivable.findUnique as jest.Mock).mockResolvedValue(mockCxC);
      (prisma.accountReceivable.update as jest.Mock).mockResolvedValue(mockUpdatedCxC);

      const result = await accountReceivableService.updateCxC("cxc-1", {
        amount: 150000,
      });

      expect(result).toEqual(mockUpdatedCxC);
      expect(prisma.accountReceivable.update).toHaveBeenCalled();
    });

    it("debe rechazar si CxC no existe", async () => {
      (prisma.accountReceivable.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(accountReceivableService.updateCxC("nonexistent", {})).rejects.toThrow(
        "Cuenta por cobrar no encontrada"
      );
    });
  });

  describe("deleteCxC", () => {
    it("debe eliminar CxC (soft delete)", async () => {
      const mockCxC = {
        id: "cxc-1",
        status: CxCStatus.PENDING,
      };

      (prisma.accountReceivable.findUnique as jest.Mock).mockResolvedValue(mockCxC);
      (prisma.accountReceivable.update as jest.Mock).mockResolvedValue({});

      await accountReceivableService.deleteCxC("cxc-1");

      expect(prisma.accountReceivable.update).toHaveBeenCalledWith({
        where: { id: "cxc-1" },
        data: {
          status: CxCStatus.CANCELLED,
          updatedAt: expect.any(Date),
        },
      });
    });
  });

  describe("getCxCStats", () => {
    it("debe obtener estadísticas de CxC", async () => {
      (prisma.accountReceivable.count as jest.Mock).mockResolvedValue(10);
      (prisma.accountReceivable.groupBy as jest.Mock).mockResolvedValue([
        { status: CxCStatus.PENDING, _count: { status: 5 } },
      ]);
      (prisma.accountReceivable.aggregate as jest.Mock)
        .mockResolvedValueOnce({ _sum: { amount: 1000000 } })
        .mockResolvedValueOnce({ _sum: { amount: 200000 } });

      const result = await accountReceivableService.getCxCStats();

      expect(result).toHaveProperty("totalCxCs");
      expect(result).toHaveProperty("cxCsByStatus");
      expect(result).toHaveProperty("totalAmount");
      expect(result).toHaveProperty("overdueAmount");
    });
  });
});
