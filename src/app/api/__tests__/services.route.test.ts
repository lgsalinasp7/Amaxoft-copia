/**
 * Tests unitarios para /api/services route.ts
 * Valida endpoints de servicios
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
    })),
  },
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    serviceCategory: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    service: {
      create: jest.fn(),
    },
  },
}));

jest.mock("@/lib/error-handler", () => ({
  handleApiError: jest.fn((error) => ({
    status: 500,
    json: async () => ({ success: false, error: "Error interno" }),
  })),
}));

import { GET, POST } from "../services/route";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/error-handler";

describe("/api/services", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET", () => {
    it("debe retornar servicios activos agrupados por categoria", async () => {
      const mockCategories = [
        {
          id: "cat-1",
          name: "Categoria 1",
          description: "Desc",
          image: "img.jpg",
          color: "#000",
          icon: "icon",
          isActive: true,
          services: [
            {
              id: "serv-1",
              name: "Servicio 1",
              description: "Desc",
              price: 100000,
              pricingType: "FIXED",
              minQuantity: 1,
              maxQuantity: 10,
              isActive: true,
            },
          ],
        },
      ];

      (prisma.serviceCategory.findMany as jest.Mock).mockResolvedValue(mockCategories);

      const request = new NextRequest("http://localhost/api/services");
      const response = await GET(request);
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.success).toBe(true);
      expect(body.data).toHaveLength(1);
      expect(body.data[0].items).toHaveLength(1);
      expect(body.data[0].items[0].quantity).toBe(1);
    });

    it("debe incluir servicios inactivos si includeInactive=true", async () => {
      (prisma.serviceCategory.findMany as jest.Mock).mockResolvedValue([]);

      const request = new NextRequest("http://localhost/api/services?includeInactive=true");
      await GET(request);

      expect(prisma.serviceCategory.findMany).toHaveBeenCalledWith({
        where: {},
        include: {
          services: {
            where: {},
            orderBy: { name: "asc" },
          },
        },
        orderBy: { name: "asc" },
      });
    });

    it("debe manejar errores correctamente", async () => {
      (prisma.serviceCategory.findMany as jest.Mock).mockRejectedValue(new Error("DB Error"));

      const request = new NextRequest("http://localhost/api/services");
      const response = await GET(request);

      expect(handleApiError).toHaveBeenCalled();
    });
  });

  describe("POST", () => {
    it("debe crear servicio valido", async () => {
      const mockCategory = { id: "cat-1", name: "Categoria" };
      const mockService = {
        id: "serv-1",
        name: "Servicio Test",
        category: mockCategory,
      };

      (prisma.serviceCategory.findUnique as jest.Mock).mockResolvedValue(mockCategory);
      (prisma.service.create as jest.Mock).mockResolvedValue(mockService);

      const request = new NextRequest("http://localhost/api/services", {
        method: "POST",
        body: JSON.stringify({
          name: "Servicio Test",
          price: 100000,
          pricingType: "FIXED",
          categoryId: "cat-1",
        }),
      });

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(201);
      expect(body.success).toBe(true);
      expect(body.data).toEqual(mockService);
    });

    it("debe rechazar datos invalidos", async () => {
      const request = new NextRequest("http://localhost/api/services", {
        method: "POST",
        body: JSON.stringify({
          name: "", // Invalido
          price: -100, // Invalido
        }),
      });

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body.success).toBe(false);
      expect(body.error).toBe("Datos inválidos");
    });

    it("debe rechazar si categoria no existe", async () => {
      (prisma.serviceCategory.findUnique as jest.Mock).mockResolvedValue(null);

      const request = new NextRequest("http://localhost/api/services", {
        method: "POST",
        body: JSON.stringify({
          name: "Servicio Test",
          price: 100000,
          pricingType: "FIXED",
          categoryId: "invalid",
        }),
      });

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(404);
      expect(body.success).toBe(false);
      expect(body.error).toContain("Categoría");
    });
  });
});

