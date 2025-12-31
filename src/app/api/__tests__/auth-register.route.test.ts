/**
 * Tests unitarios para /api/auth/register
 * Valida registro de usuarios
 */

jest.mock("next/server", () => ({
  NextRequest: jest.fn((url, init) => ({
    url: typeof url === "string" ? url : url.toString(),
    method: init?.method || "GET",
    headers: {
      get: jest.fn((name) => {
        if (name === "x-request-id") return init?.headers?.["x-request-id"] || null;
        if (name === "x-forwarded-for") return init?.headers?.["x-forwarded-for"] || "127.0.0.1";
        return null;
      }),
    },
    json: async () => (init?.body ? JSON.parse(init.body) : {}),
  })),
  NextResponse: {
    json: jest.fn((data, init) => {
      const response = {
        status: init?.status || 200,
        json: async () => data,
        headers: new Headers(),
      };
      (response.headers as any).set = jest.fn();
      return response;
    }),
  },
}));

import { POST } from "../auth/register/route";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { withRateLimit } from "@/lib/middleware-modules/rate-limit";
import { userService } from "@/services/userService";
import { quotationService } from "@/services/quotationService";
import { emailQueue } from "@/lib/email-queue";
import { linkTemporaryQuotationsToUser } from "@/lib/quotation-temporary";
import { generateAuthToken, generateConfirmationToken } from "@/lib/jwt-utils";
import { setAuthCookie, getCookieExpirationDate } from "@/lib/auth-cookies";
import { createRegisterAuditLog } from "@/lib/audit-helpers";
import { validateUserRegistrationResponse } from "@/lib/user-validation";
import { createUserResponse, createTokenPayload } from "@/lib/user-transformers";
import { handleApiError } from "@/lib/error-handler";
import { UserRole, UserType } from "@prisma/client";
import bcrypt from "bcryptjs";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
    quotation: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
  },
}));

jest.mock("@/lib/middleware-modules/rate-limit", () => ({
  withRateLimit: jest.fn(),
  RateLimitMiddleware: {
    CONFIGS: {
      AUTH: {},
    },
  },
}));

jest.mock("@/services/userService", () => ({
  userService: {
    createUser: jest.fn(),
  },
}));

jest.mock("@/services/quotationService", () => ({
  quotationService: {
    getQuotationById: jest.fn(),
  },
}));

jest.mock("@/lib/email-queue", () => ({
  emailQueue: {
    add: jest.fn(),
  },
}));

jest.mock("@/lib/quotation-temporary", () => ({
  linkTemporaryQuotationsToUser: jest.fn(),
}));

jest.mock("@/lib/jwt-utils", () => ({
  generateAuthToken: jest.fn(),
  generateConfirmationToken: jest.fn(),
}));

jest.mock("@/lib/auth-cookies", () => ({
  setAuthCookie: jest.fn(),
  getCookieExpirationDate: jest.fn(() => new Date("2024-12-31")),
}));

jest.mock("@/lib/audit-helpers", () => ({
  createRegisterAuditLog: jest.fn(),
}));

jest.mock("@/lib/user-validation", () => ({
  validateUserRegistrationResponse: jest.fn(),
}));

jest.mock("@/lib/user-transformers", () => ({
  createUserResponse: jest.fn((user) => user),
  createTokenPayload: jest.fn((user) => ({ userId: user.id, email: user.email })),
}));

jest.mock("@/lib/error-handler", () => ({
  handleApiError: jest.fn((error: any) => {
    const { NextResponse } = require("next/server");
    if (error?.name === "ZodError" || error?.issues) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos inválidos",
        },
        { status: 400 }
      );
    }
    const status = error?.statusCode || error?.status || 500;
    const message = error?.message || error?.error || "Error interno";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status }
    );
  }),
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    child: jest.fn(() => ({
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      debug: jest.fn(),
    })),
  },
}));

jest.mock("bcryptjs", () => ({
  hash: jest.fn(),
}));

describe("/api/auth/register", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (withRateLimit as jest.Mock).mockResolvedValue({ success: true });
    (validateUserRegistrationResponse as jest.Mock).mockReturnValue(null);
    (getCookieExpirationDate as jest.Mock).mockReturnValue(new Date("2024-12-31"));
  });

  describe("Registro rápido (quick register)", () => {
    it("debe registrar usuario con datos mínimos", async () => {
      const mockUser = {
        id: "user-1",
        email: "test@example.com",
        name: "Test User",
        role: UserRole.USST,
        customId: "USST-000001",
        phone: "3001234567",
        password: "hashedPassword",
        isActive: true,
        currentMembershipId: null,
        companyName: null,
        profilePhoto: null,
        hasCompletedPurchase: false,
        purchaseDate: null,
        membershipId: null,
        createdAt: new Date(),
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue("hashedPassword");
      (userService.createUser as jest.Mock).mockResolvedValue(mockUser);
      (linkTemporaryQuotationsToUser as jest.Mock).mockResolvedValue(0);
      (prisma.quotation.findMany as jest.Mock).mockResolvedValue([]);
      (generateAuthToken as jest.Mock).mockReturnValue("mock-token");
      (createRegisterAuditLog as jest.Mock).mockResolvedValue(undefined);

      const request = new NextRequest("http://localhost/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: "Test User",
          email: "test@example.com",
          phone: "3001234567",
          password: "password123",
          acceptDataPolicy: true,
          acceptTerms: true,
        }),
        headers: {},
      }) as any;

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(201);
      expect(body.success).toBe(true);
      expect(body.data.user).toBeDefined();
      expect(userService.createUser).toHaveBeenCalled();
      expect(generateAuthToken).toHaveBeenCalled();
      expect(setAuthCookie).toHaveBeenCalled();
    });

    it("debe rechazar registro rápido con datos inválidos", async () => {
      const request = new NextRequest("http://localhost/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: "",
          email: "invalid-email",
          phone: "",
          acceptDataPolicy: false,
          acceptTerms: false,
        }),
        headers: {},
      }) as any;

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body.success).toBe(false);
      expect(body.error).toBe("Datos de entrada inválidos");
    });

    it("debe vincular cotizaciones temporales al usuario nuevo", async () => {
      const mockUser = {
        id: "user-1",
        email: "test@example.com",
        name: "Test User",
        role: UserRole.USST,
        customId: "USST-000001",
        createdAt: new Date(),
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue("hashedPassword");
      (userService.createUser as jest.Mock).mockResolvedValue(mockUser);
      (linkTemporaryQuotationsToUser as jest.Mock).mockResolvedValue(2);
      (prisma.user.findUnique as jest.Mock)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ ...mockUser, role: UserRole.USPR });
      (prisma.quotation.findMany as jest.Mock).mockResolvedValue([]);
      (generateAuthToken as jest.Mock).mockReturnValue("mock-token");

      const request = new NextRequest("http://localhost/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: "Test User",
          email: "test@example.com",
          phone: "3001234567",
          password: "password123",
          acceptDataPolicy: true,
          acceptTerms: true,
        }),
        headers: {},
      }) as any;

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(201);
      expect(linkTemporaryQuotationsToUser).toHaveBeenCalledWith(
        "user-1",
        "test@example.com",
        "3001234567"
      );
    });

    it("debe autenticar usuario existente si tiene cotizaciones vinculadas", async () => {
      const mockUser = {
        id: "user-1",
        email: "test@example.com",
        name: "Test User",
        role: UserRole.USST,
        customId: "USST-000001",
        password: "hashedPassword",
        isActive: true,
        createdAt: new Date(),
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.quotation.findMany as jest.Mock).mockResolvedValue([{ id: "quotation-1" }]);
      (linkTemporaryQuotationsToUser as jest.Mock).mockResolvedValue(1);
      (prisma.quotation.count as jest.Mock).mockResolvedValue(0);
      (prisma.user.findUnique as jest.Mock)
        .mockResolvedValueOnce(mockUser)
        .mockResolvedValueOnce(mockUser);
      (generateAuthToken as jest.Mock).mockReturnValue("mock-token");

      const request = new NextRequest("http://localhost/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: "Test User",
          email: "test@example.com",
          phone: "3001234567",
          acceptDataPolicy: true,
          acceptTerms: true,
        }),
        headers: {},
      }) as any;

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(200);
      expect(body.success).toBe(true);
      expect(body.linkedQuotations).toBe(1);
    });

    it("debe retornar error 409 si email ya existe sin cotizaciones", async () => {
      const mockUser = {
        id: "user-1",
        email: "test@example.com",
        password: "hashedPassword",
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.quotation.findMany as jest.Mock).mockResolvedValue([]);
      (linkTemporaryQuotationsToUser as jest.Mock).mockResolvedValue(0);
      (prisma.quotation.count as jest.Mock).mockResolvedValue(0);

      const request = new NextRequest("http://localhost/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: "Test User",
          email: "test@example.com",
          phone: "3001234567",
          acceptDataPolicy: true,
          acceptTerms: true,
        }),
        headers: {},
      }) as any;

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(409);
      expect(body.success).toBe(false);
      expect(body.errorCode).toBe("EMAIL_EXISTS");
    });
  });

  describe("Registro completo (full register)", () => {
    it("debe registrar usuario persona natural completo", async () => {
      const mockUser = {
        id: "user-1",
        email: "test@example.com",
        name: "Juan Pérez",
        role: UserRole.USST,
        customId: "USST-000001",
        userType: UserType.NATURAL,
        createdAt: new Date(),
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue("hashedPassword");
      (userService.createUser as jest.Mock).mockResolvedValue(mockUser);
      (prisma.quotation.findMany as jest.Mock).mockResolvedValue([]);
      (generateAuthToken as jest.Mock).mockReturnValue("mock-token");
      (createRegisterAuditLog as jest.Mock).mockResolvedValue(undefined);

      const request = new NextRequest("http://localhost/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          email: "test@example.com",
          password: "password123",
          confirmPassword: "password123",
          userType: UserType.NATURAL,
          phone: "3001234567",
          address: "Calle 123",
          city: "Bogotá",
          department: "Cundinamarca",
          fullName: "Juan Pérez",
          documentType: "CEDULA_CIUDADANIA",
          documentNumber: "1234567890",
          taxRegime: "SIMPLIFICADO",
          acceptDataPolicy: true,
          acceptTerms: true,
        }),
        headers: {},
      }) as any;

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(201);
      expect(body.success).toBe(true);
      expect(userService.createUser).toHaveBeenCalled();
    });

    it("debe registrar usuario persona jurídica completo", async () => {
      const mockUser = {
        id: "user-1",
        email: "test@example.com",
        name: "Empresa S.A.S.",
        role: UserRole.USST,
        customId: "USST-000001",
        userType: UserType.JURIDICA,
        createdAt: new Date(),
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue("hashedPassword");
      (userService.createUser as jest.Mock).mockResolvedValue(mockUser);
      (prisma.quotation.findMany as jest.Mock).mockResolvedValue([]);
      (generateAuthToken as jest.Mock).mockReturnValue("mock-token");

      const request = new NextRequest("http://localhost/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          email: "test@example.com",
          password: "password123",
          confirmPassword: "password123",
          userType: UserType.JURIDICA,
          phone: "3001234567",
          address: "Calle 123",
          city: "Bogotá",
          department: "Cundinamarca",
          companyName: "Empresa S.A.S.",
          nit: "900123456-7",
          companyTaxRegime: "RESPONSABLE_IVA",
          legalRepresentativeName: "Juan Pérez",
          legalRepresentativeDocument: "1234567890",
          acceptDataPolicy: true,
          acceptTerms: true,
        }),
        headers: {},
      }) as any;

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(201);
      expect(body.success).toBe(true);
    });

    it("debe rechazar registro completo con contraseñas que no coinciden", async () => {
      const request = new NextRequest("http://localhost/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          email: "test@example.com",
          password: "password123",
          confirmPassword: "different123",
          userType: UserType.NATURAL,
          phone: "3001234567",
          address: "Calle 123",
          city: "Bogotá",
          department: "Cundinamarca",
          acceptDataPolicy: true,
          acceptTerms: true,
        }),
        headers: {},
      }) as any;

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body.success).toBe(false);
    });

    it("debe validar campos específicos según tipo de usuario", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (validateUserRegistrationResponse as jest.Mock).mockReturnValue(
        require("next/server").NextResponse.json(
          { success: false, error: "Campos requeridos faltantes" },
          { status: 400 }
        )
      );

      const request = new NextRequest("http://localhost/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          email: "test@example.com",
          password: "password123",
          confirmPassword: "password123",
          userType: UserType.NATURAL,
          phone: "3001234567",
          address: "Calle 123",
          city: "Bogotá",
          department: "Cundinamarca",
          acceptDataPolicy: true,
          acceptTerms: true,
        }),
        headers: {},
      }) as any;

      const response = await POST(request);
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(validateUserRegistrationResponse).toHaveBeenCalled();
    });
  });

  it("debe rechazar rate limit excedido", async () => {
    const { NextResponse } = require("next/server");
    (withRateLimit as jest.Mock).mockResolvedValue({
      success: false,
      response: NextResponse.json(
        { success: false, error: "Rate limit exceeded" },
        { status: 429 }
      ),
    });

    const request = new NextRequest("http://localhost/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: "Test User",
        email: "test@example.com",
        phone: "3001234567",
        acceptDataPolicy: true,
        acceptTerms: true,
      }),
      headers: {},
    }) as any;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(429);
    expect(body.success).toBe(false);
  });

  it("debe enviar email de bienvenida si hay cotizaciones", async () => {
    const mockUser = {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      role: UserRole.USST,
      customId: "USST-000001",
      createdAt: new Date(),
    };

    const mockQuotation = {
      id: "quotation-1",
      consecutiveNumber: "COT-000001",
    };

    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    (bcrypt.hash as jest.Mock).mockResolvedValue("hashedPassword");
    (userService.createUser as jest.Mock).mockResolvedValue(mockUser);
    (linkTemporaryQuotationsToUser as jest.Mock).mockResolvedValue(0);
    (prisma.quotation.findMany as jest.Mock).mockResolvedValue([{ id: "quotation-1" }]);
    (quotationService.getQuotationById as jest.Mock).mockResolvedValue(mockQuotation);
    (emailQueue.add as jest.Mock).mockResolvedValue(undefined);
    (generateAuthToken as jest.Mock).mockReturnValue("mock-token");

    const request = new NextRequest("http://localhost/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: "Test User",
        email: "test@example.com",
        phone: "3001234567",
        password: "password123",
        acceptDataPolicy: true,
        acceptTerms: true,
      }),
      headers: {},
    }) as any;

    const response = await POST(request);

    expect(response.status).toBe(201);
    expect(emailQueue.add).toHaveBeenCalledWith("welcome", expect.any(Object));
  });

  it("debe manejar errores de base de datos", async () => {
    (prisma.user.findUnique as jest.Mock).mockRejectedValue(new Error("Database error"));

    const request = new NextRequest("http://localhost/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: "Test User",
        email: "test@example.com",
        phone: "3001234567",
        acceptDataPolicy: true,
        acceptTerms: true,
      }),
      headers: {},
    }) as any;

    const response = await POST(request);

    expect(handleApiError).toHaveBeenCalled();
    expect(response.status).toBe(500);
  });
});
