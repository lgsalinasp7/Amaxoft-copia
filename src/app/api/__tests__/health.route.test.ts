/**
 * Tests unitarios para /api/health route.ts
 * Valida health check del sistema
 */

// Mock NextResponse ANTES de importar
jest.mock("next/server", () => ({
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

jest.mock("@/lib/redis", () => ({
  isRedisAvailable: jest.fn().mockResolvedValue(false),
  redis: {
    ping: jest.fn(),
  },
}));

import { GET } from "../health/route";
import { prisma } from "@/lib/prisma";
import { isRedisAvailable } from "@/lib/redis";

describe("/api/health", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("debe retornar estado saludable cuando la base de datos funciona", async () => {
    (prisma.$queryRaw as jest.Mock).mockResolvedValueOnce([1]);
    (isRedisAvailable as jest.Mock).mockResolvedValue(false);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.status).toBe("healthy");
    expect(body.checks.database.status).toBe("healthy");
    expect(body.timestamp).toBeDefined();
  });

  it("debe retornar estado no saludable si base de datos falla", async () => {
    (prisma.$queryRaw as jest.Mock).mockRejectedValue(new Error("DB Error"));
    (isRedisAvailable as jest.Mock).mockResolvedValue(false);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.status).toBe("unhealthy");
    expect(body.checks.database.status).toBe("unhealthy");
  });

  it("debe incluir timestamp en la respuesta", async () => {
    (prisma.$queryRaw as jest.Mock).mockResolvedValueOnce([1]);
    (isRedisAvailable as jest.Mock).mockResolvedValue(false);

    const response = await GET();
    const body = await response.json();

    expect(body.timestamp).toBeDefined();
    expect(body.checks).toBeDefined();
  });

  it("debe manejar errores en health check", async () => {
    (prisma.$queryRaw as jest.Mock).mockImplementation(() => {
      throw new Error("Fatal error");
    });
    (isRedisAvailable as jest.Mock).mockResolvedValue(false);

    const response = await GET();
    const body = await response.json();

    expect([500, 503]).toContain(response.status);
    expect(body.status).toBe("unhealthy");
  });
});
