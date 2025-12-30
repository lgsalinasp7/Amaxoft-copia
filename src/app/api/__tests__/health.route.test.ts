/**
 * Tests unitarios para /api/health route.ts
 * Valida health check del sistema
 */

// Mock NextRequest ANTES de importar
jest.mock("next/server", () => ({
  NextRequest: jest.fn((url, init) => ({
    url: typeof url === "string" ? url : url.toString(),
    json: async () => (init?.body ? JSON.parse(init.body) : {}),
  })),
  NextResponse: {
    json: jest.fn((data, init) => ({
      status: init?.status || 200,
      json: async () => data,
      headers: init?.headers || {},
    })),
  },
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    $queryRaw: jest.fn(),
  },
}));

jest.mock("@/services/notificationService", () => ({
  notificationService: {
    getNotificationStats: jest.fn(),
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    debug: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock("fs", () => ({
  existsSync: jest.fn(),
  writeFileSync: jest.fn(),
  unlinkSync: jest.fn(),
  mkdirSync: jest.fn(),
}));

import { GET } from "../health/route";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { notificationService } from "@/services/notificationService";
import { logger } from "@/lib/logger";
import fs from "fs";

describe("/api/health", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset env vars usando Object.defineProperty para evitar errores de read-only
    if ("VERCEL" in process.env) {
      Object.defineProperty(process.env, "VERCEL", {
        value: undefined,
        writable: true,
        configurable: true,
      });
    }
    if ("NODE_ENV" in process.env) {
      Object.defineProperty(process.env, "NODE_ENV", {
        value: undefined,
        writable: true,
        configurable: true,
      });
    }
  });

  it("debe retornar estado saludable cuando todos los servicios funcionan", async () => {
    (prisma.$queryRaw as jest.Mock)
      .mockResolvedValueOnce([1]) // SELECT 1
      .mockResolvedValueOnce([{ table_name: "users" }]); // Tables query

    (notificationService.getNotificationStats as jest.Mock).mockResolvedValue({
      totalNotifications: 100,
    });

    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.writeFileSync as jest.Mock).mockImplementation(() => {});
    (fs.unlinkSync as jest.Mock).mockImplementation(() => {});

    const request = new NextRequest("http://localhost/api/health");
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.services.database.status).toBe("healthy");
    expect(body.services.notifications.status).toBe("healthy");
    expect(body.filesystem.status).toBe("healthy");
  });

  it("debe retornar estado no saludable si base de datos falla", async () => {
    (prisma.$queryRaw as jest.Mock).mockRejectedValue(new Error("DB Error"));
    (notificationService.getNotificationStats as jest.Mock).mockResolvedValue({});

    const request = new NextRequest("http://localhost/api/health");
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.success).toBe(false);
    expect(body.services.database.status).toBe("unhealthy");
  });

  it("debe incluir informacion del sistema", async () => {
    (prisma.$queryRaw as jest.Mock).mockResolvedValueOnce([1]).mockResolvedValueOnce([]);

    (notificationService.getNotificationStats as jest.Mock).mockResolvedValue({});
    (fs.existsSync as jest.Mock).mockReturnValue(true);

    const request = new NextRequest("http://localhost/api/health");
    const response = await GET(request);
    const body = await response.json();

    expect(body.system).toBeDefined();
    expect(body.system.memory).toBeDefined();
    expect(body.system.uptime).toBeDefined();
    expect(body.system.nodeVersion).toBeDefined();
  });

  it("debe manejar errores en health check", async () => {
    // Simular error fatal que cause excepcion en el try-catch principal
    (prisma.$queryRaw as jest.Mock).mockImplementation(() => {
      throw new Error("Fatal error");
    });

    const request = new NextRequest("http://localhost/api/health");
    const response = await GET(request);
    const body = await response.json();

    // El health check retorna 500 solo en catch principal, 503 si servicios fallan
    expect([500, 503]).toContain(response.status);
    expect(body.success).toBe(false);
  });
});
